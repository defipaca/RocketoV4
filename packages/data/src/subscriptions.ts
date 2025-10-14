import type { CheckoutSession, CreateCheckoutSessionInput, Subscription, SubscriptionSlotCount, Subscriptions } from "@rocketo/domain";
import { authService } from "@rocketo/services";
import { createAuthenticatedSupabaseClient, createServiceRoleClient, supabase } from "./client";

const OG_LIFETIME_MAX_SLOTS = 100;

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

  async getOGLifetimeSlotCount(): Promise<SubscriptionSlotCount> {
    try {
      // Count active OG lifetime subscriptions
      const { count, error } = await supabase
        .from("subscriptions")
        .select("*", { count: 'exact', head: true })
        .eq("plan_id", "og_lifetime")
        .eq("status", "active");

      if (error) {
        console.error("Error counting OG lifetime subscriptions:", error);
        // Return conservative estimate on error
        return {
          totalSlots: OG_LIFETIME_MAX_SLOTS,
          usedSlots: 0,
          remainingSlots: OG_LIFETIME_MAX_SLOTS,
        };
      }

      const usedSlots = count || 0;
      const remainingSlots = Math.max(0, OG_LIFETIME_MAX_SLOTS - usedSlots);

      return {
        totalSlots: OG_LIFETIME_MAX_SLOTS,
        usedSlots,
        remainingSlots,
      };
    } catch (error) {
      console.error("Failed to get OG lifetime slot count:", error);
      return {
        totalSlots: OG_LIFETIME_MAX_SLOTS,
        usedSlots: 0,
        remainingSlots: OG_LIFETIME_MAX_SLOTS,
      };
    }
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
    console.log("🔧 Service role client created:", !!supa);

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

      // For now, skip subscription record creation to focus on Stripe checkout
      // TODO: Create subscription record after successful payment
      console.log("🔧 Skipping subscription record creation for now, focusing on Stripe checkout");
      
      return {
        id: `temp-${Date.now()}`, // Temporary ID
        url: url,
      };
    } catch (error) {
      console.error("❌ Stripe checkout session creation failed:", error);
      throw new Error(`Failed to create checkout session: ${error.message}`);
    }
  }
}

export const subscriptionsService = new SupabaseSubscriptions();



