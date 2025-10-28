// Vercel Serverless Function for Stripe Checkout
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
    const {
      priceId,
      startupId,
      planId,
      successUrl,
      cancelUrl,
      campaignId,
      amount,
      title,
    } = req.body;

    console.log("🔧 Creating Stripe checkout session:", {
      priceId,
      startupId,
      planId,
      successUrl,
      cancelUrl,
      campaignId,
      amount,
      title,
      body: req.body,
    });

    // Check if this is a quest payment
    if (amount && title) {
      // Quest payment flow (campaignId may be null for new cash quests)
      console.log(
        "🔧 Creating quest payment session for quest:",
        title,
        campaignId ? `campaign: ${campaignId}` : "new quest"
      );

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: `Quest Payment: ${title}`,
                description: `Payment to activate cash quest: ${title}`,
              },
              unit_amount: amount, // Amount in cents
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          ...(campaignId && { campaignId }),
          type: "quest_payment",
        },
      });

      console.log("✅ Quest payment session created successfully:", {
        sessionId: session.id,
        url: session.url,
      });

      return res.status(200).json({
        sessionId: session.id,
        url: session.url,
      });
    }

    // Original subscription flow
    // Validate required fields
    if (!priceId || !startupId || !planId) {
      console.error("❌ Missing required fields:", {
        priceId,
        startupId,
        planId,
      });
      return res.status(400).json({
        error: "Missing required fields: priceId, startupId, planId",
      });
    }

    // Log Stripe configuration
    console.log("🔧 Stripe configuration check...");
    const stripeKey =
      process.env.STRIPE_SECRET_KEY || "sk_live_kniq2ejBIEsdQ8sx";
    console.log("🔧 Using Stripe key:", stripeKey.substring(0, 20) + "...");
    console.log("🔧 Environment variables available:", {
      STRIPE_SECRET_KEY: !!process.env.STRIPE_SECRET_KEY,
      NODE_ENV: process.env.NODE_ENV,
    });

    // Check slot availability for OG Lifetime Access
    if (planId === "og_lifetime") {
      const maxSlots = 100;

      // Query database for current active OG lifetime subscriptions
      const { count, error: countError } = await supabase
        .from("subscriptions")
        .select("*", { count: "exact", head: true })
        .eq("plan_id", "og_lifetime")
        .eq("status", "active");

      if (countError) {
        console.error("❌ Error checking subscription count:", countError);
        // Allow purchase to proceed on error (conservative approach)
      } else {
        const currentSubscriptions = count || 0;
        console.log(
          `🔧 OG Lifetime slots: ${currentSubscriptions}/${maxSlots} used`
        );

        if (currentSubscriptions >= maxSlots) {
          console.log("❌ OG Lifetime Access sold out");
          return res.status(400).json({
            error:
              "OG Lifetime Access is sold out. All 100 slots have been claimed.",
          });
        }
      }
    }

    // Price mapping for Stripe - Your actual Price IDs
    const priceMapping = {
      price_og_lifetime: "price_1S6Vyt0xi7sQx7j2t8FZAGcu", // OG Lifetime Access
    };

    const actualPriceId = priceMapping[priceId] || priceId;
    console.log("🔧 Using Stripe price ID:", actualPriceId);

    // Validate price ID exists
    if (!actualPriceId) {
      console.error("❌ Invalid price ID:", priceId);
      return res.status(400).json({
        error: "Invalid price ID provided",
      });
    }

    console.log("🔧 Creating Stripe checkout session with params:", {
      price: actualPriceId,
      mode: planId === "og_lifetime" ? "payment" : "subscription",
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price: actualPriceId,
          quantity: 1,
        },
      ],
      mode: planId === "og_lifetime" ? "payment" : "subscription",
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        startupId,
        planId,
      },
      customer_email: req.headers["customer-email"], // Pass from frontend
    });

    console.log("✅ Stripe checkout session created successfully:", {
      sessionId: session.id,
      url: session.url,
    });

    res.status(200).json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error("❌ Stripe error:", error);
    console.error("❌ Error details:", {
      message: error.message,
      type: error.type,
      code: error.code,
      stack: error.stack,
    });

    res.status(500).json({
      error: "Failed to create checkout session",
      details: error.message,
      type: error.type,
      code: error.code,
    });
  }
}
