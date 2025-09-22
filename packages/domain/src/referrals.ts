export interface Referral {
  id: string;
  referrerUserId: string;
  referredUserId: string;
  referralCode: string;
  status: 'pending' | 'completed' | 'expired';
  referrerRewardPoints: number;
  referredRewardPoints: number;
  completedAt?: Date;
  rewardedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReferralCode {
  id: string;
  userId: string;
  code: string;
  clicks: number;
  successfulReferrals: number;
  totalRewardsEarned: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReferralStats {
  referralCode: string;
  clicks: number;
  successfulReferrals: number;
  totalReferrals: number;
  totalPointsEarned: number;
  codeActive: boolean;
}

export interface CreateReferralInput {
  referredUserId: string;
  referralCode: string;
}

export interface ReferralRewards {
  referrerPoints: number;
  referredPoints: number;
}

export interface AdminReferralStats {
  overview: {
    total_referral_codes: number;
    active_codes: number;
    total_clicks: number;
    total_successful_referrals: number;
    total_points_distributed: number;
    avg_clicks_per_code: number;
    conversion_rate: number;
  };
  top_referrers: Array<{
    user_id: string;
    username: string;
    referral_code: string;
    clicks: number;
    successful_referrals: number;
    total_points_earned: number;
  }>;
  recent_referrals: Array<{
    referrer_username: string;
    referred_username: string;
    referral_code: string;
    points_awarded: number;
    completed_at: Date;
  }>;
  daily_stats: Array<{
    date: string;
    new_referrals: number;
    points_distributed: number;
  }>;
}

export interface ReferralSystemHealth {
  users_without_codes: number;
  inactive_codes: number;
  failed_referrals: number;
  pending_referrals: number;
  health_score: number;
}

export interface Referrals {
  // Referral code management
  getUserReferralCode(userId: string): Promise<string>;
  getReferralStats(userId: string): Promise<ReferralStats>;
  
  // Referral processing
  processReferralSignup(referredUserId: string, referralCode: string): Promise<Referral>;
  trackReferralClick(referralCode: string): Promise<boolean>;
  
  // Analytics
  getUserReferrals(userId: string): Promise<Referral[]>;
  validateReferralCode(code: string): Promise<boolean>;
  
  // Admin functions
  getAdminReferralStats(): Promise<AdminReferralStats | null>;
  getReferralSystemHealth(): Promise<ReferralSystemHealth | null>;
}
