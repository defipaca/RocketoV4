import type { MetricsService, SiteStats } from "@rocketo/domain";
import { supabase, createServiceRoleClient } from "./client";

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
      
      // Use service role client to bypass RLS for accurate counts
      const serviceClient = createServiceRoleClient();
      
      // Get real-time data from actual tables
      const [membersResult, campaignsResult, startupsResult, rewardsResult] = await Promise.all([
        serviceClient.from("user_profiles").select("id", { count: 'exact' }),
        serviceClient.from("campaigns").select("id", { count: 'exact' }).eq("status", "published"),
        serviceClient.from("startup_profiles").select("id", { count: 'exact' }).eq("status", "verified"),
        serviceClient.from("wallets").select("lifetime_points")
      ]);

      console.log("📊 Database query results:", {
        membersResult,
        campaignsResult,
        startupsResult,
        rewardsResult
      });

      const totalMembers = membersResult.count || 0;
      const activeCampaigns = campaignsResult.count || 0;
      const verifiedStartups = startupsResult.count || 0;
      const totalRewardsPaid = rewardsResult.data?.reduce((sum, wallet) => sum + (wallet.lifetime_points || 0), 0) || 0;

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
      
      // Return fallback stats only if database is completely unavailable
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
}

export const metricsService = new SupabaseMetricsService();
