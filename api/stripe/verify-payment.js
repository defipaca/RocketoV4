// Vercel Serverless Function for Quest Payment Verification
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
    const { sessionId } = req.body;

    console.log("🔧 Verifying quest payment:", { sessionId });

    // Validate required fields
    if (!sessionId) {
      console.error("❌ Missing required field: sessionId");
      return res.status(400).json({
        error: "Missing required field: sessionId",
      });
    }

    // Retrieve the checkout session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    console.log("🔧 Stripe session details:", {
      id: session.id,
      payment_status: session.payment_status,
      metadata: session.metadata,
    });

    // Check if payment was successful
    if (session.payment_status !== "paid") {
      console.error("❌ Payment not completed:", session.payment_status);
      return res.status(400).json({
        error: "Payment not completed",
        payment_status: session.payment_status,
      });
    }

    // Verify this is a quest payment
    if (session.metadata?.type !== "quest_payment") {
      console.error("❌ Not a quest payment:", session.metadata?.type);
      return res.status(400).json({
        error: "Not a quest payment",
      });
    }

    console.log("✅ Quest payment verified successfully:", {
      sessionId,
      amount: session.amount_total,
    });

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      amount_paid: session.amount_total,
      currency: session.currency,
    });
  } catch (error) {
    console.error("❌ Payment verification error:", error);
    console.error("❌ Error details:", {
      message: error.message,
      type: error.type,
      code: error.code,
      stack: error.stack,
    });

    res.status(500).json({
      error: "Failed to verify payment",
      details: error.message,
      type: error.type,
      code: error.code,
    });
  }
}
