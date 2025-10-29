import type {
  AvailableQuest,
  Campaign,
  CampaignEligibility,
  CampaignListParams,
  Campaigns,
  CreateCampaignInput,
  CreateTaskInput,
  QuestCompletionStatus,
  Task,
} from "@rocketo/domain";
import { supabase } from "./client";

export class SupabaseCampaigns implements Campaigns {
  async createCampaign(input: CreateCampaignInput): Promise<Campaign> {
    console.log("🚀 Attempting to create campaign...");
    console.log("📝 Campaign input:", input);

    try {
      // Beta bypass - use regular supabase client since RLS is disabled
      console.log("🔧 Beta mode: Using regular supabase client (RLS disabled)");
      console.log("🔍 Startup ID being used:", input.startupId);

      // First, verify the startup exists
      const { data: startupCheck, error: startupError } = await supabase
        .from("startup_profiles")
        .select("id, owner_user_id")
        .eq("id", input.startupId)
        .single();

      if (startupError || !startupCheck) {
        console.error("❌ Startup not found:", startupError);
        throw new Error(`Startup with ID ${input.startupId} not found`);
      }

      console.log("✅ Startup verified:", startupCheck);

      // BETA LIMIT: Check if user has already created a POINTS quest (1 points quest limit)
      // Cash quests are unlimited during beta
      const { data: existingCampaigns, error: campaignCountError } =
        await supabase
          .from("campaigns")
          .select("id, budget_points")
          .eq("startup_id", input.startupId);

      if (campaignCountError) {
        console.error(
          "❌ Error checking existing campaigns:",
          campaignCountError
        );
        throw new Error(
          `Failed to check campaign limits: ${campaignCountError.message}`
        );
      }

      const pointsQuests = existingCampaigns?.filter(c => c.budget_points > 0) || [];
      const pointsQuestCount = pointsQuests.length;
      
      // Check if this is a points quest (budgetPoints > 0)
      const isPointsQuest = input.budgetPoints > 0;
      
      if (isPointsQuest && pointsQuestCount >= 1) {
        console.error("❌ Beta limit reached: User already has 1 points quest");
        throw new Error(
          "Beta limit reached: You can only create 1 points quest during the beta period. You can create unlimited cash quests instead."
        );
      }

      console.log("✅ Beta limit check passed:", {
        pointsQuestCount,
        maxPointsQuests: 1,
        isPointsQuest,
        isCashQuest: !isPointsQuest,
      });

      // Get startup owner to debit points
      const { data: startupData, error: startupDataError } = await supabase
        .from("startup_profiles")
        .select("owner_user_id")
        .eq("id", input.startupId)
        .single();

      if (startupDataError || !startupData) {
        throw new Error("Startup profile not found");
      }

      // Debit points from startup wallet for quest creation (only if budget > 0)
      console.log("🔍 DEBUG: Checking budget points for debit:", {
        budgetPoints: input.budgetPoints,
        title: input.title,
        startupId: input.startupId
      });
      
      if (input.budgetPoints > 0) {
        console.log("💰 DEBUG: Attempting to debit points from startup wallet");
        const { walletsService } = await import("./wallets");
        
        try {
          await walletsService.debitPoints(
            input.startupId, // ✅ FIXED: Debit from startup wallet, not owner's personal wallet
            input.budgetPoints,
            `Quest creation: ${input.title}`
          );

          console.log("✅ Points debited from startup wallet:", {
            startupId: input.startupId,
            points: input.budgetPoints,
          });
        } catch (debitError) {
          console.error("❌ Failed to debit points from startup wallet:", debitError);
          throw debitError;
        }
      } else {
        console.log("💰 No points to debit (cash quest or 0 budget):", {
          ownerId: startupData.owner_user_id,
          budgetPoints: input.budgetPoints,
        });
      }

      // Calculate end date if duration is provided
      let endDate = null;
      if (input.durationDays && input.durationDays > 0) {
        endDate = new Date();
        endDate.setDate(endDate.getDate() + input.durationDays);
      }

      const { data, error } = await supabase
        .from("campaigns")
        .insert({
          startup_id: input.startupId,
          title: input.title,
          summary: input.summary,
          details_md: input.detailsMd,
          budget_points: input.budgetPoints,
          status: "draft",
          distribution_method: input.distributionMethod || 'fcfs',
          end_date: endDate?.toISOString(),
          custom_reward_title: input.customRewardTitle,
          custom_reward_description: input.customRewardDescription,
          collect_emails: input.collectEmails || false,
          email_collection_purpose: input.emailCollectionPurpose,
        })
        .select()
        .single();

      if (error) {
        console.error("❌ Campaign creation error:", error);
        console.error("❌ Error details:", JSON.stringify(error, null, 2));
        throw new Error(`Campaign creation failed: ${error.message}`);
      }

      return {
        id: data.id,
        startupId: data.startup_id,
        title: data.title,
        summary: data.summary,
        detailsMd: data.details_md,
        budgetPoints: data.budget_points,
        status: data.status,
        distributionMethod: data.distribution_method || 'fcfs',
        durationDays: input.durationDays,
        endDate: data.end_date ? new Date(data.end_date) : undefined,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
        publishedAt: data.published_at
          ? new Date(data.published_at)
          : undefined,
        closedAt: data.closed_at ? new Date(data.closed_at) : undefined,
        customRewardTitle: data.custom_reward_title,
        customRewardDescription: data.custom_reward_description,
        collectEmails: data.collect_emails || false,
        emailCollectionPurpose: data.email_collection_purpose,
      };
    } catch (error) {
      console.log("❌ Campaign creation failed:", error);
      throw error;
    }
  }

