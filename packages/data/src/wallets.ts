import type { Redemption, Transaction, Wallet, Wallets } from "@rocketo/domain";
import { authService, eventEmitter } from "@rocketo/services";
import { createAuthenticatedSupabaseClient, supabase } from "./client";

export class SupabaseWallets implements Wallets {
  constructor() {
    // Subscribe to submission approved events
    eventEmitter.subscribe("SubmissionApproved", async (event) => {
      const { userId, rewardPoints } = event.data;
      await this.creditPoints(userId, rewardPoints, "Task completion reward", {
        submissionId: event.data.submissionId,
        taskId: event.data.taskId,
      });
    });
  }

  async getWallet(userId: string): Promise<Wallet> {
    const supa = createAuthenticatedSupabaseClient(userId);
    const { data, error } = await supa
      .from("wallets")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      // Create wallet if it doesn't exist
      const { data: newWallet, error: createError } = await supa
        .from("wallets")
        .insert({
          user_id: userId,
          points: 0,
          lifetime_points: 0,
          cash_cents: 0,
        })
        .select()
        .single();

      if (createError) throw new Error(createError.message);

      return {
        userId: newWallet.user_id,
        points: newWallet.points,
        lifetimePoints: newWallet.lifetime_points,
        cashCents: newWallet.cash_cents,
        updatedAt: new Date(newWallet.updated_at),
      };
    }

    return {
      userId: data.user_id,
      points: data.points,
      lifetimePoints: data.lifetime_points,
      cashCents: data.cash_cents,
      updatedAt: new Date(data.updated_at),
    };
  }

  async creditPoints(
    userId: string,
    points: number,
    description: string,
    meta?: Record<string, any>
  ): Promise<void> {
    const { error } = await supabase.rpc("credit_points_safe", {
      user_id: userId,
      points_amount: points,
      transaction_description: description,
      transaction_metadata: meta || {},
    });

    if (error) throw new Error(error.message);
  }

  async debitPoints(
    userId: string,
    points: number,
    description: string
  ): Promise<void> {
    const { error } = await supabase.rpc("debit_points_safe", {
      user_id: userId,
      points_amount: points,
      transaction_description: description,
    });

    if (error) throw new Error(error.message);
  }

  async getTransactions(userId: string, limit = 50): Promise<Transaction[]> {
    const supa = createAuthenticatedSupabaseClient(userId);
    const { data, error } = await supa
      .from("transactions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw new Error(error.message);

    return data.map((item) => ({
      id: item.id,
      userId: item.user_id,
      type: item.type,
      points: item.points,
      description: item.description,
      metadata: item.metadata,
      createdAt: new Date(item.created_at),
    }));
  }

  async redeemReward(userId: string, rewardId: string): Promise<Redemption> {
    const user = await authService.requireRole("community");
    const supa = createAuthenticatedSupabaseClient(user.id);
    const { data, error } = await supa.rpc("redeem_reward_safe", {
      user_id: userId,
      reward_id: rewardId,
    });

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      userId: data.user_id,
      rewardId: data.reward_id,
      pointsCost: data.points_cost,
      status: data.status,
      createdAt: new Date(data.created_at),
      fulfilledAt: data.fulfilled_at ? new Date(data.fulfilled_at) : undefined,
    };
  }

  async getRedemptions(userId: string): Promise<Redemption[]> {
    const supa = createAuthenticatedSupabaseClient(userId);
    const { data, error } = await supa
      .from("redemptions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return data.map((item) => ({
      id: item.id,
      userId: item.user_id,
      rewardId: item.reward_id,
      pointsCost: item.points_cost,
      status: item.status,
      createdAt: new Date(item.created_at),
      fulfilledAt: item.fulfilled_at ? new Date(item.fulfilled_at) : undefined,
    }));
  }
}

export const walletsService = new SupabaseWallets();
