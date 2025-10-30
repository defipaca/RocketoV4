import type { Redemption, Transaction, Wallet, Wallets } from "@rocketo/domain";
import { authService, eventEmitter } from "@rocketo/services";
import { supabase } from "./client";

export class SupabaseWallets implements Wallets {
  constructor() {
    // Subscribe to submission approved events
    eventEmitter.subscribe("SubmissionApproved", async (event) => {
      console.log(
        "🎯 SubmissionApproved event received in wallets service:",
        event
      );
      const { userId, rewardPoints, rewardCashCents } = event.data;

      console.log("🎯 Event data extracted:", {
        userId,
        rewardPoints,
        rewardCashCents,
        submissionId: event.data.submissionId,
        taskId: event.data.taskId,
      });

      // Credit points if there are any
      if (rewardPoints && rewardPoints > 0) {
        console.log("🎯 Crediting points:", rewardPoints, "to user:", userId);
        await this.creditPoints(
          userId,
          rewardPoints,
          "Task completion reward",
          {
            submissionId: event.data.submissionId,
            taskId: event.data.taskId,
          }
        );
      } else {
        console.log("⚠️ No points to credit (rewardPoints:", rewardPoints, ")");
      }

      // Credit cash if there are any
      if (rewardCashCents && rewardCashCents > 0) {
        await this.creditCash(
          userId,
          rewardCashCents,
          "Task completion reward",
          {
            submissionId: event.data.submissionId,
            taskId: event.data.taskId,
          }
        );
      }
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

    try {
      console.log("📡 Attempting to call credit_points_safe RPC...");
      const { error } = await supabase.rpc("credit_points_safe", {
        p_user_id: userId,
        p_points: points,
        p_description: description,
        p_metadata: meta || {},
      });

      if (error) {
        console.warn(
          "⚠️ credit_points_safe function not available, using fallback method:",
          error.message
        );
        await this.creditPointsFallback(userId, points, description, meta);
      } else {
        console.log("✅ credit_points_safe RPC successful!");
      }
    } catch (error: any) {
      console.warn(
        "⚠️ Failed to credit points via RPC, using fallback method:",
        error.message
      );
      await this.creditPointsFallback(userId, points, description, meta);
    }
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

    // Don't debit 0 or negative points
    if (points <= 0) {
      console.log(
        "💰 Skipping debit - points amount is 0 or negative:",
        points
      );
      return;
    }

    try {
      console.log("📡 Attempting to call debit_points_safe RPC...");
      const { error } = await supabase.rpc("debit_points_safe", {
        p_user_id: userId,
        p_points: points,
        p_description: description,
      });

      if (error) {
        console.warn(
          "⚠️ debit_points_safe function not available, using fallback method:",
          error.message
        );
        await this.debitPointsFallback(userId, points, description);
      } else {
        console.log("✅ debit_points_safe RPC successful!");
      }
    } catch (error: any) {
      console.warn(
        "⚠️ Failed to debit points via RPC, using fallback method:",
        error.message
      );
      await this.debitPointsFallback(userId, points, description);
    }
  }

  private async debitPointsFallback(
    userId: string,
    points: number,
    description: string
  ): Promise<void> {
    console.log("🔄 Using debitPointsFallback method...");

    // Don't debit 0 or negative points
    if (points <= 0) {
      console.log(
        "💰 Skipping debit fallback - points amount is 0 or negative:",
        points
      );
      return;
    }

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

  async creditCash(
    userId: string,
    cashCents: number,
    description: string,
    meta?: Record<string, any>
  ): Promise<void> {
    console.log("🔄 creditCash called with:", {
      userId,
      cashCents,
      description,
      meta,
    });

    // Don't credit 0 or negative cash
    if (cashCents <= 0) {
      console.log(
        "💰 Skipping cash credit - amount is 0 or negative:",
        cashCents
      );
      return;
    }

    try {
      console.log("📡 Attempting to call credit_cash_safe RPC...");
      const { error } = await supabase.rpc("credit_cash_safe", {
        p_user_id: userId,
        p_cash_cents: cashCents,
        p_description: description,
        p_metadata: meta || {},
      });

      if (error) {
        console.warn(
          "⚠️ credit_cash_safe function not available, using fallback method:",
          error.message
        );
        await this.creditCashFallback(userId, cashCents, description, meta);
      } else {
        console.log("✅ credit_cash_safe RPC successful!");
      }
    } catch (error: any) {
      console.warn(
        "⚠️ Failed to credit cash via RPC, using fallback method:",
        error.message
      );
      await this.creditCashFallback(userId, cashCents, description, meta);
    }
  }

  private async creditCashFallback(
    userId: string,
    cashCents: number,
    description: string,
    meta?: Record<string, any>
  ): Promise<void> {
    console.log("🔄 Using creditCashFallback method...");
    // Beta mode: Use regular supabase client since RLS is disabled

    try {
      // Insert transaction record
      console.log("💰 Inserting cash transaction record...");
      const { error: transactionError } = await supabase
        .from("transactions")
        .insert({
          user_id: userId,
          type: "credit",
          points: 0, // No points for cash transactions
          cash_cents: cashCents,
          description: description,
          metadata: meta || {},
        });

      if (transactionError) {
        console.error("❌ Failed to insert transaction:", transactionError);
        throw new Error(transactionError.message);
      }

      // Update or create wallet - ADD cash to existing balance
      console.log("💰 Updating wallet...");

      // First, get current wallet balance
      const { data: currentWallet } = await supabase
        .from("wallets")
        .select("cash_cents")
        .eq("user_id", userId)
        .single();

      const currentCash = currentWallet?.cash_cents || 0;
      const newCash = currentCash + cashCents;

      console.log(
        `💰 Wallet update: ${currentCash} + ${cashCents} = ${newCash} cents`
      );

      const { error: walletError } = await supabase.from("wallets").upsert(
        {
          user_id: userId,
          cash_cents: newCash,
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
      console.log("✅ Cash credited successfully");
    } catch (error) {
      console.error("❌ creditCashFallback failed:", error);
      throw error;
    }
  }

  async debitCash(
    userId: string,
    cashCents: number,
    description: string
  ): Promise<void> {
    console.log("🔄 debitCash called with:", {
      userId,
      cashCents,
      description,
    });

    // Don't debit 0 or negative cash
    if (cashCents <= 0) {
      console.log(
        "💰 Skipping cash debit - amount is 0 or negative:",
        cashCents
      );
      return;
    }

    try {
      console.log("📡 Attempting to call debit_cash_safe RPC...");
      const { error } = await supabase.rpc("debit_cash_safe", {
        p_user_id: userId,
        p_cash_cents: cashCents,
        p_description: description,
      });

      if (error) {
        console.warn(
          "⚠️ debit_cash_safe function not available, using fallback method:",
          error.message
        );
        await this.debitCashFallback(userId, cashCents, description);
      } else {
        console.log("✅ debit_cash_safe RPC successful!");
      }
    } catch (error: any) {
      console.warn(
        "⚠️ Failed to debit cash via RPC, using fallback method:",
        error.message
      );
      await this.debitCashFallback(userId, cashCents, description);
    }
  }

  private async debitCashFallback(
    userId: string,
    cashCents: number,
    description: string
  ): Promise<void> {
    console.log("🔄 Using debitCashFallback method...");

    // Don't debit 0 or negative cash
    if (cashCents <= 0) {
      console.log(
        "💰 Skipping cash debit fallback - amount is 0 or negative:",
        cashCents
      );
      return;
    }

    // Beta mode: Use regular supabase client since RLS is disabled

    try {
      // Check current balance first
      console.log("💰 Checking current wallet balance...");
      const { data: wallet, error: walletFetchError } = await supabase
        .from("wallets")
        .select("cash_cents")
        .eq("user_id", userId)
        .single();

      if (walletFetchError) {
        console.error("❌ Failed to fetch wallet:", walletFetchError);
        throw new Error(walletFetchError.message);
      }

      if (!wallet || wallet.cash_cents < cashCents) {
        console.error("❌ Insufficient cash balance:", {
          current: wallet?.cash_cents,
          required: cashCents,
        });
        throw new Error("Insufficient cash balance");
      }

      // Insert transaction record
      console.log("💰 Inserting cash transaction record...");
      const { error: transactionError } = await supabase
        .from("transactions")
        .insert({
          user_id: userId,
          type: "debit",
          points: 0, // No points for cash transactions
          cash_cents: cashCents,
          description: description,
        });

      if (transactionError) {
        console.error("❌ Failed to insert transaction:", transactionError);
        throw new Error(transactionError.message);
      }

      // Update wallet
      console.log("💰 Updating wallet balance...");
      const { error: walletError } = await supabase
        .from("wallets")
        .update({
          cash_cents: wallet.cash_cents - cashCents,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId);

      if (walletError) {
        console.error("❌ Failed to update wallet:", walletError);
        throw new Error(walletError.message);
      }
      console.log("✅ Cash debited successfully");
    } catch (error) {
      console.error("❌ debitCashFallback failed:", error);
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
      cashCents: item.cash_cents || undefined,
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
}

export const walletsService = new SupabaseWallets();
