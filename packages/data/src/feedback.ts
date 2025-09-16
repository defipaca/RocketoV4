import { supabase } from "./client";

export interface ProjectFeedback {
  id: string;
  projectId: string;
  userId: string;
  rating: number;
  feedbackText?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateFeedbackInput {
  projectId: string;
  userId: string;
  rating: number;
  feedbackText?: string;
}

export interface UpdateFeedbackInput {
  rating?: number;
  feedbackText?: string;
}

export interface FeedbackStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export interface FeedbackService {
  createFeedback(input: CreateFeedbackInput): Promise<ProjectFeedback>;
  updateFeedback(feedbackId: string, updates: UpdateFeedbackInput): Promise<ProjectFeedback>;
  deleteFeedback(feedbackId: string): Promise<void>;
  getFeedbackByProject(projectId: string): Promise<ProjectFeedback[]>;
  getFeedbackByUser(userId: string): Promise<ProjectFeedback[]>;
  getUserFeedbackForProject(projectId: string, userId: string): Promise<ProjectFeedback | null>;
  getFeedbackStats(projectId: string): Promise<FeedbackStats>;
}

export class SupabaseFeedbackService implements FeedbackService {
  async createFeedback(input: CreateFeedbackInput): Promise<ProjectFeedback> {
    console.log("🔧 Beta mode: Creating project feedback (RLS disabled)");
    
    const { data, error } = await supabase
      .from("project_feedback")
      .insert({
        project_id: input.projectId,
        user_id: input.userId,
        rating: input.rating,
        feedback_text: input.feedbackText,
      })
      .select()
      .single();

    if (error) {
      console.error("❌ Failed to create feedback:", error);
      throw new Error(error.message);
    }

    return {
      id: data.id,
      projectId: data.project_id,
      userId: data.user_id,
      rating: data.rating,
      feedbackText: data.feedback_text,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async updateFeedback(feedbackId: string, updates: UpdateFeedbackInput): Promise<ProjectFeedback> {
    console.log("🔧 Beta mode: Updating project feedback (RLS disabled)");
    
    const { data, error } = await supabase
      .from("project_feedback")
      .update({
        rating: updates.rating,
        feedback_text: updates.feedbackText,
        updated_at: new Date().toISOString(),
      })
      .eq("id", feedbackId)
      .select()
      .single();

    if (error) {
      console.error("❌ Failed to update feedback:", error);
      throw new Error(error.message);
    }

    return {
      id: data.id,
      projectId: data.project_id,
      userId: data.user_id,
      rating: data.rating,
      feedbackText: data.feedback_text,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async deleteFeedback(feedbackId: string): Promise<void> {
    console.log("🔧 Beta mode: Deleting project feedback (RLS disabled)");
    
    const { error } = await supabase
      .from("project_feedback")
      .delete()
      .eq("id", feedbackId);

    if (error) {
      console.error("❌ Failed to delete feedback:", error);
      throw new Error(error.message);
    }
  }

  async getFeedbackByProject(projectId: string): Promise<ProjectFeedback[]> {
    console.log("🔧 Beta mode: Getting feedback by project (RLS disabled)");
    
    const { data, error } = await supabase
      .from("project_feedback")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("❌ Failed to get project feedback:", error);
      throw new Error(error.message);
    }

    return data.map(item => ({
      id: item.id,
      projectId: item.project_id,
      userId: item.user_id,
      rating: item.rating,
      feedbackText: item.feedback_text,
      createdAt: new Date(item.created_at),
      updatedAt: new Date(item.updated_at),
    }));
  }

  async getFeedbackByUser(userId: string): Promise<ProjectFeedback[]> {
    console.log("🔧 Beta mode: Getting feedback by user (RLS disabled)");
    
    const { data, error } = await supabase
      .from("project_feedback")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("❌ Failed to get user feedback:", error);
      throw new Error(error.message);
    }

    return data.map(item => ({
      id: item.id,
      projectId: item.project_id,
      userId: item.user_id,
      rating: item.rating,
      feedbackText: item.feedback_text,
      createdAt: new Date(item.created_at),
      updatedAt: new Date(item.updated_at),
    }));
  }

  async getUserFeedbackForProject(projectId: string, userId: string): Promise<ProjectFeedback | null> {
    console.log("🔧 Beta mode: Getting user feedback for project (RLS disabled)");
    
    const { data, error } = await supabase
      .from("project_feedback")
      .select("*")
      .eq("project_id", projectId)
      .eq("user_id", userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned
        return null;
      }
      console.error("❌ Failed to get user feedback for project:", error);
      throw new Error(error.message);
    }

    return {
      id: data.id,
      projectId: data.project_id,
      userId: data.user_id,
      rating: data.rating,
      feedbackText: data.feedback_text,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async getFeedbackStats(projectId: string): Promise<FeedbackStats> {
    console.log("🔧 Beta mode: Getting feedback stats (RLS disabled)");
    
    const { data, error } = await supabase
      .from("project_feedback")
      .select("rating")
      .eq("project_id", projectId);

    if (error) {
      console.error("❌ Failed to get feedback stats:", error);
      throw new Error(error.message);
    }

    if (data.length === 0) {
      return {
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      };
    }

    const totalReviews = data.length;
    const averageRating = data.reduce((sum, item) => sum + item.rating, 0) / totalReviews;
    
    const ratingDistribution = data.reduce((dist, item) => {
      dist[item.rating as keyof typeof dist]++;
      return dist;
    }, { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });

    return {
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal place
      totalReviews,
      ratingDistribution,
    };
  }
}

export const feedbackService = new SupabaseFeedbackService();
