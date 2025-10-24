// Vercel Serverless Function for Quest Payment Checkout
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
    const { questData, startupId, successUrl, cancelUrl } = req.body;

    console.log("🎯 Creating quest payment session for:", {
      questTitle: questData.title,
      rewardAmount: questData.rewardAmount,
      maxParticipants: questData.maxParticipants,
      startupId,
    });

    // Validate required fields
    if (
      !questData ||
      !startupId ||
      !questData.rewardAmount ||
      !questData.maxParticipants
    ) {
      return res.status(400).json({
        error:
          "Missing required fields: questData, startupId, rewardAmount, maxParticipants",
      });
    }

    // Calculate total amount in dollars (1 point = 1 dollar)
    const baseAmountCents =
      questData.rewardAmount * questData.maxParticipants * 100; // Convert to cents
    const baseAmountDollars =
      questData.rewardAmount * questData.maxParticipants;

    // Add 4% platform fee for quest creation
    const platformFeePercent = 4;
    const platformFeeCents = Math.round(
      (baseAmountCents * platformFeePercent) / 100
    );
    const totalAmountCents = baseAmountCents + platformFeeCents;
    const totalAmountDollars = totalAmountCents / 100;

    console.log("💰 Quest payment calculation:", {
      pointsPerPerson: questData.rewardAmount,
      maxParticipants: questData.maxParticipants,
      baseAmountDollars,
      platformFeePercent,
      platformFeeCents,
      totalAmountDollars,
      totalAmountCents,
    });

    // Create Stripe checkout session for quest payment
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Quest: ${questData.title}`,
              description: `Payment for quest with ${questData.maxParticipants} participants at ${questData.rewardAmount} points each (includes ${platformFeePercent}% platform fee)`,
            },
            unit_amount: totalAmountCents,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        type: "quest_payment",
        startupId,
        questTitle: questData.title,
        rewardAmount: questData.rewardAmount.toString(),
        maxParticipants: questData.maxParticipants.toString(),
        totalAmountDollars: totalAmountDollars.toString(),
        baseAmountDollars: baseAmountDollars.toString(),
        platformFeePercent: platformFeePercent.toString(),
        platformFeeCents: platformFeeCents.toString(),
        questData: JSON.stringify(questData),
      },
      customer_email: req.headers["customer-email"],
    });

    console.log("✅ Quest payment session created successfully:", {
      sessionId: session.id,
      url: session.url,
      totalAmount: totalAmountDollars,
    });

    res.status(200).json({
      sessionId: session.id,
      url: session.url,
      totalAmount: totalAmountDollars,
      totalAmountCents,
    });
  } catch (error) {
    console.error("❌ Quest payment error:", error);
    console.error("❌ Error details:", {
      message: error.message,
      type: error.type,
      code: error.code,
      stack: error.stack,
    });

    res.status(500).json({
      error: "Failed to create quest payment session",
      details: error.message,
      type: error.type,
      code: error.code,
    });
  }
}
