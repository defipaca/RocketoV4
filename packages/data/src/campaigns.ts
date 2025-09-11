import type {
  Campaign,
  CampaignListParams,
  Campaigns,
  CreateCampaignInput,
  CreateTaskInput,
  Task,
} from "@rocketo/domain";
import { authService } from "@rocketo/services";
import { createAuthenticatedSupabaseClient, supabase } from "./client";

export class SupabaseCampaigns implements Campaigns {
    async createCampaign(input: CreateCampaignInput): Promise<Campaign> {
      console.log("🚀 Attempting to create campaign...");
      console.log("📝 Campaign input:", input);
      
      try {
        // Beta bypass - auto-approve all users
        const session = await authService.getSession();
        const user = session?.user || { id: "temp-user", role: "startup_unverified" };
        console.log("🔧 Beta mode: Using session user:", user);
        const supa = createAuthenticatedSupabaseClient(user.id);  
    const { data, error } = await supa
      .from("campaigns")
      .insert({
        startup_id: input.startupId,
        title: input.title,
        summary: input.summary,
        details_md: input.detailsMd,
        budget_points: input.budgetPoints,
        status: "draft",
      })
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
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      publishedAt: data.published_at ? new Date(data.published_at) : undefined,
      closedAt: data.closed_at ? new Date(data.closed_at) : undefined,
    };

} catch (error) {
  console.log("❌ Campaign creation failed:", error);
  throw error;
}
  }

  async addTask(campaignId: string, input: CreateTaskInput): Promise<Task> {
    // Beta mode: Allow task creation without authentication
    const session = await authService.getSession();
    const user = session?.user || { id: "temp-user", role: "startup_unverified" };
    console.log("🔧 Beta mode: Allowing task creation for user:", user);
    const supa = createAuthenticatedSupabaseClient(user.id);

    const { data, error } = await supa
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
    const session = await authService.getSession();
    const user = session?.user || { id: "temp-user", role: "startup_unverified" };
    console.log("🔧 Beta mode: Publishing campaign for user:", user);
    const supa = createAuthenticatedSupabaseClient(user.id);
  
    // Beta mode: Skip verification and subscription checks
    console.log("🚀 Beta mode: Bypassing verification and subscription checks");
  
    const { data, error } = await supa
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
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      publishedAt: data.published_at ? new Date(data.published_at) : undefined,
      closedAt: data.closed_at ? new Date(data.closed_at) : undefined,
    };
  }

   

  async closeCampaign(id: string): Promise<Campaign> {
    // Beta mode: Allow campaign closing without authentication
    const session = await authService.getSession();
    const user = session?.user || { id: "temp-user", role: "startup_verified" };
    console.log("🔧 Beta mode: Allowing campaign closing for user:", user);
    const supa = createAuthenticatedSupabaseClient(user.id);

    const { data, error } = await supa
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
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      publishedAt: data.published_at ? new Date(data.published_at) : undefined,
      closedAt: data.closed_at ? new Date(data.closed_at) : undefined,
    };
  }
  // Add these functions to the SupabaseCampaigns class

async createTask(campaignId: string, taskData: Omit<Task, 'id' | 'campaignId' | 'createdAt'>): Promise<Task> {
  // Beta bypass - auto-approve all users
  const session = await authService.getSession();
  const user = session?.user || { id: "temp-user", role: "startup_unverified" };
  console.log("🔧 Beta mode: Creating task for user:", user);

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
    console.error("Failed to create task:", error);
    throw error;
  }
}

async updateTask(taskId: string, updates: Partial<Task>): Promise<Task> {
  // Beta bypass - auto-approve all users
  const session = await authService.getSession();
  const user = session?.user || { id: "temp-user", role: "startup_unverified" };
  console.log("🔧 Beta mode: Updating task for user:", user);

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
  const session = await authService.getSession();
  const user = session?.user || { id: "temp-user", role: "startup_unverified" };
  console.log("🔧 Beta mode: Deleting task for user:", user);

  try {
    const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", taskId);

    if (error) throw new Error(error.message);
  } catch (error) {
    console.error("Failed to delete task:", error);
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
      } else {
        query = query.order("published_at", { ascending: false });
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
        createdAt: new Date(item.created_at),
        updatedAt: new Date(item.updated_at),
        publishedAt: item.published_at
          ? new Date(item.published_at)
          : undefined,
        closedAt: item.closed_at ? new Date(item.closed_at) : undefined,
      }));
    } catch (error) {
      console.warn(
        "Database connection failed, returning empty campaigns list"
      );
      return [];
    }
  }async listByStartup(startupId: string): Promise<Campaign[]> {
    // Beta bypass - auto-approve all users  
    const session = await authService.getSession();
    const user = session?.user || { id: "temp-user", role: "startup_unverified" };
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
        createdAt: new Date(item.created_at),
        updatedAt: new Date(item.updated_at),
        publishedAt: item.published_at ? new Date(item.published_at) : undefined,
        closedAt: item.closed_at ? new Date(item.closed_at) : undefined,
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

      return {
        id: data.id,
        startupId: data.startup_id,
        title: data.title,
        summary: data.summary,
        detailsMd: data.details_md,
        budgetPoints: data.budget_points,
        status: data.status,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
        publishedAt: data.published_at
          ? new Date(data.published_at)
          : undefined,
        closedAt: data.closed_at ? new Date(data.closed_at) : undefined,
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

  async updateCampaign(
    id: string,
    updates: Partial<Campaign>
  ): Promise<Campaign> {
    // Beta mode: Allow campaign updates without authentication
    const session = await authService.getSession();
    const user = session?.user || { id: "temp-user", role: "startup_unverified" };
    console.log("🔧 Beta mode: Allowing campaign update for user:", user);
    const supa = createAuthenticatedSupabaseClient(user.id);

    const { data, error } = await supa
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
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      publishedAt: data.published_at ? new Date(data.published_at) : undefined,
      closedAt: data.closed_at ? new Date(data.closed_at) : undefined,
    };
  }

  async deleteCampaign(id: string): Promise<void> {
    const user = await authService.requireRole(["startup_verified", "startup_unverified"]);
    const supa = createAuthenticatedSupabaseClient(user.id);

    const { error } = await supa.from("campaigns").delete().eq("id", id);

    if (error) throw new Error(error.message);
  }
}

export const campaignsService = new SupabaseCampaigns();
