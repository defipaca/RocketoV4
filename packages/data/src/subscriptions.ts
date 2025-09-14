import type { CheckoutSession, CreateCheckoutSessionInput, Subscription, Subscriptions } from "@rocketo/domain";
import { authService } from "@rocketo/services";
import { createAuthenticatedSupabaseClient, createServiceRoleClient, supabase } from "./client";

export class SupabaseSubscriptions implements Subscriptions {
  async getStartupSubscription(startupId: string): Promise<Subscription | null> {
    const { data, error } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("startup_id", startupId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;

    return {
      id: data.id,
      startupId: data.startup_id,
      status: data.status,
      planId: data.plan_id,
      currentPeriodEnd: data.current_period_end ? new Date(data.current_period_end) : undefined,
      createdAt: new Date(data.created_at),
    };
  }

  async createCheckoutSession(input: CreateCheckoutSessionInput): Promise<CheckoutSession> {
    // Get the current session
    const session = await authService.getSession();
    if (!session?.user) {
      throw new Error("User must be authenticated to create a subscription");
    }
    
    console.log("🔧 Creating checkout session for authenticated user:", session.user);
    // Use service role client to bypass RLS for subscription creation
    const supa = createServiceRoleClient();

    try {
      // Call Stripe API to create checkout session
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.user.id}`,
        },
        body: JSON.stringify({
          priceId: input.priceId,
          startupId: input.startupId,
          planId: input.planId,
          successUrl: input.successUrl,
          cancelUrl: input.cancelUrl,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('❌ Stripe API error response:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData
        });
        throw new Error(`Stripe API error (${response.status}): ${errorData.error || response.statusText}`);
      }

      const { url } = await response.json();

      // Insert pending subscription record
      console.log("🔧 Inserting subscription record:", {
        startup_id: input.startupId,
        status: "incomplete",
        plan_id: input.planId,
        user_id: session.user.id
      });
      
      const { data, error } = await supa
        .from("subscriptions")
        .insert({
          startup_id: input.startupId,
          status: "incomplete",
          plan_id: input.planId,
        })
        .select()
        .single();

      if (error) {
        console.error("❌ Subscription insert error:", error);
        throw new Error(`Failed to create subscription: ${error.message}`);
      }

      return {
        id: data.id,
        url: url,
      };
    } catch (error) {
      console.error("❌ Stripe checkout session creation failed:", error);
      throw new Error(`Failed to create checkout session: ${error.message}`);
    }
  }
}

export const subscriptionsService = new SupabaseSubscriptions();



