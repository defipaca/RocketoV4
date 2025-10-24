// Vercel Serverless Function for Stripe Webhooks
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";

const stripe = new Stripe(
  process.env.STRIPE_SECRET_KEY || "sk_live_kniq2ejBIEsdQ8sx"
);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

// Supabase client with service role key for database operations
const supabase = createClient(
  process.env.VITE_SUPABASE_URL || "https://ipdeztlhknzcjjtzjpri.supabase.co",
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  console.log("🔔 Stripe webhook received:", {
    method: req.method,
    headers: Object.keys(req.headers),
    hasBody: !!req.body,
  });

  if (req.method !== "POST") {
    console.log("❌ Invalid method:", req.method);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const sig = req.headers["stripe-signature"];
  let event;

  try {
    // Verify webhook signature
    if (endpointSecret) {
      const payload = JSON.stringify(req.body);
      event = stripe.webhooks.constructEvent(payload, sig, endpointSecret);
      console.log("✅ Webhook signature verified");
    } else {
      console.warn(
        "⚠️ No webhook secret configured, skipping signature verification"
      );
      event = req.body;
    }
  } catch (err) {
    console.error("❌ Webhook signature verification failed:", err.message);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  console.log("🔔 Processing Stripe event:", {
    type: event.type,
    id: event.id,
    created: new Date(event.created * 1000).toISOString(),
  });

  try {
    // Handle different event types
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutSessionCompleted(event.data.object);
        break;

      case "invoice.payment_succeeded":
        await handleInvoicePaymentSucceeded(event.data.object);
        break;

      case "invoice.payment_failed":
        await handleInvoicePaymentFailed(event.data.object);
        break;

      case "customer.subscription.created":
        await handleSubscriptionCreated(event.data.object);
        break;

      case "customer.subscription.updated":
        await handleSubscriptionUpdated(event.data.object);
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object);
        break;

      default:
        console.log(`📝 Unhandled event type: ${event.type}`);
        break;
    }

    console.log("✅ Webhook processed successfully");
    res.status(200).json({ received: true, eventType: event.type });
  } catch (error) {
    console.error("❌ Error processing webhook:", error);
    res.status(500).json({
      error: "Webhook processing failed",
      details: error.message,
    });
  }
}

