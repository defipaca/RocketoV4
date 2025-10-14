export type SubscriptionStatus = 'active' | 'canceled' | 'incomplete' | 'past_due' | 'trialing';

export interface Subscription {
  id: string;
  startupId: string;
  status: SubscriptionStatus;
  planId: string;
  currentPeriodEnd?: Date;
  createdAt: Date;
}

export interface CreateCheckoutSessionInput {
  startupId: string;
  planId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutSession {
  id: string;
  url: string;
}

export interface SubscriptionSlotCount {
  totalSlots: number;
  usedSlots: number;
  remainingSlots: number;
}

export interface Subscriptions {
  getStartupSubscription(startupId: string): Promise<Subscription | null>;
  createCheckoutSession(input: CreateCheckoutSessionInput): Promise<CheckoutSession>;
  getOGLifetimeSlotCount(): Promise<SubscriptionSlotCount>;
}



