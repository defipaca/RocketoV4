import type { Redemption, Transaction, Wallet, Wallets } from "@rocketo/domain";
import { authService, eventEmitter } from "@rocketo/services";
import { supabase } from "./client";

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
    // Beta mode: Use regular supabase client since RLS is disabled
    console.log(
      "🔧 Beta mode: Using regular supabase client for wallet (RLS disabled)"
    );
    console.log("🔍 Getting wallet for user ID:", userId);
    console.log("🔍 User ID type:", typeof userId);
    console.log("🔍 User ID length:", userId?.length);
    console.log(
      "🔍 Supabase URL:",
      (import.meta as any).env?.VITE_SUPABASE_URL || "not set"
    );
    console.log(
      "🔍 Supabase Key exists:",
      !!(import.meta as any).env?.VITE_SUPABASE_ANON_KEY
    );

    try {
      const { data, error } = await supabase
        .from("wallets")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      console.log("🔍 Wallet query result:", { data, error });

      if (error) {
        console.error("❌ Error fetching wallet:", error);
        console.error("❌ Error details:", {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code,
        });
        throw new Error(`Failed to fetch wallet: ${error.message}`);
      }

      if (!data) {
        console.log(
          "💰 No wallet found, creating new wallet for user:",
          userId
        );
        // Create wallet if it doesn't exist
        const { data: newWallet, error: createError } = await supabase
          .from("wallets")
          .insert({
            user_id: userId,
            points: 0,
            lifetime_points: 0,
            cash_cents: 0,
          })
          .select()
          .single();

        console.log("🔍 Wallet creation result:", { newWallet, createError });

        if (createError) {
          console.error("❌ Error creating wallet:", createError);
          console.error("❌ Create error details:", {
            message: createError.message,
            details: createError.details,
            hint: createError.hint,
            code: createError.code,
          });
          throw new Error(`Failed to create wallet: ${createError.message}`);
        }

        console.log("✅ Created new wallet:", newWallet);
        return {
          userId: newWallet.user_id,
          points: newWallet.points,
          lifetimePoints: newWallet.lifetime_points,
          cashCents: newWallet.cash_cents,
          updatedAt: new Date(newWallet.updated_at),
        };
      }

      console.log("✅ Found existing wallet:", data);
      return {
        userId: data.user_id,
        points: data.points,
        lifetimePoints: data.lifetime_points,
        cashCents: data.cash_cents,
        updatedAt: new Date(data.updated_at),
      };
    } catch (error) {
      console.error("❌ getWallet failed completely:", error);
      throw error;
    }
  }

  async creditPoints(
    userId: string,
    points: number,
    description: string,
    meta?: Record<string, any>
  ): Promise<void> {
    console.log("🔄 creditPoints called with:", {
      userId,
      points,
      description,
      meta,
    });

    // For now, use fallback method directly since database function is not available
    console.log("📡 Using fallback method (database function not available)");
    await this.creditPointsFallback(userId, points, description, meta);

    // TODO: Re-enable RPC call when database function is available
    /*
    try {
      console.log("📡 Attempting to call credit_points_safe RPC...");
      const { error } = await supabase.rpc("credit_points_safe", {
        points_amount: points,
        transaction_description: description,
        transaction_metadata: meta || {},
        user_id: userId,
      });

      if (error) {
        console.warn("⚠️ credit_points_safe function not available, using fallback method:", error.message);
        await this.creditPointsFallback(userId, points, description, meta);
      } else {
        console.log("✅ credit_points_safe RPC successful!");
      }
    } catch (error: any) {
      console.warn("⚠️ Failed to credit points via RPC, using fallback method:", error.message);
      await this.creditPointsFallback(userId, points, description, meta);
    }
    */
  }

  private async creditPointsFallback(
    userId: string,
    points: number,
    description: string,
    meta?: Record<string, any>
  ): Promise<void> {
    console.log("🔄 Using creditPointsFallback method...");
    // Beta mode: Use regular supabase client since RLS is disabled

    try {
      // Insert transaction record
      console.log("📝 Inserting transaction record...");
      const { error: transactionError } = await supabase
        .from("transactions")
        .insert({
          user_id: userId,
          type: "credit",
          points: points,
          description: description,
          metadata: meta || {},
        });

      if (transactionError) {
        console.error("❌ Failed to insert transaction:", transactionError);
        throw new Error(transactionError.message);
      }
      console.log("✅ Transaction record inserted successfully");

      // Update or create wallet - ADD points to existing balance
      console.log("💰 Updating wallet...");

      // First, get current wallet balance
      const { data: currentWallet } = await supabase
        .from("wallets")
        .select("points, lifetime_points")
        .eq("user_id", userId)
        .single();

      const currentPoints = currentWallet?.points || 0;
      const currentLifetimePoints = currentWallet?.lifetime_points || 0;
      const newPoints = currentPoints + points;
      const newLifetimePoints = currentLifetimePoints + points;

      console.log(
        `💰 Wallet update: ${currentPoints} + ${points} = ${newPoints} points`
      );

      const { error: walletError } = await supabase.from("wallets").upsert(
        {
          user_id: userId,
          points: newPoints,
          lifetime_points: newLifetimePoints,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id",
          ignoreDuplicates: false,
        }
      );

      if (walletError) {
        console.error("❌ Failed to update wallet:", walletError);
        throw new Error(walletError.message);
      }
      console.log("✅ Wallet updated successfully");
    } catch (error) {
      console.error("❌ creditPointsFallback failed:", error);
      throw error;
    }
  }

  async debitPoints(
    userId: string,
    points: number,
    description: string
  ): Promise<void> {
    console.log("🔄 debitPoints called with:", { userId, points, description });

    // For now, use fallback method directly since database function is not available
    console.log("📡 Using fallback method (database function not available)");
    await this.debitPointsFallback(userId, points, description);

    // TODO: Re-enable RPC call when database function is available
    /*
    try {
      const { error } = await supabase.rpc("debit_points_safe", {
        user_id: userId,
        points_amount: points,
        transaction_description: description,
      });

      if (error) {
        console.warn("debit_points_safe function not available, using fallback method:", error.message);
        await this.debitPointsFallback(userId, points, description);
      }
    } catch (error: any) {
      console.warn("Failed to debit points via RPC, using fallback method:", error.message);
      await this.debitPointsFallback(userId, points, description);
    }
    */
  }

  private async debitPointsFallback(
    userId: string,
    points: number,
    description: string
  ): Promise<void> {
    console.log("🔄 Using debitPointsFallback method...");
    // Beta mode: Use regular supabase client since RLS is disabled

    try {
      // Check current balance first
      console.log("💰 Checking current wallet balance...");
      const { data: wallet, error: walletFetchError } = await supabase
        .from("wallets")
        .select("points")
        .eq("user_id", userId)
        .single();

      if (walletFetchError) {
        console.error("❌ Wallet not found:", walletFetchError);
        throw new Error("Wallet not found");
      }

      if (!wallet || wallet.points < points) {
        console.error("❌ Insufficient points balance:", {
          current: wallet?.points,
          required: points,
        });
        throw new Error("Insufficient points balance");
      }

      console.log("✅ Wallet balance sufficient:", wallet.points);

      // Insert transaction record
      console.log("📝 Inserting debit transaction record...");
      const { error: transactionError } = await supabase
        .from("transactions")
        .insert({
          user_id: userId,
          type: "debit",
          points: points,
          description: description,
        });

      if (transactionError) {
        console.error("❌ Failed to insert transaction:", transactionError);
        throw new Error(transactionError.message);
      }
      console.log("✅ Debit transaction record inserted successfully");

      // Update wallet
      console.log("💰 Updating wallet balance...");
      const { error: walletError } = await supabase
        .from("wallets")
        .update({
          points: wallet.points - points,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId);

      if (walletError) {
        console.error("❌ Failed to update wallet:", walletError);
        throw new Error(walletError.message);
      }
      console.log("✅ Wallet balance updated successfully");
    } catch (error) {
      console.error("❌ debitPointsFallback failed:", error);
      throw error;
    }
  }

  async getTransactions(userId: string, limit = 50): Promise<Transaction[]> {
    // Beta mode: Use regular supabase client since RLS is disabled
    const { data, error } = await supabase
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
    // Beta mode: Allow reward redemption without authentication
    await authService.getSession();
    // Beta mode: Use regular supabase client since RLS is disabled
    console.log("🔧 Beta mode: Allowing reward redemption for user:", userId);
    const { data, error } = await supabase.rpc("redeem_reward_safe", {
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
    // Beta mode: Use regular supabase client since RLS is disabled
    const { data, error } = await supabase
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

  async createWithdrawal(
    userId: string,
    amountCents: number,
    description?: string
  ): Promise<{
    withdrawalId: string;
    transferId: string;
    amountCents: number;
    netAmountCents: number;
    platformFeeCents: number;
    platformFeePercent: number;
    status: string;
  }> {
    console.log("💰 Creating withdrawal for user:", {
      userId,
      amountCents,
      description,
    });

    try {
      const response = await fetch("/api/stripe/create-withdrawal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          amountCents,
          description: description || "Points to cash withdrawal",
        }),
      });

      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ error: "Unknown error" }));
        console.error("❌ Withdrawal API error:", errorData);
        throw new Error(
          `Withdrawal error: ${errorData.error || response.statusText}`
        );
      }

      const result = await response.json();
      console.log("✅ Withdrawal created successfully:", result);

      return result;
    } catch (error) {
      console.error("❌ Error creating withdrawal:", error);
      throw error;
    }
  }

  async getWithdrawals(userId: string): Promise<any[]> {
    console.log("📋 Getting withdrawals for user:", userId);

    try {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", userId)
        .eq("type", "debit")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("❌ Error fetching withdrawals:", error);
        throw new Error(`Failed to fetch withdrawals: ${error.message}`);
      }

      // Filter for withdrawal transactions and transform data
      const withdrawals = (data || [])
        .filter(
          (transaction) =>
            transaction.metadata?.transaction_type === "withdrawal"
        )
        .map((transaction) => ({
          id: transaction.id,
          user_id: transaction.user_id,
          amount_cents:
            transaction.metadata?.amount_cents || transaction.points,
          platform_fee_cents:
            transaction.metadata?.platform_fee_cents ||
            Math.round(transaction.points * 0.06),
          net_amount_cents:
            transaction.metadata?.net_amount_cents ||
            Math.round(transaction.points * 0.94),
          status: transaction.metadata?.status || "completed",
          description: transaction.description,
          created_at: transaction.created_at,
          updated_at: transaction.created_at,
        }));

      return withdrawals;
    } catch (error) {
      console.error("❌ Error in getWithdrawals:", error);
      throw error;
    }
  }
}

export const walletsService = new SupabaseWallets();
