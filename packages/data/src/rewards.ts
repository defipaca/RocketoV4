import type { CreateRewardInput, Reward, Rewards } from "@rocketo/domain";
import { authService } from "@rocketo/services";
import { supabase } from "./client";

export class SupabaseRewards implements Rewards {
  async createReward(input: CreateRewardInput): Promise<Reward> {
    const user = await authService.requireRole("admin");

    const { data, error } = await supabase
      .from("rewards")
      .insert({
        title: input.title,
        description: input.description,
        points_cost: input.pointsCost,
        cash_value_cents: input.cashValueCents,
        image_url: input.imageUrl,
        stock_quantity: input.stockQuantity,
        is_active: true,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      title: data.title,
      description: data.description,
      pointsCost: data.points_cost,
      cashValueCents: data.cash_value_cents,
      imageUrl: data.image_url,
      isActive: data.is_active,
      stockQuantity: data.stock_quantity,
      createdAt: new Date(data.created_at),
    };
  }

  async updateReward(id: string, updates: Partial<Reward>): Promise<Reward> {
    const user = await authService.requireRole("admin");

    const { data, error } = await supabase
      .from("rewards")
      .update({
        title: updates.title,
        description: updates.description,
        points_cost: updates.pointsCost,
        cash_value_cents: updates.cashValueCents,
        image_url: updates.imageUrl,
        is_active: updates.isActive,
        stock_quantity: updates.stockQuantity,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      title: data.title,
      description: data.description,
      pointsCost: data.points_cost,
      cashValueCents: data.cash_value_cents,
      imageUrl: data.image_url,
      isActive: data.is_active,
      stockQuantity: data.stock_quantity,
      createdAt: new Date(data.created_at),
    };
  }

  async deleteReward(id: string): Promise<void> {
    const user = await authService.requireRole("admin");

    const { error } = await supabase.from("rewards").delete().eq("id", id);

    if (error) throw new Error(error.message);
  }

  async listRewards(activeOnly = true): Promise<Reward[]> {
    // Allow anonymous access to rewards catalog
    let query = supabase.from("rewards").select("*");

    if (activeOnly) {
      query = query.eq("is_active", true);
    }

    query = query.order("points_cost");

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    return data.map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      pointsCost: item.points_cost,
      cashValueCents: item.cash_value_cents,
      imageUrl: item.image_url,
      isActive: item.is_active,
      stockQuantity: item.stock_quantity,
      createdAt: new Date(item.created_at),
    }));
  }

  async getReward(id: string): Promise<Reward | null> {
    // Allow anonymous access to individual rewards
    const { data, error } = await supabase
      .from("rewards")
      .select("*")
      .eq("id", id)
      .single();

    if (error) return null;

    return {
      id: data.id,
      title: data.title,
      description: data.description,
      pointsCost: data.points_cost,
      cashValueCents: data.cash_value_cents,
      imageUrl: data.image_url,
      isActive: data.is_active,
      stockQuantity: data.stock_quantity,
      createdAt: new Date(data.created_at),
    };
  }
}

export const rewardsService = new SupabaseRewards();