async function handleCheckoutSessionCompleted(session) {
  console.log("💳 Processing checkout.session.completed:", {
    sessionId: session.id,
    customerId: session.customer,
    subscriptionId: session.subscription,
    mode: session.mode,
    paymentStatus: session.payment_status,
    metadata: session.metadata,
  });

  const { startupId, planId, type } = session.metadata;

  // Handle quest payments
  if (type === "quest_payment") {
    return await handleQuestPaymentCompleted(session);
  }

  if (!startupId || !planId) {
    console.warn("⚠️ Missing metadata in checkout session:", session.metadata);
    return;
  }

  try {
    // For one-time payments (like og_lifetime), payment_status should be 'paid'
    // For subscriptions, we need to wait for subscription events
    const isOneTimePayment = session.mode === "payment";
    const isPaid = session.payment_status === "paid";

    console.log(
      `💰 Payment type: ${
        isOneTimePayment ? "One-time" : "Subscription"
      }, Paid: ${isPaid}`
    );

    // Only set to 'active' if payment is completed
    // For one-time payments, this is immediate
    // For recurring subscriptions, wait for subscription.created event
    const status = isOneTimePayment && isPaid ? "active" : "incomplete";

    console.log(`📝 Setting subscription status to: ${status}`);

    // Create or update subscription in database
    const subscriptionData = {
      startup_id: startupId,
      stripe_subscription_id: session.subscription,
      stripe_customer_id: session.customer,
      plan_id: planId,
      status: status,
      current_period_end: session.subscription ? null : null, // Will be updated by subscription events
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("subscriptions")
      .upsert(subscriptionData, {
        onConflict: "startup_id",
        ignoreDuplicates: false,
      })
      .select()
      .single();

    if (error) {
      console.error("❌ Database error creating subscription:", error);
      throw error;
    }

    console.log("✅ Subscription created/updated:", data);

    // Credit startup with initial points based on plan (only if active)
    if (status === "active") {
      const pointsToCredit = getPointsForPlan(planId);
      if (pointsToCredit > 0) {
        await creditStartupPoints(
          startupId,
          pointsToCredit,
          `${planId} subscription activated`
        );
      }
    }
  } catch (error) {
    console.error("❌ Error handling checkout completion:", error);
    throw error;
  }
}

async function handleSubscriptionCreated(subscription) {
  console.log("📋 Processing customer.subscription.created:", {
    subscriptionId: subscription.id,
    customerId: subscription.customer,
    status: subscription.status,
  });

  // Update subscription with Stripe subscription details
  const { error } = await supabase
    .from("subscriptions")
    .update({
      stripe_subscription_id: subscription.id,
      status: subscription.status,
      current_period_end: new Date(
        subscription.current_period_end * 1000
      ).toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("stripe_customer_id", subscription.customer);

  if (error) {
    console.error("❌ Error updating subscription:", error);
    throw error;
  }

  console.log("✅ Subscription updated with Stripe details");
}

async function handleSubscriptionUpdated(subscription) {
  console.log("🔄 Processing customer.subscription.updated:", {
    subscriptionId: subscription.id,
    status: subscription.status,
  });

  const { error } = await supabase
    .from("subscriptions")
    .update({
      status: subscription.status,
      current_period_end: new Date(
        subscription.current_period_end * 1000
      ).toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("stripe_subscription_id", subscription.id);

  if (error) {
    console.error("❌ Error updating subscription:", error);
    throw error;
  }

  console.log("✅ Subscription status updated");
}

async function handleSubscriptionDeleted(subscription) {
  console.log("❌ Processing customer.subscription.deleted:", {
    subscriptionId: subscription.id,
  });

  const { error } = await supabase
    .from("subscriptions")
    .update({
      status: "cancelled",
      updated_at: new Date().toISOString(),
    })
    .eq("stripe_subscription_id", subscription.id);

  if (error) {
    console.error("❌ Error cancelling subscription:", error);
    throw error;
  }

  console.log("✅ Subscription cancelled");
}

async function handleInvoicePaymentSucceeded(invoice) {
  console.log("💰 Processing invoice.payment_succeeded:", {
    invoiceId: invoice.id,
    subscriptionId: invoice.subscription,
    amountPaid: invoice.amount_paid,
  });

  // Update subscription status if needed
  if (invoice.subscription) {
    const { error } = await supabase
      .from("subscriptions")
      .update({
        status: "active",
        updated_at: new Date().toISOString(),
      })
      .eq("stripe_subscription_id", invoice.subscription);

    if (error) {
      console.error("❌ Error updating subscription after payment:", error);
    } else {
      console.log("✅ Subscription reactivated after payment");
    }
  }
}

async function handleInvoicePaymentFailed(invoice) {
  console.log("💸 Processing invoice.payment_failed:", {
    invoiceId: invoice.id,
    subscriptionId: invoice.subscription,
  });

  // Update subscription status to past_due or unpaid
  if (invoice.subscription) {
    const { error } = await supabase
      .from("subscriptions")
      .update({
        status: "past_due",
        updated_at: new Date().toISOString(),
      })
      .eq("stripe_subscription_id", invoice.subscription);

    if (error) {
      console.error(
        "❌ Error updating subscription after failed payment:",
        error
      );
    } else {
      console.log("✅ Subscription marked as past_due");
    }
  }
}

async function creditStartupPoints(startupId, points, description) {
  try {
    // Get startup owner user ID
    const { data: startup, error: startupError } = await supabase
      .from("startup_profiles")
      .select("owner_user_id")
      .eq("id", startupId)
      .single();

    if (startupError || !startup) {
      console.error("❌ Error finding startup:", startupError);
      return;
    }

    // Credit points using the safe function
    const { error: creditError } = await supabase.rpc("credit_points_safe", {
      p_user_id: startup.owner_user_id,
      p_points: points,
      p_description: description,
      p_metadata: { subscription_credit: true, startup_id: startupId },
    });

    if (creditError) {
      console.error("❌ Error crediting points:", creditError);
    } else {
      console.log(`✅ Credited ${points} points to startup ${startupId}`);
    }
  } catch (error) {
    console.error("❌ Error in creditStartupPoints:", error);
  }
}

async function handleQuestPaymentCompleted(session) {
  console.log("🎯 Processing quest payment completion:", {
    sessionId: session.id,
    customerId: session.customer,
    paymentStatus: session.payment_status,
    metadata: session.metadata,
  });

  const {
    startupId,
    questTitle,
    rewardAmount,
    maxParticipants,
    totalAmountDollars,
    questData,
  } = session.metadata;

  if (!startupId || !questTitle) {
    console.error("❌ Missing quest payment metadata:", session.metadata);
    return;
  }

  try {
    // Parse quest data from metadata
    const parsedQuestData = JSON.parse(questData);

    console.log("🎯 Creating quest after payment:", {
      questTitle,
      rewardAmount: parseInt(rewardAmount),
      maxParticipants: parseInt(maxParticipants),
      totalAmount: parseFloat(totalAmountDollars),
    });

    // Create the campaign
    const campaignData = {
      startup_id: startupId,
      title: questTitle,
      summary:
        parsedQuestData.description ||
        `Complete this quest to earn ${rewardAmount} points!`,
      details_md: `${
        parsedQuestData.description ||
        `Complete this quest to earn ${rewardAmount} points!`
      }\n\n**Reward:** ${rewardAmount} points per person\n**Distribution:** First Come First Serve\n**Max Participants:** ${maxParticipants}`,
      budget_points: parseInt(rewardAmount),
      status: "published", // Auto-publish after payment
      custom_reward_title: parsedQuestData.customRewardTitle || null,
      custom_reward_description:
        parsedQuestData.customRewardDescription || null,
      collect_emails: parsedQuestData.collectEmail || false,
      email_collection_purpose: parsedQuestData.collectEmail
        ? "Deliver custom reward to participants"
        : null,
    };

    const { data: campaign, error: campaignError } = await supabase
      .from("campaigns")
      .insert(campaignData)
      .select()
      .single();

    if (campaignError) {
      console.error("❌ Error creating campaign:", campaignError);
      throw campaignError;
    }

    console.log("✅ Campaign created:", campaign.id);

    // Create the quest task
    const taskData = {
      campaign_id: campaign.id,
      title: questTitle,
      type: "custom",
      instructions_md:
        parsedQuestData.description ||
        `Complete this quest to earn ${rewardAmount} points!`,
      reward_points: parseInt(rewardAmount),
      max_completions: parseInt(maxParticipants),
      requires_proof: parsedQuestData.verification !== "simple",
      proof_type:
        parsedQuestData.verification === "simple"
          ? "text"
          : parsedQuestData.verification,
      order_index: 0,
    };

    const { data: task, error: taskError } = await supabase
      .from("tasks")
      .insert(taskData)
      .select()
      .single();

    if (taskError) {
      console.error("❌ Error creating task:", taskError);
      throw taskError;
    }

    console.log("✅ Task created:", task.id);

    // Update campaign status to published
    const { error: publishError } = await supabase
      .from("campaigns")
      .update({
        status: "published",
        published_at: new Date().toISOString(),
      })
      .eq("id", campaign.id);

    if (publishError) {
      console.error("❌ Error publishing campaign:", publishError);
    } else {
      console.log("✅ Campaign published successfully");
    }

    // Store payment record for tracking
    const paymentData = {
      stripe_session_id: session.id,
      stripe_customer_id: session.customer,
      startup_id: startupId,
      campaign_id: campaign.id,
      quest_title: questTitle,
      reward_amount: parseInt(rewardAmount),
      max_participants: parseInt(maxParticipants),
      total_amount_dollars: parseFloat(totalAmountDollars),
      payment_status: "completed",
      created_at: new Date().toISOString(),
    };

    const { error: paymentError } = await supabase
      .from("quest_payments")
      .insert(paymentData);

    if (paymentError) {
      console.error("❌ Error storing payment record:", paymentError);
    } else {
      console.log("✅ Payment record stored");
    }

    console.log("🎉 Quest payment and creation completed successfully!");
  } catch (error) {
    console.error("❌ Error handling quest payment completion:", error);
    throw error;
  }
}

function getPointsForPlan(planId) {
  const pointsMapping = {
    og_lifetime: 10000, // OG Lifetime gets 10,000 points
    starter: 1000, // Starter plan gets 1,000 points
    pro: 5000, // Pro plan gets 5,000 points
  };

  return pointsMapping[planId] || 0;
}

// Export config for Vercel
export const config = {
  api: {
    bodyParser: {
      sizeLimit: "1mb",
    },
  },
};
