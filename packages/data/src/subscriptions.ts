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
    const user = await authService.requireRole(["startup_verified", "startup_unverified"]);
    const supa = createAuthenticatedSupabaseClient(user.id);

    // This is a placeholder serverless call stub; in production, call your API route
    // that creates a Stripe Checkout session and returns the URL.
    // For MVP, we'll insert a pending subscription row and return a dummy URL.
    const { data, error } = await supa
      .from("subscriptions")
      .insert({
        startup_id: input.startupId,
        status: "incomplete",
        plan_id: input.planId,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      url: input.successUrl || "/pricing",
    };
  }
}

export const subscriptionsService = new SupabaseSubscriptions();



