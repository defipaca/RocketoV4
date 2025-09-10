import { 
  VITE_FEATURE_IMPACT_PRESETS_COMING_SOON,
  VITE_FEATURE_MICRO_SOCIAL_API_VERIFICATION,
  VITE_FEATURE_OG_BADGE_OPEN_SIGNUP,
  VITE_FEATURE_BETA_FRICTIONLESS,
  VITE_FEATURE_AUTO_VERIFY_STARTUPS
} from '../../../apps/web/src/env';

export interface FeatureFlags {
  cashRewards: boolean;
  referrals: boolean;
  socialTasks: boolean;
  autoApproveLowValueSubmissions: boolean;
  leaderboardWeekly: boolean;
  impactPresetsComingSoon: boolean;
  microSocialApiVerification: boolean;
  ogBadgeOpenSignup: boolean;
  betaFrictionless: boolean;
  autoVerifyStartups: boolean;
  wallets: {
    crypto: boolean;
  };
}

export const features: FeatureFlags = {
  cashRewards: false,
  referrals: false,
  socialTasks: true,
  autoApproveLowValueSubmissions: true,
  leaderboardWeekly: true,
  impactPresetsComingSoon: VITE_FEATURE_IMPACT_PRESETS_COMING_SOON,
  microSocialApiVerification: VITE_FEATURE_MICRO_SOCIAL_API_VERIFICATION,
  ogBadgeOpenSignup: VITE_FEATURE_OG_BADGE_OPEN_SIGNUP,
  betaFrictionless: VITE_FEATURE_BETA_FRICTIONLESS,
  autoVerifyStartups: VITE_FEATURE_AUTO_VERIFY_STARTUPS,
  wallets: {
    crypto: false,
  },
};