  async addTask(campaignId: string, input: CreateTaskInput): Promise<Task> {
    // Beta mode: Use regular supabase client since RLS is disabled
    console.log(
      "🔧 Beta mode: Using regular supabase client for task creation (RLS disabled)"
    );

    // Check if startup has enough points for this task
    const { data: campaign } = await supabase
      .from("campaigns")
      .select("startup_id, startup_profiles!inner(owner_user_id)")
      .eq("id", campaignId)
      .single();

    if (!campaign) {
      throw new Error("Campaign not found");
    }

    const ownerUserId = campaign.startup_profiles[0].owner_user_id;
    const totalTaskCost = input.rewardPoints * input.maxCompletions;

    // Check wallet balance
    const { data: wallet } = await supabase
      .from("wallets")
      .select("points")
      .eq("user_id", ownerUserId)
      .single();

    const currentBalance = wallet?.points || 0;

    if (currentBalance < totalTaskCost) {
      throw new Error(
        `Insufficient points. You have ${currentBalance} points but need ${totalTaskCost} points for this task (${input.rewardPoints} points × ${input.maxCompletions} completions).`
      );
    }

    const { data, error } = await supabase
      .from("tasks")
      .insert({
        campaign_id: campaignId,
        title: input.title,
        type: input.type,
        instructions_md: input.instructionsMd,
        reward_points: input.rewardPoints,
        max_completions: input.maxCompletions,
        requires_proof: input.requiresProof,
        proof_type: input.proofType,
        order_index: input.orderIndex,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      campaignId: data.campaign_id,
      title: data.title,
      type: data.type,
      instructionsMd: data.instructions_md,
      rewardPoints: data.reward_points,
      maxCompletions: data.max_completions,
      requiresProof: data.requires_proof,
      proofType: data.proof_type,
      orderIndex: data.order_index,
      createdAt: new Date(data.created_at),
    };
  }

  async publishCampaign(id: string): Promise<Campaign> {
    // Beta bypass - auto-approve all users
    // Beta mode: Use regular supabase client since RLS is disabled
    console.log(
      "🔧 Beta mode: Using regular supabase client for campaign publishing (RLS disabled)"
    );

    // Beta mode: Skip verification and subscription checks
    console.log("🚀 Beta mode: Bypassing verification and subscription checks");

    const { data, error } = await supabase
      .from("campaigns")
      .update({
        status: "published",
        published_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      startupId: data.startup_id,
      title: data.title,
      summary: data.summary,
      detailsMd: data.details_md,
      budgetPoints: data.budget_points,
      status: data.status,
      distributionMethod: data.distribution_method || 'fcfs',
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      publishedAt: data.published_at ? new Date(data.published_at) : undefined,
      closedAt: data.closed_at ? new Date(data.closed_at) : undefined,
      customRewardTitle: data.custom_reward_title,
      customRewardDescription: data.custom_reward_description,
      collectEmails: data.collect_emails || false,
      emailCollectionPurpose: data.email_collection_purpose,
    };
  }

  async closeCampaign(id: string): Promise<Campaign> {
    // Beta mode: Allow campaign closing without authentication
    // Beta mode: Use regular supabase client since RLS is disabled
    console.log(
      "🔧 Beta mode: Using regular supabase client for campaign closing (RLS disabled)"
    );

    const { data, error } = await supabase
      .from("campaigns")
      .update({
        status: "closed",
        closed_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      startupId: data.startup_id,
      title: data.title,
      summary: data.summary,
      detailsMd: data.details_md,
      budgetPoints: data.budget_points,
      status: data.status,
      distributionMethod: data.distribution_method || 'fcfs',
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      publishedAt: data.published_at ? new Date(data.published_at) : undefined,
      closedAt: data.closed_at ? new Date(data.closed_at) : undefined,
      customRewardTitle: data.custom_reward_title,
      customRewardDescription: data.custom_reward_description,
      collectEmails: data.collect_emails || false,
      emailCollectionPurpose: data.email_collection_purpose,
    };
  }
  // Add these functions to the SupabaseCampaigns class

  async createTask(
    campaignId: string,
    taskData: Omit<Task, "id" | "campaignId" | "createdAt">
  ): Promise<Task> {
    // Beta bypass - auto-approve all users
    console.log("🔧 Beta mode: Creating task (RLS disabled)");
    console.log("🔍 Campaign ID for task:", campaignId);
    console.log("📝 Task data:", taskData);

    try {
      const { data, error } = await supabase
        .from("tasks")
        .insert({
          campaign_id: campaignId,
          title: taskData.title,
          type: taskData.type,
          instructions_md: taskData.instructionsMd,
          reward_points: taskData.rewardPoints,
          max_completions: taskData.maxCompletions,
          requires_proof: taskData.requiresProof,
          proof_type: taskData.proofType,
          order_index: taskData.orderIndex,
        })
        .select()
        .single();

      if (error) {
        console.error("❌ Task creation error:", error);
        console.error("❌ Task error details:", JSON.stringify(error, null, 2));
        throw new Error(`Task creation failed: ${error.message}`);
      }

      return {
        id: data.id,
        campaignId: data.campaign_id,
        title: data.title,
        type: data.type,
        instructionsMd: data.instructions_md,
        rewardPoints: data.reward_points,
        maxCompletions: data.max_completions,
        requiresProof: data.requires_proof,
        proofType: data.proof_type,
        orderIndex: data.order_index,
        createdAt: new Date(data.created_at),
      };
    } catch (error) {
      console.error("Failed to create task:", error);
      throw error;
    }
  }

  async updateTask(taskId: string, updates: Partial<Task>): Promise<Task> {
    // Beta bypass - auto-approve all users
    console.log("🔧 Beta mode: Updating task (RLS disabled)");

    try {
      const { data, error } = await supabase
        .from("tasks")
        .update({
          title: updates.title,
          type: updates.type,
          instructions_md: updates.instructionsMd,
          reward_points: updates.rewardPoints,
          max_completions: updates.maxCompletions,
          requires_proof: updates.requiresProof,
          proof_type: updates.proofType,
          order_index: updates.orderIndex,
        })
        .eq("id", taskId)
        .select()
        .single();

      if (error) throw new Error(error.message);

      return {
        id: data.id,
        campaignId: data.campaign_id,
        title: data.title,
        type: data.type,
        instructionsMd: data.instructions_md,
        rewardPoints: data.reward_points,
        maxCompletions: data.max_completions,
        requiresProof: data.requires_proof,
        proofType: data.proof_type,
        orderIndex: data.order_index,
        createdAt: new Date(data.created_at),
      };
    } catch (error) {
      console.error("Failed to update task:", error);
      throw error;
    }
  }

  async deleteTask(taskId: string): Promise<void> {
    // Beta bypass - auto-approve all users
    console.log("🔧 Beta mode: Deleting task (RLS disabled)");

    try {
      const { error } = await supabase.from("tasks").delete().eq("id", taskId);

      if (error) throw new Error(error.message);
    } catch (error) {
      console.error("Failed to delete task:", error);
      throw error;
    }
  }

  async listCampaigns(params?: CampaignListParams): Promise<Campaign[]> {
    console.log("🔍 Listing all campaigns with params:", params);

    try {
      let query = supabase
        .from("campaigns")
        .select(
          `
          *,
          startup_profiles (
            id,
            name,
            logo_url,
            website
          )
        `
        )
        .order("created_at", { ascending: false });

      // Apply filters if provided
      // Note: status and startupId filtering not supported in current interface
      if (params?.limit) {
        query = query.limit(params.limit);
      }

      const { data, error } = await query;

      if (error) {
        console.error("❌ Error fetching campaigns:", error);
        throw new Error(`Failed to fetch campaigns: ${error.message}`);
      }

      console.log("✅ Campaigns fetched:", data?.length || 0);
      return data || [];
    } catch (error) {
      console.error("❌ Error in listCampaigns:", error);
      throw error;
    }
  }

  async listPublished(params?: CampaignListParams): Promise<Campaign[]> {
    // Allow anonymous access to published campaigns
    try {
      let query = supabase
        .from("campaigns")
        .select("*")
        .eq("status", "published");

      if (params?.q) {
        query = query.or(
          `title.ilike.%${params.q}%,summary.ilike.%${params.q}%`
        );
      }

      if (params?.sort === "reward") {
        query = query.order("budget_points", { ascending: false });
      } else if (params?.sort === "new") {
        // Order by created_at to show the most recently created campaigns first
        query = query.order("created_at", { ascending: false });
      } else if (params?.sort === "trending") {
        // For trending, we'll use published_at for now (can be enhanced with engagement metrics later)
        query = query.order("published_at", { ascending: false });
      } else {
        // Default: show newest created campaigns first
        query = query.order("created_at", { ascending: false });
      }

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

      if (error) {
        console.warn("Failed to fetch campaigns from database:", error.message);
        return [];
      }

      return data.map((item) => ({
        id: item.id,
        startupId: item.startup_id,
        title: item.title,
        summary: item.summary,
        detailsMd: item.details_md,
        budgetPoints: item.budget_points,
        budgetCashCents: item.budget_cash_cents,
        status: item.status,
        distributionMethod: item.distribution_method || 'fcfs',
        createdAt: new Date(item.created_at),
        updatedAt: new Date(item.updated_at),
        publishedAt: item.published_at
          ? new Date(item.published_at)
          : undefined,
        closedAt: item.closed_at ? new Date(item.closed_at) : undefined,
        customRewardTitle: item.custom_reward_title,
        customRewardDescription: item.custom_reward_description,
        collectEmails: item.collect_emails || false,
        emailCollectionPurpose: item.email_collection_purpose,
      }));
    } catch (error) {
      console.warn(
        "Database connection failed, returning empty campaigns list"
      );
      return [];
    }
  }
  async listByStartup(startupId: string): Promise<Campaign[]> {
    // Beta bypass - auto-approve all users
    console.log("🔧 Beta mode: Listing campaigns for startup:", startupId);

    try {
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .eq("startup_id", startupId)
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Failed to fetch campaigns from database:", error.message);
        return [];
      }

      return data.map((item) => ({
        id: item.id,
        startupId: item.startup_id,
        title: item.title,
        summary: item.summary,
        detailsMd: item.details_md,
        budgetPoints: item.budget_points,
        budgetCashCents: item.budget_cash_cents,
        status: item.status,
        distributionMethod: item.distribution_method || 'fcfs',
        createdAt: new Date(item.created_at),
        updatedAt: new Date(item.updated_at),
        publishedAt: item.published_at
          ? new Date(item.published_at)
          : undefined,
        closedAt: item.closed_at ? new Date(item.closed_at) : undefined,
        customRewardTitle: item.custom_reward_title,
        customRewardDescription: item.custom_reward_description,
        collectEmails: item.collect_emails || false,
        emailCollectionPurpose: item.email_collection_purpose,
      }));
    } catch (error) {
      console.warn("Database connection failed for campaigns fetch");
      return [];
    }
  }

  async getCampaign(id: string): Promise<Campaign | null> {
    // Allow anonymous access to individual campaigns
    try {
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        console.warn("Failed to fetch campaign from database:", error.message);
        return null;
      }

      console.log("🔍 Debug getCampaign database response:");
      console.log("  - Raw data from DB:", data);
      console.log("  - budget_points from DB:", data.budget_points);
      console.log("  - budget_points type:", typeof data.budget_points);
      console.log("  - Campaign title:", data.title);
      console.log("  - Campaign ID:", data.id);
      console.log("  - All campaign fields:", Object.keys(data));
      console.log("  - Full campaign data:", JSON.stringify(data, null, 2));

      return {
        id: data.id,
        startupId: data.startup_id,
        title: data.title,
        summary: data.summary,
        detailsMd: data.details_md,
        budgetPoints: data.budget_points,
        status: data.status,
        distributionMethod: data.distribution_method || 'fcfs',
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
        publishedAt: data.published_at
          ? new Date(data.published_at)
          : undefined,
        closedAt: data.closed_at ? new Date(data.closed_at) : undefined,
        customRewardTitle: data.custom_reward_title,
        customRewardDescription: data.custom_reward_description,
        collectEmails: data.collect_emails || false,
        emailCollectionPurpose: data.email_collection_purpose,
      };
    } catch (error) {
      console.warn("Database connection failed for campaign fetch");
      return null;
    }
  }

  async getCampaignTasks(campaignId: string): Promise<Task[]> {
    // Allow anonymous access to campaign tasks
    try {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("campaign_id", campaignId)
        .order("order_index");

      if (error) {
        console.warn("Failed to fetch tasks from database:", error.message);
        return [];
      }

      return data.map((item) => ({
        id: item.id,
        campaignId: item.campaign_id,
        title: item.title,
        type: item.type,
        instructionsMd: item.instructions_md,
        rewardPoints: item.reward_points,
        maxCompletions: item.max_completions,
        requiresProof: item.requires_proof,
        proofType: item.proof_type,
        orderIndex: item.order_index,
        createdAt: new Date(item.created_at),
      }));
    } catch (error) {
      console.warn("Database connection failed for tasks fetch");
      return [];
    }
  }

  async getTaskCompletionCounts(
    taskIds: string[]
  ): Promise<Record<string, number>> {
    if (taskIds.length === 0) return {};

    console.log("📊 Getting task completion counts for tasks:", taskIds);

    try {
      const { data, error } = await supabase
        .from("submissions")
        .select("task_id, status")
        .in("task_id", taskIds)
        .eq("status", "approved");

      if (error) {
        console.error("Failed to get task completion counts:", error);
        // Return zero counts for all tasks instead of empty object
        const counts: Record<string, number> = {};
        taskIds.forEach((taskId) => (counts[taskId] = 0));
        return counts;
      }

      // Count approved submissions per task
      const counts: Record<string, number> = {};
      taskIds.forEach((taskId) => (counts[taskId] = 0));

      data?.forEach((submission) => {
        if (submission.status === "approved") {
          counts[submission.task_id] = (counts[submission.task_id] || 0) + 1;
        }
      });

      console.log("📊 Task completion counts:", counts);
      return counts;
    } catch (error) {
      console.error("Failed to get task completion counts:", error);
      // Return zero counts for all tasks instead of empty object
      const counts: Record<string, number> = {};
      taskIds.forEach((taskId) => (counts[taskId] = 0));
      return counts;
    }
  }

  async getQuestStatistics(campaignId: string): Promise<{
    totalSlots: number;
    availableSlots: number;
    completedSlots: number;
    totalPointsAllocated: number;
    pointsDistributed: number;
    pointsRemaining: number;
    isQuestFull: boolean;
    completionRate: number;
  }> {
    try {
      console.log(
        "📊 Getting comprehensive quest statistics for campaign:",
        campaignId
      );

      const tasks = await this.getCampaignTasks(campaignId);
      if (tasks.length === 0) {
        return {
          totalSlots: 0,
          availableSlots: 0,
          completedSlots: 0,
          totalPointsAllocated: 0,
          pointsDistributed: 0,
          pointsRemaining: 0,
          isQuestFull: true,
          completionRate: 0,
        };
      }

      const taskIds = tasks.map((task) => task.id);
      const completionCounts = await this.getTaskCompletionCounts(taskIds);

      // Calculate comprehensive statistics
      const totalSlots = tasks.reduce(
        (sum, task) => sum + task.maxCompletions,
        0
      );
      const completedSlots = Object.values(completionCounts).reduce(
        (sum, count) => sum + count,
        0
      );
      const availableSlots = Math.max(0, totalSlots - completedSlots);

      const totalPointsAllocated = tasks.reduce(
        (sum, task) => sum + task.rewardPoints * task.maxCompletions,
        0
      );
      const pointsDistributed = tasks.reduce((sum, task) => {
        const completedCount = completionCounts[task.id] || 0;
        return sum + task.rewardPoints * completedCount;
      }, 0);
      const pointsRemaining = totalPointsAllocated - pointsDistributed;

      const isQuestFull = availableSlots <= 0;
      const completionRate =
        totalSlots > 0 ? (completedSlots / totalSlots) * 100 : 0;

      const stats = {
        totalSlots,
        availableSlots,
        completedSlots,
        totalPointsAllocated,
        pointsDistributed,
        pointsRemaining,
        isQuestFull,
        completionRate,
      };

      console.log("📊 Quest statistics:", {
        campaignId,
        ...stats,
      });

      return stats;
    } catch (error) {
      console.error("Failed to get quest statistics:", error);
      return {
        totalSlots: 0,
        availableSlots: 0,
        completedSlots: 0,
        totalPointsAllocated: 0,
        pointsDistributed: 0,
        pointsRemaining: 0,
        isQuestFull: true,
        completionRate: 0,
      };
    }
  }

  async updateCampaign(
    id: string,
    updates: Partial<Campaign>
  ): Promise<Campaign> {
    // Beta mode: Allow campaign updates without authentication
    // Beta mode: Use regular supabase client since RLS is disabled
    console.log(
      "🔧 Beta mode: Using regular supabase client for campaign update (RLS disabled)"
    );

    const { data, error } = await supabase
      .from("campaigns")
      .update({
        title: updates.title,
        summary: updates.summary,
        details_md: updates.detailsMd,
        budget_points: updates.budgetPoints,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      startupId: data.startup_id,
      title: data.title,
      summary: data.summary,
      detailsMd: data.details_md,
      budgetPoints: data.budget_points,
      status: data.status,
      distributionMethod: data.distribution_method || 'fcfs',
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      publishedAt: data.published_at ? new Date(data.published_at) : undefined,
      closedAt: data.closed_at ? new Date(data.closed_at) : undefined,
      customRewardTitle: data.custom_reward_title,
      customRewardDescription: data.custom_reward_description,
      collectEmails: data.collect_emails || false,
      emailCollectionPurpose: data.email_collection_purpose,
    };
  }

  async deleteCampaign(id: string): Promise<void> {
    // Beta mode: Use regular supabase client since RLS is disabled
    console.log(
      "🔧 Beta mode: Using regular supabase client for campaign deletion (RLS disabled)"
    );

    const { error } = await supabase.from("campaigns").delete().eq("id", id);

    if (error) throw new Error(error.message);
  }

  async listAllCampaigns(): Promise<Campaign[]> {
    // Beta mode: Use regular supabase client since RLS is disabled
    console.log(
      "🔧 Beta mode: Using regular supabase client for listing all campaigns (RLS disabled)"
    );

    const { data, error } = await supabase
      .from("campaigns")
      .select(
        `
        *,
        startup_profiles!inner(
          id,
          name,
          logo_url,
          industry
        )
      `
      )
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data.map((campaign: any) => ({
      id: campaign.id,
      startupId: campaign.startup_id,
      title: campaign.title,
      summary: campaign.summary,
      detailsMd: campaign.details_md,
      budgetPoints: campaign.budget_points,
      status: campaign.status,
      distributionMethod: campaign.distribution_method || 'fcfs',
      createdAt: new Date(campaign.created_at),
      updatedAt: new Date(campaign.updated_at),
      publishedAt: campaign.published_at
        ? new Date(campaign.published_at)
        : undefined,
      closedAt: campaign.closed_at ? new Date(campaign.closed_at) : undefined,
      customRewardTitle: campaign.custom_reward_title,
      customRewardDescription: campaign.custom_reward_description,
      collectEmails: campaign.collect_emails || false,
      emailCollectionPurpose: campaign.email_collection_purpose,
    }));
  }

  async unpublishCampaign(id: string): Promise<void> {
    // Beta mode: Use regular supabase client since RLS is disabled
    console.log(
      "🔧 Beta mode: Using regular supabase client for unpublishing campaign (RLS disabled)"
    );

    const { error } = await supabase
      .from("campaigns")
      .update({ status: "draft" })
      .eq("id", id);

    if (error) throw new Error(error.message);
  }

  async checkQuestCompletion(userId: string): Promise<QuestCompletionStatus> {
    console.log("🔍 Checking quest completion for user:", userId);

    try {
      const { data, error } = await supabase.rpc(
        "check_user_quest_completion",
        {
          p_user_id: userId,
        }
      );

      if (error) {
        console.error("❌ Error checking quest completion:", error);
        throw new Error(error.message);
      }

      const result = data as any;

      return {
        hasCompletedQuests: result.has_completed_quests,
        completedQuestsCount: result.completed_quests_count,
        totalQuestsAttempted: result.total_quests_attempted,
        latestCompletionDate: result.latest_completion_date
          ? new Date(result.latest_completion_date)
          : undefined,
        questDetails: result.quest_details || [],
        canCreateCampaigns: result.can_create_campaigns,
      };
    } catch (error) {
      console.error("❌ Failed to check quest completion:", error);
      // Return fallback data
      return {
        hasCompletedQuests: false,
        completedQuestsCount: 0,
        totalQuestsAttempted: 0,
        questDetails: [],
        canCreateCampaigns: false,
      };
    }
  }

  async validateCampaignCreationEligibility(
    userId: string
  ): Promise<CampaignEligibility> {
    console.log(
      "🔍 Validating campaign creation eligibility for user:",
      userId
    );

    try {
      const { data, error } = await supabase.rpc(
        "validate_campaign_creation_eligibility",
        {
          p_user_id: userId,
        }
      );

      if (error) {
        console.error("❌ Error validating campaign eligibility:", error);
        // Try fallback method
        return await this.validateCampaignEligibilityFallback(userId);
      }

      const result = data as any;

      return {
        userId: result.user_id,
        userRole: result.user_role,
        questCompletion: {
          hasCompletedQuests: result.quest_completion.has_completed_quests,
          completedQuestsCount: result.quest_completion.completed_quests_count,
          totalQuestsAttempted: result.quest_completion.total_quests_attempted,
          latestCompletionDate: result.quest_completion.latest_completion_date
            ? new Date(result.quest_completion.latest_completion_date)
            : undefined,
          questDetails: result.quest_completion.quest_details || [],
          canCreateCampaigns: result.quest_completion.can_create_campaigns,
        },
        isEligible: result.is_eligible,
        requirementMessage: result.requirement_message,
      };
    } catch (error) {
      console.error("❌ Failed to validate campaign eligibility:", error);
      // Try fallback method
      return await this.validateCampaignEligibilityFallback(userId);
    }
  }

  private async validateCampaignEligibilityFallback(
    userId: string
  ): Promise<CampaignEligibility> {
    console.log("🔄 Using fallback method to validate campaign eligibility");

    try {
      // Check if user has any approved submissions
      const { data: submissions, error } = await supabase
        .from("submissions")
        .select("id, status")
        .eq("user_id", userId)
        .eq("status", "approved");

      if (error) {
        console.error("❌ Fallback query failed:", error);
        throw error;
      }

      const completedQuests = submissions?.length || 0;
      const hasCompletedQuests = completedQuests > 0;

      return {
        userId,
        userRole: "unknown",
        questCompletion: {
          hasCompletedQuests,
          completedQuestsCount: completedQuests,
          totalQuestsAttempted: 0,
          questDetails: [],
          canCreateCampaigns: hasCompletedQuests,
        },
        isEligible: hasCompletedQuests,
        requirementMessage: hasCompletedQuests
          ? "Great! You have completed quests and can now create your own campaigns."
          : "To create campaigns, you must first complete at least one quest to understand the platform experience.",
      };
    } catch (error) {
      console.error("❌ Fallback method failed:", error);
      // Final fallback - allow campaign creation
      return {
        userId,
        userRole: "unknown",
        questCompletion: {
          hasCompletedQuests: false,
          completedQuestsCount: 0,
          totalQuestsAttempted: 0,
          questDetails: [],
          canCreateCampaigns: true, // Allow on error
        },
        isEligible: true,
        requirementMessage:
          "Quest eligibility check failed. Proceeding with campaign creation.",
      };
    }
  }

  async getAvailableQuestsForNewUser(
    userId: string
  ): Promise<AvailableQuest[]> {
    console.log("🔍 Getting available quests for new user:", userId);

    try {
      // First try the RPC function
      const { data, error } = await supabase.rpc(
        "get_available_quests_for_new_user",
        {
          p_user_id: userId,
        }
      );

      if (error) {
        console.error("❌ Error getting available quests via RPC:", error);
        // Fallback to direct query
        return await this.getAvailableQuestsFallback(userId);
      }

      const quests = (data as any[]) || [];
      console.log("📊 RPC returned quests:", quests.length);

      if (quests.length === 0) {
        console.log("🔄 No quests from RPC, trying fallback...");
        return await this.getAvailableQuestsFallback(userId);
      }

      const mappedQuests = quests.map((quest) => ({
        taskId: quest.task_id,
        campaignId: quest.campaign_id,
        title: quest.title,
        campaignTitle: quest.campaign_title,
        startupName: quest.startup_name,
        startupLogo: quest.startup_logo,
        rewardPoints: quest.reward_points,
        instructions: quest.instructions,
        maxCompletions: quest.max_completions,
        requiresProof: quest.requires_proof,
        proofType: quest.proof_type,
        createdAt: new Date(quest.created_at),
      }));

      // Sort by creation date (latest first) to show newest quests
      return mappedQuests.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
      );
    } catch (error) {
      console.error("❌ Failed to get available quests:", error);
      // Try fallback method
      return await this.getAvailableQuestsFallback(userId);
    }
  }

  private async getAvailableQuestsFallback(
    _userId: string
  ): Promise<AvailableQuest[]> {
    console.log("🔄 Using fallback method to get available quests");

    try {
      // Direct query fallback
      const { data, error } = await supabase
        .from("tasks")
        .select(
          `
          id,
          title,
          instructions_md,
          reward_points,
          max_completions,
          requires_proof,
          proof_type,
          created_at,
          campaigns!inner(
            id,
            title,
            status,
            startup_profiles!inner(
              name,
              logo_url
            )
          )
        `
        )
        .eq("campaigns.status", "published")
        .order("created_at", { ascending: false })
        .limit(20);

      if (error) {
        console.error("❌ Fallback query failed:", error);
        return [];
      }

      const quests = (data as any[]) || [];
      console.log("📊 Fallback returned quests:", quests.length);

      const mappedQuests = quests.map((quest) => ({
        taskId: quest.id,
        campaignId: quest.campaigns.id,
        title: quest.title,
        campaignTitle: quest.campaigns.title,
        startupName: quest.campaigns.startup_profiles.name,
        startupLogo: quest.campaigns.startup_profiles.logo_url,
        rewardPoints: quest.reward_points,
        instructions: quest.instructions_md,
        maxCompletions: quest.max_completions,
        requiresProof: quest.requires_proof,
        proofType: quest.proof_type,
        createdAt: new Date(quest.created_at),
      }));

      // Sort by creation date (latest first) to show newest quests
      return mappedQuests.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
      );
    } catch (error) {
      console.error("❌ Fallback method failed:", error);
      return [];
    }
  }
}

export const campaignsService = new SupabaseCampaigns();
