import type {
  CreateMissionInput,
  Mission,
  Missions,
  MissionStatus,
  MissionSubmission,
} from "@rocketo/domain";
import type { SubmissionStatus } from "@rocketo/domain/src/missions";
import { authService, eventEmitter } from "@rocketo/services";
import { supabase } from "./client";

export class SupabaseMissions implements Missions {
  async createMission(input: CreateMissionInput): Promise<Mission> {
    // Beta bypass - auto-approve all users
    const session = await authService.getSession();
    const user = session?.user || { id: "temp-user", role: "startup_unverified" };
    console.log("🔧 Beta mode: Using session user for missions:", user);

    const { data, error } = await supabase
      .from("missions")
      .insert({
        campaign_id: input.campaignId,
        title: input.title,
        description: input.description,
        verification: input.verification,
        verification_meta: input.verificationMeta,
        type: input.type || "micro",
        payout_cents: input.payoutCents || 0,
        points: input.points,
        rep_required: input.repRequired || 0,
        slots: input.slots,
        status: "open",
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      campaignId: data.campaign_id,
      title: data.title,
      description: data.description,
      verification: data.verification,
      verificationMeta: data.verification_meta,
      type: data.type,
      payoutCents: data.payout_cents,
      points: data.points,
      repRequired: data.rep_required,
      slots: data.slots,
      status: data.status,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async getMission(id: string): Promise<Mission | null> {
    try {
      const { data, error } = await supabase
        .from("missions")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        console.warn("Failed to fetch mission from database:", error.message);
        return null;
      }

      return {
        id: data.id,
        campaignId: data.campaign_id,
        title: data.title,
        description: data.description,
        verification: data.verification,
        verificationMeta: data.verification_meta,
        type: data.type,
        payoutCents: data.payout_cents,
        points: data.points,
        repRequired: data.rep_required,
        slots: data.slots,
        status: data.status,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
      };
    } catch (error) {
      console.warn("Database connection failed for mission fetch");
      return null;
    }
  }

  async listMissions(
    campaignId?: string,
    status?: MissionStatus
  ): Promise<Mission[]> {
    try {
      let query = supabase.from("missions").select("*");

      if (campaignId) {
        query = query.eq("campaign_id", campaignId);
      }

      if (status) {
        query = query.eq("status", status);
      }

      query = query.order("created_at", { ascending: false });

      const { data, error } = await query;

      if (error) {
        console.warn("Failed to fetch missions from database:", error.message);
        return [];
      }

      return data.map((item) => ({
        id: item.id,
        campaignId: item.campaign_id,
        title: item.title,
        description: item.description,
        verification: item.verification,
        verificationMeta: item.verification_meta,
        type: item.type,
        payoutCents: item.payout_cents,
        points: item.points,
        repRequired: item.rep_required,
        slots: item.slots,
        status: item.status,
        createdAt: new Date(item.created_at),
        updatedAt: new Date(item.updated_at),
      }));
    } catch (error) {
      console.warn("Database connection failed for missions fetch");
      return [];
    }
  }

  async updateMission(id: string, updates: Partial<Mission>): Promise<Mission> {
    // Beta bypass - auto-approve all users
    const session = await authService.getSession();
    const user = session?.user || { id: "temp-user", role: "startup_unverified" };
    console.log("🔧 Beta mode: Using session user for mission update:", user);

    const { data, error } = await supabase
      .from("missions")
      .update({
        title: updates.title,
        description: updates.description,
        verification: updates.verification,
        verification_meta: updates.verificationMeta,
        payout_cents: updates.payoutCents,
        points: updates.points,
        rep_required: updates.repRequired,
        slots: updates.slots,
        status: updates.status,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      campaignId: data.campaign_id,
      title: data.title,
      description: data.description,
      verification: data.verification,
      verificationMeta: data.verification_meta,
      type: data.type,
      payoutCents: data.payout_cents,
      points: data.points,
      repRequired: data.rep_required,
      slots: data.slots,
      status: data.status,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async deleteMission(id: string): Promise<void> {
    // Beta bypass - auto-approve all users
    const session = await authService.getSession();
    const user = session?.user || { id: "temp-user", role: "startup_unverified" };
    console.log("🔧 Beta mode: Using session user for mission delete:", user);

    const { error } = await supabase.from("missions").delete().eq("id", id);

    if (error) throw new Error(error.message);
  }

  async submitMission(
    missionId: string,
    proofUrl?: string,
    proofMeta?: Record<string, any>
  ): Promise<MissionSubmission> {
    const user = await authService.requireRole("community");

    // Check for existing submission
    const existing = await this.getSubmission(missionId);
    if (existing) {
      throw new Error("You have already submitted for this mission");
    }

    const { data, error } = await supabase
      .from("mission_submissions")
      .insert({
        mission_id: missionId,
        user_id: user.id,
        status: "pending",
        proof_url: proofUrl,
        proof_meta: proofMeta,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      missionId: data.mission_id,
      userId: data.user_id,
      status: data.status,
      awardedPoints: data.awarded_points,
      awardedCents: data.awarded_cents,
      evidence: data.evidence,
      proofUrl: data.proof_url,
      proofMeta: data.proof_meta,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async verifySubmission(
    submissionId: string,
    decision: "verified" | "rejected",
    evidence?: Record<string, any>
  ): Promise<MissionSubmission> {
    // Beta bypass - auto-approve all users
    const session = await authService.getSession();
    const user = session?.user || { id: "temp-user", role: "startup_unverified" };
    console.log("🔧 Beta mode: Using session user for submission verification:", user);

    // Get mission details for reward calculation
    const { data: submission } = await supabase
      .from("mission_submissions")
      .select("*, missions!inner(*)")
      .eq("id", submissionId)
      .single();

    if (!submission) throw new Error("Submission not found");

    const mission = submission.missions;
    const awardedPoints = decision === "verified" ? mission.points : 0;
    const awardedCents = decision === "verified" ? mission.payout_cents : 0;

    const { data, error } = await supabase
      .from("mission_submissions")
      .update({
        status: decision,
        awarded_points: awardedPoints,
        awarded_cents: awardedCents,
        evidence: evidence,
      })
      .eq("id", submissionId)
      .select()
      .single();

    if (error) throw new Error(error.message);

    // Award points if verified
    if (decision === "verified" && awardedPoints > 0) {
      await eventEmitter.emit({
        type: "SubmissionApproved",
        timestamp: new Date(),
        data: {
          submissionId: submissionId,
          userId: submission.user_id,
          taskId: submission.mission_id,
          rewardPoints: awardedPoints,
        },
      });
    }

    return {
      id: data.id,
      missionId: data.mission_id,
      userId: data.user_id,
      status: data.status,
      awardedPoints: data.awarded_points,
      awardedCents: data.awarded_cents,
      evidence: data.evidence,
      proofUrl: data.proof_url,
      proofMeta: data.proof_meta,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async getSubmission(missionId: string): Promise<MissionSubmission | null> {
    const user = await authService.requireRole("community");

    try {
      const { data, error } = await supabase
        .from("mission_submissions")
        .select("*")
        .eq("mission_id", missionId)
        .eq("user_id", user.id)
        .single();

      if (error) return null;

      return {
        id: data.id,
        missionId: data.mission_id,
        userId: data.user_id,
        status: data.status,
        awardedPoints: data.awarded_points,
        awardedCents: data.awarded_cents,
        evidence: data.evidence,
        proofUrl: data.proof_url,
        proofMeta: data.proof_meta,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
      };
    } catch (error) {
      return null;
    }
  }

  async listSubmissions(params?: {
    missionId?: string;
    userId?: string;
    status?: SubmissionStatus;
    limit?: number;
  }): Promise<MissionSubmission[]> {
    try {
      let query = supabase.from("mission_submissions").select("*");

      if (params?.missionId) {
        query = query.eq("mission_id", params.missionId);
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

      const { data, error } = await query;

      if (error) throw new Error(error.message);

      return data.map((item) => ({
        id: item.id,
        missionId: item.mission_id,
        userId: item.user_id,
        status: item.status,
        awardedPoints: item.awarded_points,
        awardedCents: item.awarded_cents,
        evidence: item.evidence,
        proofUrl: item.proof_url,
        proofMeta: item.proof_meta,
        createdAt: new Date(item.created_at),
        updatedAt: new Date(item.updated_at),
      }));
    } catch (error) {
      console.warn("Database connection failed for mission submissions fetch");
      return [];
    }
  }
}

export const missionsService = new SupabaseMissions();
