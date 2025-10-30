import type { MetricsService, SiteStats } from "@rocketo/domain";
import { supabase } from "./client";

export interface QuestCompletionStats {
  totalQuests: number;
  completedQuests: number;
  pendingQuests: number;
  totalParticipants: number;
  completionRate: number;
}

export interface PointsTransferStats {
  totalPointsAwarded: number;
  totalPointsSpent: number;
  totalTransactions: number;
  avgPointsPerTransaction: number;
  topEarners: Array<{ userId: string; totalEarned: number }>;
}

export interface CampaignPerformanceStats {
  totalCampaigns: number;
  activeCampaigns: number;
  completedCampaigns: number;
  totalBudgetAllocated: number;
  totalBudgetSpent: number;
  avgCampaignBudget: number;
  topPerformingCampaigns: Array<{
    campaignId: string;
    title: string;
    completions: number;
    completionRate: number;
  }>;
}

// Global cache for consistent stats across pages
let siteStatsCache: SiteStats | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 30 * 1000; // 30 seconds

export class SupabaseMetricsService implements MetricsService {
  async getSiteStats(): Promise<SiteStats> {
    try {
      console.log("📊 Fetching real-time site stats...");
      
      // Check if we have recent cached data to avoid excessive database calls
      if (siteStatsCache && (Date.now() - cacheTimestamp) < CACHE_DURATION) {
        console.log("📊 Using cached site stats (age:", Math.round((Date.now() - cacheTimestamp) / 1000), "seconds)");
        return siteStatsCache;
      }
      
      // Get real-time data from actual tables with better error handling
      const [membersResult, campaignsResult, startupsResult, rewardsResult] = await Promise.allSettled([
        supabase.from("user_profiles").select("user_id", { count: 'exact' }), // Count ALL users, not just community role
        supabase.from("campaigns").select("id", { count: 'exact' }).eq("status", "published"),
        supabase.from("startup_profiles").select("id", { count: 'exact' }).eq("status", "verified"),
        supabase.from("transactions").select("points").eq("type", "credit")
      ]);

      // Extract results with fallback values
      const totalMembers = membersResult.status === 'fulfilled' ? (membersResult.value.count || 0) : 0;
      const activeCampaigns = campaignsResult.status === 'fulfilled' ? (campaignsResult.value.count || 0) : 0;
      const verifiedStartups = startupsResult.status === 'fulfilled' ? (startupsResult.value.count || 0) : 0;
      const totalRewardsPaid = rewardsResult.status === 'fulfilled' 
        ? (rewardsResult.value.data?.reduce((sum, transaction) => sum + (transaction.points || 0), 0) || 0)
        : 0;

      const stats = {
        totalMembers: 1000 + totalMembers, // Base 1000 + real users from database
        activeCampaigns,
        verifiedStartups,
        totalRewardsPaid,
      };

      console.log("✅ Real-time site stats:", stats);
      console.log("📊 Raw member count from DB:", totalMembers);
      console.log("📊 Total members (with base):", stats.totalMembers);
      
      // Update cache with real data
      siteStatsCache = stats;
      cacheTimestamp = Date.now();
      
      return stats;
    } catch (error) {
      console.error("❌ Failed to get real-time site stats:", error);
      console.error("❌ Error details:", error instanceof Error ? error.message : error);
      
      // Return cached data if available, otherwise fallback stats
      if (siteStatsCache) {
        console.log("⚠️ Using cached stats due to error:", siteStatsCache);
        return siteStatsCache;
      }
      
      const fallbackStats = {
        totalMembers: 1000, // Base 1000 even if database is unavailable
        activeCampaigns: 0,
        verifiedStartups: 0,
        totalRewardsPaid: 0,
      };
      
      console.log("⚠️ Using fallback stats:", fallbackStats);
      return fallbackStats;
    }
  }

  async rebuildSiteStatsCache(): Promise<void> {
    try {
      console.log("🔄 Rebuilding site stats cache...");
      const { error } = await supabase.rpc("rebuild_site_stats_cache");
      if (
        error?.message?.includes("Could not find the function") ||
        error?.code === "PGRST202"
      ) {
        console.warn("⚠️ Database function not found, skipping cache rebuild");
        return;
      }

      if (error) {
        throw error;
      }
      console.log("✅ Site stats cache rebuilt successfully");
      
      // Clear in-memory cache to force refresh
      this.clearCache();
    } catch (error) {
      console.warn("⚠️ Failed to rebuild site stats cache, using fallback data:", error);
      // Don't throw error, just log warning and continue with fallback data
    }
  }

  // Method to clear the in-memory cache
  clearCache(): void {
    console.log("🗑️ Clearing site stats cache");
    siteStatsCache = null;
    cacheTimestamp = 0;
  }

  async getQuestCompletionStats(): Promise<QuestCompletionStats> {
    try {
      console.log("📊 Fetching quest completion stats...");
      const { data, error } = await supabase.rpc("get_quest_completion_stats");
      
      if (error) {
        console.warn("⚠️ Failed to get quest completion stats:", error);
        throw error;
      }

      if (data && data.length > 0) {
        const stats = data[0];
        console.log("✅ Quest completion stats:", stats);
        return {
          totalQuests: stats.total_quests || 0,
          completedQuests: stats.completed_quests || 0,
          pendingQuests: stats.pending_quests || 0,
          totalParticipants: stats.total_participants || 0,
          completionRate: parseFloat(stats.completion_rate) || 0,
        };
      }

      throw new Error("No quest completion stats returned");
    } catch (error) {
      console.warn("⚠️ Failed to get quest completion stats, using fallback:", error);
      return {
        totalQuests: 0,
        completedQuests: 0,
        pendingQuests: 0,
        totalParticipants: 0,
        completionRate: 0,
      };
    }
  }

