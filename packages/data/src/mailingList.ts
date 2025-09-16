import { supabase } from "./client";

export interface MailingListEntry {
  id: string;
  email: string;
  source: string;
  campaignId?: string;
  userId?: string;
  subscribedAt: Date;
  isActive: boolean;
  metadata: Record<string, any>;
}

export interface CreateMailingListEntryInput {
  email: string;
  source?: string;
  campaignId?: string;
  userId?: string;
  metadata?: Record<string, any>;
}

export interface MailingListStats {
  totalSubscribers: number;
  activeSubscribers: number;
  subscribersBySource: Record<string, number>;
  recentSubscribers: number; // Last 7 days
  campaignSubscribers: number;
}

export class SupabaseMailingListService {
  async subscribe(input: CreateMailingListEntryInput): Promise<MailingListEntry> {
    const { data, error } = await supabase
      .from("mailing_list")
      .insert({
        email: input.email,
        source: input.source || 'website',
        campaign_id: input.campaignId,
        user_id: input.userId,
        metadata: input.metadata || {},
        is_active: true
      })
      .select()
      .single();

    if (error) {
      // If email already exists, update the existing entry
      if (error.code === '23505') {
        const { data: existing, error: updateError } = await supabase
          .from("mailing_list")
          .update({
            is_active: true,
            source: input.source || 'website',
            campaign_id: input.campaignId,
            user_id: input.userId,
            metadata: input.metadata || {}
          })
          .eq("email", input.email)
          .select()
          .single();

        if (updateError) throw new Error(updateError.message);
        return this.mapToMailingListEntry(existing);
      }
      throw new Error(error.message);
    }

    return this.mapToMailingListEntry(data);
  }

  async unsubscribe(email: string): Promise<void> {
    const { error } = await supabase
      .from("mailing_list")
      .update({ is_active: false })
      .eq("email", email);

    if (error) throw new Error(error.message);
  }

  async getAllSubscribers(): Promise<MailingListEntry[]> {
    const { data, error } = await supabase
      .from("mailing_list")
      .select("*")
      .eq("is_active", true)
      .order("subscribed_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data.map(this.mapToMailingListEntry);
  }

  async getSubscribersBySource(source: string): Promise<MailingListEntry[]> {
    const { data, error } = await supabase
      .from("mailing_list")
      .select("*")
      .eq("source", source)
      .eq("is_active", true)
      .order("subscribed_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data.map(this.mapToMailingListEntry);
  }

  async getSubscribersByCampaign(campaignId: string): Promise<MailingListEntry[]> {
    const { data, error } = await supabase
      .from("mailing_list")
      .select("*")
      .eq("campaign_id", campaignId)
      .eq("is_active", true)
      .order("subscribed_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data.map(this.mapToMailingListEntry);
  }

  async getMailingListStats(): Promise<MailingListStats> {
    // Get total subscribers
    const { count: totalSubscribers } = await supabase
      .from("mailing_list")
      .select("*", { count: 'exact', head: true })
      .eq("is_active", true);

    // Get subscribers by source
    const { data: sourceData } = await supabase
      .from("mailing_list")
      .select("source")
      .eq("is_active", true);

    const subscribersBySource = sourceData?.reduce((acc, entry) => {
      acc[entry.source] = (acc[entry.source] || 0) + 1;
      return acc;
    }, {} as Record<string, number>) || {};

    // Get recent subscribers (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const { count: recentSubscribers } = await supabase
      .from("mailing_list")
      .select("*", { count: 'exact', head: true })
      .eq("is_active", true)
      .gte("subscribed_at", sevenDaysAgo.toISOString());

    // Get campaign subscribers
    const { count: campaignSubscribers } = await supabase
      .from("mailing_list")
      .select("*", { count: 'exact', head: true })
      .eq("is_active", true)
      .not("campaign_id", "is", null);

    return {
      totalSubscribers: totalSubscribers || 0,
      activeSubscribers: totalSubscribers || 0,
      subscribersBySource,
      recentSubscribers: recentSubscribers || 0,
      campaignSubscribers: campaignSubscribers || 0
    };
  }

  async exportSubscribers(): Promise<string> {
    const subscribers = await this.getAllSubscribers();
    
    const csvContent = [
      "Email,Source,Campaign ID,User ID,Subscribed At,Active",
      ...subscribers.map(sub => [
        sub.email,
        sub.source,
        sub.campaignId || '',
        sub.userId || '',
        sub.subscribedAt.toISOString(),
        sub.isActive.toString()
      ].join(','))
    ].join('\n');

    return csvContent;
  }

  private mapToMailingListEntry(data: any): MailingListEntry {
    return {
      id: data.id,
      email: data.email,
      source: data.source,
      campaignId: data.campaign_id,
      userId: data.user_id,
      subscribedAt: new Date(data.subscribed_at),
      isActive: data.is_active,
      metadata: data.metadata || {}
    };
  }
}

export const mailingListService = new SupabaseMailingListService();
