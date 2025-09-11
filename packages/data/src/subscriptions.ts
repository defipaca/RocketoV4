import type { CheckoutSession, CreateCheckoutSessionInput, Subscription, Subscriptions } from "@rocketo/domain";
import { authService } from "@rocketo/services";
import { createAuthenticatedSupabaseClient, supabase } from "./client";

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
    // Beta mode: Allow checkout session creation without authentication
    const session = await authService.getSession();
    const user = session?.user || { id: "temp-user", role: "startup_unverified" };
    console.log("🔧 Beta mode: Allowing checkout session creation for user:", user);
    const supa = createAuthenticatedSupabaseClient(user.id);

    try {
      // Call Stripe API to create checkout session
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.id}`,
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
        throw new Error('Failed to create checkout session');
      }

      const { sessionId, url } = await response.json();

      // Insert pending subscription record
      const { data, error } = await supa
        .from("subscriptions")
        .insert({
          startup_id: input.startupId,
          status: "incomplete",
          plan_id: input.planId,
          stripe_session_id: sessionId,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);

      return {
        id: data.id,
        url: url,
      };
    } catch (error) {
      // Fallback for development/demo
      console.warn('Stripe integration not available, using fallback:', error);
      
      const { data, error: dbError } = await supa
        .from("subscriptions")
        .insert({
          startup_id: input.startupId,
          status: "incomplete",
          plan_id: input.planId,
        })
        .select()
        .single();

      if (dbError) throw new Error(dbError.message);

      return {
        id: data.id,
        url: input.successUrl || "/pricing",
      };
    }
  }
}

export const subscriptionsService = new SupabaseSubscriptions();



