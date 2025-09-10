export interface SiteStats {
  totalMembers: number;
  activeCampaigns: number;
  verifiedStartups: number;
  totalRewardsPaid: number;
}

export interface MetricsService {
  getSiteStats(): Promise<SiteStats>;
  rebuildSiteStatsCache(): Promise<void>;
}