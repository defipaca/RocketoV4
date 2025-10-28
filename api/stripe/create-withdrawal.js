const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { amount, userId, description } = req.body;
    console.log("💸 Creating withdrawal request:", {
      amount,
      userId,
      description,
    });

    if (!amount || !userId || !description) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (amount <= 0) {
      return res
        .status(400)
        .json({ error: "Withdrawal amount must be positive" });
    }

    // Check minimum withdrawal requirement ($50)
    if (amount < 5000) {
      return res
        .status(400)
        .json({ error: "Minimum withdrawal amount is $50.00" });
    }

    // Check user's cash balance
    const { data: wallet, error: walletError } = await supabase
      .from("wallets")
      .select("cash_cents")
      .eq("user_id", userId)
      .single();

    if (walletError) {
      console.error("❌ Failed to fetch wallet:", walletError);
      return res.status(400).json({ error: "Failed to fetch wallet balance" });
    }

    if (!wallet || wallet.cash_cents < amount) {
      return res.status(400).json({ error: "Insufficient cash balance" });
    }

    // Calculate platform fee (8%)
    const platformFee = Math.round(amount * 0.08);
    const withdrawalAmount = amount - platformFee;

    // Create withdrawal record (store in transactions table for now)
    const withdrawalId = `withdrawal_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    // Store withdrawal info in transaction metadata
    const withdrawalData = {
      withdrawal_id: withdrawalId,
      amount_cents: amount,
      platform_fee_cents: platformFee,
      net_amount_cents: withdrawalAmount,
      status: "pending",
      description: description,
    };

    // Debit cash from user's wallet
    const { error: debitError } = await supabase
      .from("wallets")
      .update({
        cash_cents: wallet.cash_cents - amount,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId);

    if (debitError) {
      console.error("❌ Failed to debit cash:", debitError);
      return res.status(500).json({ error: "Failed to process withdrawal" });
    }

    // Create transaction record
    const { error: transactionError } = await supabase
      .from("transactions")
      .insert({
        user_id: userId,
        type: "debit",
        points: 0,
        cash_cents: amount,
        description: `Cash withdrawal: ${description}`,
        metadata: withdrawalData,
      });

    if (transactionError) {
      console.error(
        "❌ Failed to create transaction record:",
        transactionError
      );
      // Continue anyway as the withdrawal was processed
    }

    console.log("✅ Withdrawal processed successfully:", {
      withdrawalId: withdrawalId,
      amount: amount,
      platformFee: platformFee,
      netAmount: withdrawalAmount,
    });

    res.status(200).json({
      success: true,
      withdrawalId: withdrawalId,
      amount: amount,
      platformFee: platformFee,
      netAmount: withdrawalAmount,
      message:
        "Withdrawal processed successfully. Funds will be transferred within 1-3 business days.",
    });
  } catch (error) {
    console.error("❌ Error processing withdrawal:", error);
    res.status(500).json({ error: error.message });
  }
}
