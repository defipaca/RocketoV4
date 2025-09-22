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
}