  async getPointsTransferStats(): Promise<PointsTransferStats> {
    try {
      console.log("📊 Fetching points transfer stats...");
      const { data, error } = await supabase.rpc("get_points_transfer_stats");
      
      if (error) {
        console.warn("⚠️ Failed to get points transfer stats:", error);
        throw error;
      }

      if (data && data.length > 0) {
        const stats = data[0];
        console.log("✅ Points transfer stats:", stats);
        return {
          totalPointsAwarded: stats.total_points_awarded || 0,
          totalPointsSpent: stats.total_points_spent || 0,
          totalTransactions: stats.total_transactions || 0,
          avgPointsPerTransaction: parseFloat(stats.avg_points_per_transaction) || 0,
          topEarners: stats.top_earners || [],
        };
      }

      throw new Error("No points transfer stats returned");
    } catch (error) {
      console.warn("⚠️ Failed to get points transfer stats, using fallback:", error);
      return {
        totalPointsAwarded: 0,
        totalPointsSpent: 0,
        totalTransactions: 0,
        avgPointsPerTransaction: 0,
        topEarners: [],
      };
    }
  }

  async getCampaignPerformanceStats(): Promise<CampaignPerformanceStats> {
    try {
      console.log("📊 Fetching campaign performance stats...");
      const { data, error } = await supabase.rpc("get_campaign_performance_stats");
      
      if (error) {
        console.warn("⚠️ Failed to get campaign performance stats:", error);
        throw error;
      }

      if (data && data.length > 0) {
        const stats = data[0];
        console.log("✅ Campaign performance stats:", stats);
        return {
          totalCampaigns: stats.total_campaigns || 0,
          activeCampaigns: stats.active_campaigns || 0,
          completedCampaigns: stats.completed_campaigns || 0,
          totalBudgetAllocated: stats.total_budget_allocated || 0,
          totalBudgetSpent: stats.total_budget_spent || 0,
          avgCampaignBudget: parseFloat(stats.avg_campaign_budget) || 0,
          topPerformingCampaigns: stats.top_performing_campaigns || [],
        };
      }

      throw new Error("No campaign performance stats returned");
    } catch (error) {
      console.warn("⚠️ Failed to get campaign performance stats, using fallback:", error);
      return {
        totalCampaigns: 0,
        activeCampaigns: 0,
        completedCampaigns: 0,
        totalBudgetAllocated: 0,
        totalBudgetSpent: 0,
        avgCampaignBudget: 0,
        topPerformingCampaigns: [],
      };
    }
  }

  async getLeaderboardTopUsers(limit: number = 50): Promise<Array<{ userId: string; displayName: string; username: string; totalPoints: number }>> {
    try {
      // Step 1: Fetch recent credit transactions; filter client-side to quest/referrals
      const { data: txs, error: txError } = await supabase
        .from("transactions")
        .select("user_id, points, description")
        .eq("type", "credit")
        .order("created_at", { ascending: false })
        .limit(5000);

      if (txError) {
        console.warn("⚠️ Failed to fetch transactions for leaderboard:", txError);
        return [];
      }

      if (!txs || txs.length === 0) {
        return [];
      }

      const isEligibleCredit = (desc: any) => {
        if (typeof desc !== 'string') return false;
        const d = desc.toLowerCase();
        return d.includes('task completion') || d.includes('referral bonus') || d.includes('welcome bonus');
      };

      const totals: Record<string, number> = {};
      for (const t of txs) {
        if (typeof t.user_id !== 'string' || !t.user_id.startsWith('user_')) continue;
        if (!isEligibleCredit(t.description)) continue;
        const pts = Number(t.points) || 0;
        if (pts <= 0) continue;
        totals[t.user_id] = (totals[t.user_id] || 0) + pts;
      }

      const ranked = Object.entries(totals)
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit);

      const userIds = ranked.map(([id]) => id);

      // Step 2: Fetch profiles for display names/usernames
      const { data: profiles, error: profilesError } = await supabase
        .from("user_profiles")
        .select("user_id, display_name, username")
        .in("user_id", userIds);

      if (profilesError) {
        console.warn("⚠️ Failed to fetch profiles for leaderboard:", profilesError);
      }

      const userIdToProfile: Record<string, { display_name?: string; username?: string }> = {};
      (profiles || []).forEach((p: any) => {
        userIdToProfile[p.user_id] = { display_name: p.display_name, username: p.username };
      });

      // Step 3: Merge and return
      return ranked.map(([id, score]) => {
        const prof = userIdToProfile[id] || {};
        const displayName = prof.display_name || prof.username || id.slice(-6) || "User";
        return { userId: id, displayName, username: prof.username || "", totalPoints: score };
      });
    } catch (e) {
      console.warn("⚠️ Leaderboard query failed:", e);
      return [];
    }
  }
}

export const metricsService = new SupabaseMetricsService();
