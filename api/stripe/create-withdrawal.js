// Vercel Serverless Function for User Withdrawal
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";

const stripe = new Stripe(
  process.env.STRIPE_SECRET_KEY || "sk_live_kniq2ejBIEsdQ8sx"
);

// Supabase client with service role key for database operations
const supabase = createClient(
  process.env.VITE_SUPABASE_URL || "https://ipdeztlhknzcjjtzjpri.supabase.co",
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { userId, amountCents, description } = req.body;

    console.log("💰 Creating withdrawal for user:", {
      userId,
      amountCents,
      description,
    });

    // Validate required fields
    if (!userId || !amountCents || amountCents < 100) {
      return res.status(400).json({
        error:
          "Missing required fields: userId, amountCents (minimum 100 cents = $1)",
      });
    }

    // Get user's wallet to check balance, create if doesn't exist
    let { data: wallet, error: walletError } = await supabase
      .from("wallets")
      .select("points, cash_cents")
      .eq("user_id", userId)
      .single();

    if (walletError || !wallet) {
      console.log("💰 No wallet found, creating new wallet for user:", userId);

      // Create wallet if it doesn't exist
      const { data: newWallet, error: createError } = await supabase
        .from("wallets")
        .insert({
          user_id: userId,
          points: 0,
          lifetime_points: 0,
          cash_cents: 0,
        })
        .select("points, cash_cents")
        .single();

      if (createError) {
        console.error("❌ Error creating wallet:", createError);
        return res.status(500).json({ error: "Failed to create wallet" });
      }

      wallet = newWallet;
      console.log("✅ Created new wallet for user:", userId);
    }

    // Calculate withdrawal amount (6% platform fee)
    const platformFeePercent = 6;
    const platformFeeCents = Math.round(
      (amountCents * platformFeePercent) / 100
    );
    const netAmountCents = amountCents - platformFeeCents;

    console.log("💰 Withdrawal calculation:", {
      requestedAmount: amountCents,
      platformFee: platformFeeCents,
      netAmount: netAmountCents,
      platformFeePercent,
    });

    // Check if user has enough points (1 point = 1 USD = 100 cents)
    const requiredPoints = Math.ceil(amountCents / 100); // Convert cents to points
    if (wallet.points < requiredPoints) {
      return res.status(400).json({
        error: `Insufficient points. You have ${wallet.points} points but need ${requiredPoints} points for this withdrawal.`,
      });
    }

    // Create Stripe transfer to user's connected account
    // For now, we'll create a transfer to a default account
    // In production, you'd get the user's connected account ID
    const transfer = await stripe.transfers.create({
      amount: netAmountCents,
      currency: "usd",
      destination: process.env.STRIPE_CONNECT_ACCOUNT_ID || "acct_default", // User's connected account
      description: `Withdrawal: ${description || "Points to cash"}`,
      metadata: {
        userId,
        originalAmount: amountCents.toString(),
        platformFee: platformFeeCents.toString(),
        netAmount: netAmountCents.toString(),
      },
    });

    console.log("✅ Stripe transfer created:", transfer.id);

    // Record the withdrawal as a transaction
    const withdrawalData = {
      user_id: userId,
      type: "debit",
      points: requiredPoints, // Positive amount for debit
      description: description || "Points to cash withdrawal",
      metadata: {
        stripe_transfer_id: transfer.id,
        amount_cents: amountCents,
        platform_fee_cents: platformFeeCents,
        net_amount_cents: netAmountCents,
        status: "completed",
        transaction_type: "withdrawal", // Custom type in metadata
      },
      created_at: new Date().toISOString(),
    };

    const { data: withdrawal, error: withdrawalError } = await supabase
      .from("transactions")
      .insert(withdrawalData)
      .select()
      .single();

    if (withdrawalError) {
      console.error("❌ Error recording withdrawal:", withdrawalError);
      // Try to reverse the Stripe transfer
      try {
        await stripe.transfers.createReversal(transfer.id);
      } catch (reverseError) {
        console.error("❌ Failed to reverse transfer:", reverseError);
      }
      return res.status(500).json({ error: "Failed to record withdrawal" });
    }

    // Debit user's points
    const { error: debitError } = await supabase
      .from("wallets")
      .update({
        points: wallet.points - requiredPoints,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId);

    if (debitError) {
      console.error("❌ Error debiting points:", debitError);
      // Try to reverse the Stripe transfer
      try {
        await stripe.transfers.createReversal(transfer.id);
      } catch (reverseError) {
        console.error("❌ Failed to reverse transfer:", reverseError);
      }
      return res.status(500).json({ error: "Failed to debit points" });
    }

    // Transaction already recorded above as withdrawal

    console.log("✅ Withdrawal completed successfully:", {
      withdrawalId: withdrawal.id,
      transferId: transfer.id,
      amount: amountCents,
      netAmount: netAmountCents,
      platformFee: platformFeeCents,
    });

    res.status(200).json({
      withdrawalId: withdrawal.id,
      transferId: transfer.id,
      amountCents,
      netAmountCents,
      platformFeeCents,
      platformFeePercent,
      status: "completed",
    });
  } catch (error) {
    console.error("❌ Withdrawal error:", error);
    console.error("❌ Error details:", {
      message: error.message,
      type: error.type,
      code: error.code,
      stack: error.stack,
    });

    res.status(500).json({
      error: "Failed to process withdrawal",
      details: error.message,
      type: error.type,
      code: error.code,
    });
  }
}
