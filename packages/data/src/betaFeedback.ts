import { supabase } from "./client";

export interface BetaFeedback {
  id: string;
  userId?: string;
  email?: string;
  type: 'bug' | 'feature' | 'general' | 'rating';
  title: string;
  description: string;
  rating?: number;
  status: 'new' | 'reviewed' | 'resolved' | 'dismissed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBetaFeedbackInput {
  userId?: string;
  email?: string;
  type: 'bug' | 'feature' | 'general' | 'rating';
  title: string;
  description: string;
  rating?: number;
}

export interface UpdateBetaFeedbackInput {
  status?: 'new' | 'reviewed' | 'resolved' | 'dismissed';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  adminNotes?: string;
}

export interface BetaFeedbackStats {
  total: number;
  byType: Record<string, number>;
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
  averageRating: number;
  recentCount: number; // Last 7 days
}

export class SupabaseBetaFeedbackService {
  async createFeedback(input: CreateBetaFeedbackInput): Promise<BetaFeedback> {
    const { data, error } = await supabase
      .from("beta_feedback")
      .insert({
        user_id: input.userId,
        email: input.email,
        type: input.type,
        title: input.title,
        description: input.description,
        rating: input.rating,
        status: 'new',
        priority: 'medium'
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return this.mapToBetaFeedback(data);
  }

  async updateFeedback(feedbackId: string, updates: UpdateBetaFeedbackInput): Promise<BetaFeedback> {
    const { data, error } = await supabase
      .from("beta_feedback")
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq("id", feedbackId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return this.mapToBetaFeedback(data);
  }

  async getAllFeedback(): Promise<BetaFeedback[]> {
    const { data, error } = await supabase
      .from("beta_feedback")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data.map(this.mapToBetaFeedback);
  }

  async getFeedbackByType(type: string): Promise<BetaFeedback[]> {
    const { data, error } = await supabase
      .from("beta_feedback")
      .select("*")
      .eq("type", type)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data.map(this.mapToBetaFeedback);
  }

  async getFeedbackByStatus(status: string): Promise<BetaFeedback[]> {
    const { data, error } = await supabase
      .from("beta_feedback")
      .select("*")
      .eq("status", status)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data.map(this.mapToBetaFeedback);
  }

  async getFeedbackStats(): Promise<BetaFeedbackStats> {
    // Get total count
    const { count: total } = await supabase
      .from("beta_feedback")
      .select("*", { count: 'exact', head: true });

    // Get by type
    const { data: typeData } = await supabase
      .from("beta_feedback")
      .select("type");

    const byType = typeData?.reduce((acc, item) => {
      acc[item.type] = (acc[item.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>) || {};

    // Get by status
    const { data: statusData } = await supabase
      .from("beta_feedback")
      .select("status");

    const byStatus = statusData?.reduce((acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>) || {};

    // Get by priority
    const { data: priorityData } = await supabase
      .from("beta_feedback")
      .select("priority");

    const byPriority = priorityData?.reduce((acc, item) => {
      acc[item.priority] = (acc[item.priority] || 0) + 1;
      return acc;
    }, {} as Record<string, number>) || {};

    // Get average rating
    const { data: ratingData } = await supabase
      .from("beta_feedback")
      .select("rating")
      .not("rating", "is", null);

    const averageRating = ratingData && ratingData.length > 0
      ? ratingData.reduce((sum, item) => sum + item.rating, 0) / ratingData.length
      : 0;

    // Get recent count (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const { count: recentCount } = await supabase
      .from("beta_feedback")
      .select("*", { count: 'exact', head: true })
      .gte("created_at", sevenDaysAgo.toISOString());

    return {
      total: total || 0,
      byType,
      byStatus,
      byPriority,
      averageRating: Math.round(averageRating * 10) / 10,
      recentCount: recentCount || 0
    };
  }

  async exportFeedback(): Promise<string> {
    const feedback = await this.getAllFeedback();
    
    const csvContent = [
      "ID,Type,Title,Description,Rating,Status,Priority,User ID,Email,Created At,Updated At",
      ...feedback.map(item => [
        item.id,
        item.type,
        `"${item.title.replace(/"/g, '""')}"`,
        `"${item.description.replace(/"/g, '""')}"`,
        item.rating || '',
        item.status,
        item.priority,
        item.userId || '',
        item.email || '',
        item.createdAt.toISOString(),
        item.updatedAt.toISOString()
      ].join(','))
    ].join('\n');

    return csvContent;
  }

  private mapToBetaFeedback(data: any): BetaFeedback {
    return {
      id: data.id,
      userId: data.user_id,
      email: data.email,
      type: data.type,
      title: data.title,
      description: data.description,
      rating: data.rating,
      status: data.status,
      priority: data.priority,
      adminNotes: data.admin_notes,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at)
    };
  }
}

export const betaFeedbackService = new SupabaseBetaFeedbackService();
