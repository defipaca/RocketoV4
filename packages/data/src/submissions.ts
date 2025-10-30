import { features } from "@rocketo/config";
import type {
  CampaignEmailCollection,
  Submission,
  Submissions,
  SubmissionStatus,
  SubmitProofInput,
} from "@rocketo/domain";
import { authService, eventEmitter, integrityService } from "@rocketo/services";
import { createAuthenticatedSupabaseClient, supabase } from "./client";
import { distributionService } from "./distribution";
import { walletsService } from "./wallets";

export class SupabaseSubmissions implements Submissions {
  async submitProof(
    taskId: string,
    proof: SubmitProofInput
  ): Promise<Submission> {
    // Beta mode: Allow submissions without authentication
    const session = await authService.getSession();
    const user = session?.user || { id: "temp-user", role: "community" };
    console.log("🔧 Beta mode: Allowing submission for user:", user);

    // Integrity checks
    const rateCheck = await integrityService.checkRateLimit(user.id);
    if (!rateCheck.isValid) {
      throw new Error(rateCheck.reason);
    }

    const proofCheck = await integrityService.verifySubmission(proof);
    if (!proofCheck.isValid) {
      throw new Error(proofCheck.reason);
    }

    // Check for existing submission
    const existing = await this.getUserSubmissionForTask(user.id, taskId);
    if (existing) {
      throw new Error("You have already submitted proof for this task");
    }

    const supa = createAuthenticatedSupabaseClient(user.id);
    const { data, error } = await supa
      .from("submissions")
      .insert({
        task_id: taskId,
        user_id: user.id,
        proof_url: proof.url,
        proof_text: proof.text,
        participant_email: proof.email,
        status: "pending",
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    // Collect email if campaign requires it and email was provided
    if (proof.email) {
      console.log("📧 Email provided in submission:", proof.email);
      try {
        // Get campaign info to check if it collects emails
        const { data: campaignData, error: campaignError } = await supabase
          .from("tasks")
          .select("campaign_id, campaigns(collect_emails)")
          .eq("id", taskId)
          .maybeSingle();

        console.log("📧 Campaign data for email collection:", campaignData);
        console.log("📧 Campaign error:", campaignError);

        if (
          campaignData?.campaigns &&
          (campaignData.campaigns as any).collect_emails
        ) {
          console.log(
            "📧 Campaign has email collection enabled, inserting email..."
          );
          // Insert email collection record
          const { error: insertError } = await supabase
            .from("campaign_email_collections")
            .insert({
              campaign_id: campaignData.campaign_id,
              user_id: user.id,
              email: proof.email,
              submission_id: data.id,
            });

          if (insertError) {
            console.error("📧 Failed to insert email collection:", insertError);
          } else {
            console.log(
              "📧 Email collected successfully for campaign:",
              campaignData.campaign_id,
              "Email:",
              proof.email
            );
          }
        } else {
          console.log("📧 Campaign does not have email collection enabled");
        }
      } catch (emailError) {
        console.warn("📧 Failed to collect email:", emailError);
        // Don't fail the submission if email collection fails
      }
    } else {
      console.log("📧 No email provided in submission");
    }

    // Check if this is a cash quest (requires manual review)
    const { data: taskData } = await supabase
      .from("tasks")
      .select("reward_points, metadata, campaigns!inner(budget_points)")
      .eq("id", taskId)
      .maybeSingle();

    // Check if this is a cash quest by looking at reward_points and budget_points
    // Cash quests typically have very low reward_points and very low budget_points
    const isCashQuest =
      taskData?.campaigns?.[0]?.budget_points <= 10 &&
      taskData?.reward_points <= 1;

    // Beta mode: Auto-approve points-only quests for frictionless experience
    // Cash quests require manual review for security
    if (features.betaFrictionless && !isCashQuest) {
      console.log(
        "🚀 Beta mode: Auto-approving points-only quest submission",
        data.id
      );
      return this.reviewSubmission(
        data.id,
        "approve",
        "Beta auto-approved - instant points reward!"
      );
    }

    if (isCashQuest) {
      console.log(
        "💰 Cash quest detected - requires manual review for security",
        data.id
      );
    }

    // Auto-approve low value submissions if flag is enabled
    if (features.autoApproveLowValueSubmissions) {
      const { data: task } = await supabase
        .from("tasks")
        .select("reward_points")
        .eq("id", taskId)
        .maybeSingle();

      if (task && task.reward_points <= 500) {
        // Increased from 50 to 500 for beta
        return this.reviewSubmission(data.id, "approve", "Auto-approved");
      }
    }

    return {
      id: data.id,
      taskId: data.task_id,
      userId: data.user_id,
      proofUrl: data.proof_url,
      proofText: data.proof_text,
      status: data.status,
      reviewedBy: data.reviewed_by,
      reviewNote: data.review_note,
      createdAt: new Date(data.created_at),
      reviewedAt: data.reviewed_at ? new Date(data.reviewed_at) : undefined,
      participantEmail: data.participant_email,
    };
  }

  async reviewSubmission(
    id: string,
    decision: "approve" | "reject",
    reason?: string
  ): Promise<Submission> {
    // Beta bypass for auto-approvals
    const session = await authService.getSession();
    const user = session?.user || { id: "temp-user", role: "community" };
    console.log("🔧 Beta mode: Auto-reviewing submission for user:", user);

    const status = decision === "approve" ? "approved" : "rejected";

    const supa = createAuthenticatedSupabaseClient(user.id);
    const { data, error } = await supa
      .from("submissions")
      .update({
        status,
        reviewed_by: user.id,
        review_note: reason,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*, tasks!inner(reward_points)")
      .single();

    if (error) throw new Error(error.message);

    // Emit events
    if (decision === "approve") {
      // Get task details to check if it's a cash quest and get cash amount
      const { data: taskData } = await supabase
        .from("tasks")
        .select(
          "reward_points, metadata, campaigns!inner(budget_points, id, distribution_method, max_participants)"
        )
        .eq("id", data.task_id)
        .maybeSingle();

      // For cash quests, get cash reward from task metadata
      let rewardCashCents = 0;
      if (
        taskData &&
        taskData.campaigns?.[0]?.budget_points <= 10 &&
        taskData.reward_points <= 1
      ) {
        // This is a cash quest - get cash amount from metadata
        rewardCashCents = taskData.metadata?.cashRewardCents || 0;
        console.log(
          "💰 Cash quest detected, cash reward cents:",
          rewardCashCents
        );
      }

      // Check if this is the last submission for the campaign to trigger distribution
      const { data: campaignSubmissions } = await supabase
        .from("submissions")
        .select("id, status")
        .eq("task_id", data.task_id)
        .eq("status", "approved");

      const totalApprovedSubmissions = campaignSubmissions?.length || 0;
      const campaignId = taskData?.campaigns?.[0]?.id;

      // For FCFS, distribute immediately. For lottery/equal, wait for campaign completion
      if (taskData?.campaigns?.[0]?.distribution_method === "fcfs") {
        // Immediate distribution for FCFS
        console.log("🎯 Emitting SubmissionApproved event with data:", {
          submissionId: id,
          userId: data.user_id,
          taskId: data.task_id,
          rewardPoints: taskData.reward_points,
          rewardCashCents: rewardCashCents,
        });

        await eventEmitter.emit({
          type: "SubmissionApproved",
          timestamp: new Date(),
          data: {
            submissionId: id,
            userId: data.user_id,
            taskId: data.task_id,
            rewardPoints: taskData.reward_points, // ✅ FIXED: was data.tasks.reward_points
            rewardCashCents: rewardCashCents,
          },
        });
      } else {
        // For lottery/equal, emit without immediate reward distribution
        await eventEmitter.emit({
          type: "SubmissionApproved",
          timestamp: new Date(),
          data: {
            submissionId: id,
            userId: data.user_id,
            taskId: data.task_id,
            rewardPoints: 0, // Will be calculated during distribution
            rewardCashCents: 0, // Will be calculated during distribution
          },
        });

        // Check if campaign is complete and trigger distribution
        if (
          campaignId &&
          totalApprovedSubmissions >= taskData?.campaigns?.[0]?.max_participants
        ) {
          await this.triggerDistribution(campaignId, data.task_id);
        }
      }

      // Debit startup wallet for the approved reward
      try {
        const { data: campaign } = await supabase
          .from("tasks")
          .select("campaigns!inner(startup_id)")
          .eq("id", data.task_id)
          .maybeSingle();

        if (campaign?.campaigns?.[0]?.startup_id) {
          const startupId = campaign.campaigns[0].startup_id;
          const rewardPoints = data.tasks.reward_points;

          // Check if startup has enough points before approving
          const { data: wallet } = await supabase
            .from("wallets")
            .select("points")
            .eq("user_id", startupId)
            .maybeSingle();

          const currentBalance = wallet?.points || 0;

          if (currentBalance < rewardPoints) {
            throw new Error(
              `Cannot approve submission: Startup has insufficient points. Current balance: ${currentBalance}, Required: ${rewardPoints}`
            );
          }

          await walletsService.debitPoints(
            startupId, // ✅ FIXED: Debit from startup wallet, not owner's personal wallet
            rewardPoints,
            `Task completion: ${data.task_id}`
          );
        }
      } catch (walletError) {
        console.error("Failed to debit startup wallet:", walletError);
        // Reject the submission if wallet debit fails
        throw new Error(
          `Failed to process reward: ${
            walletError instanceof Error ? walletError.message : "Unknown error"
          }`
        );
      }

      // Points will be credited via the event system (SubmissionApproved event)
      console.log(
        "✅ Submission approved - points will be credited via event system"
      );
    } else {
      await eventEmitter.emit({
        type: "SubmissionRejected",
        timestamp: new Date(),
        data: {
          submissionId: id,
          reason,
        },
      });
    }

    return {
      id: data.id,
      taskId: data.task_id,
      userId: data.user_id,
      proofUrl: data.proof_url,
      proofText: data.proof_text,
      status: data.status,
      reviewedBy: data.reviewed_by,
      reviewNote: data.review_note,
      createdAt: new Date(data.created_at),
      reviewedAt: data.reviewed_at ? new Date(data.reviewed_at) : undefined,
      participantEmail: data.participant_email,
    };
  }

  async getSubmission(id: string): Promise<Submission | null> {
    const { data, error } = await supabase
      .from("submissions")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("Error fetching submission:", error);
      return null;
    }

    if (!data) return null;

    return {
      id: data.id,
      taskId: data.task_id,
      userId: data.user_id,
      proofUrl: data.proof_url,
      proofText: data.proof_text,
      status: data.status,
      reviewedBy: data.reviewed_by,
      reviewNote: data.review_note,
      createdAt: new Date(data.created_at),
      reviewedAt: data.reviewed_at ? new Date(data.reviewed_at) : undefined,
      participantEmail: data.participant_email,
    };
  }

  async listSubmissions(params?: {
    taskId?: string;
    userId?: string;
    status?: SubmissionStatus;
    limit?: number;
    offset?: number;
  }): Promise<Submission[]> {
    let query = supabase.from("submissions").select("*");

    if (params?.taskId) {
      query = query.eq("task_id", params.taskId);
    }

    if (params?.userId) {
      query = query.eq("user_id", params.userId);
    }

    if (params?.status) {
      query = query.eq("status", params.status);
    }

    query = query.order("created_at", { ascending: false });

    if (params?.limit) {
      query = query.limit(params.limit);
    }

    if (params?.offset) {
      query = query.range(
        params.offset,
        params.offset + (params.limit || 10) - 1
      );
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    return data.map((item) => ({
      id: item.id,
      taskId: item.task_id,
      userId: item.user_id,
      proofUrl: item.proof_url,
      proofText: item.proof_text,
      status: item.status,
      reviewedBy: item.reviewed_by,
      reviewNote: item.review_note,
      createdAt: new Date(item.created_at),
      reviewedAt: item.reviewed_at ? new Date(item.reviewed_at) : undefined,
      participantEmail: item.participant_email,
    }));
  }

  async getUserSubmissionForTask(
    userId: string,
    taskId: string
  ): Promise<Submission | null> {
    const { data, error } = await supabase
      .from("submissions")
      .select("*")
      .eq("user_id", userId)
      .eq("task_id", taskId)
      .maybeSingle();

    if (error) {
      console.error("Error fetching user submission:", error);
      return null;
    }

    if (!data) return null;

    return {
      id: data.id,
      taskId: data.task_id,
      userId: data.user_id,
      proofUrl: data.proof_url,
      proofText: data.proof_text,
      status: data.status,
      reviewedBy: data.reviewed_by,
      reviewNote: data.review_note,
      createdAt: new Date(data.created_at),
      reviewedAt: data.reviewed_at ? new Date(data.reviewed_at) : undefined,
      participantEmail: data.participant_email,
    };
  }

  async getCollectedEmailsForCampaign(
    campaignId: string
  ): Promise<CampaignEmailCollection[]> {
    const { data, error } = await supabase
      .from("campaign_email_collections")
      .select("*")
      .eq("campaign_id", campaignId)
      .order("collected_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data.map((item) => ({
      id: item.id,
      campaignId: item.campaign_id,
      userId: item.user_id,
      email: item.email,
      submissionId: item.submission_id,
      collectedAt: new Date(item.collected_at),
    }));
  }

  /**
   * Trigger distribution for lottery and equal distribution methods
   */
  private async triggerDistribution(
    campaignId: string,
    taskId: string
  ): Promise<void> {
    try {
      // Get all approved submissions for this campaign
      const { data: approvedSubmissions, error: submissionsError } =
        await supabase
          .from("submissions")
          .select("user_id, task_id")
          .eq("task_id", taskId)
          .eq("status", "approved");

      if (submissionsError || !approvedSubmissions) {
        console.error(
          "❌ Failed to get approved submissions for distribution:",
          submissionsError
        );
        return;
      }

      // Distribute rewards based on campaign distribution method
      const distributionResults = await distributionService.distributeRewards(
        campaignId,
        approvedSubmissions.map((sub) => ({
          userId: sub.user_id,
          taskId: sub.task_id,
        }))
      );

      // Emit distribution events for each selected participant
      for (const result of distributionResults) {
        await eventEmitter.emit({
          type: "SubmissionApproved",
          timestamp: new Date(),
          data: {
            submissionId: `${campaignId}-${result.userId}`, // Generate unique submission ID
            userId: result.userId,
            taskId: taskId,
            rewardPoints: result.rewardPoints,
            rewardCashCents: result.rewardCashCents,
          },
        });
      }

      console.log(`✅ Distribution completed for campaign ${campaignId}:`, {
        totalParticipants: distributionResults.length,
        distributionMethod: distributionResults[0]?.distributionMethod,
        selectedParticipants: distributionResults[0]?.selectedParticipants,
      });
    } catch (error) {
      console.error("❌ Distribution failed:", error);
    }
  }
}

export const submissionsService = new SupabaseSubmissions();
