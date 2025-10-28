import { createAuthenticatedSupabaseClient } from "@rocketo/data";
import { useEffect, useState } from "react";
import { Crown, Star, Zap } from "lucide-react";

interface TierInfoProps {
  currentUserId: string;
}

type UserTier = "beta_free" | "og_lifetime" | "pro_startup" | "community_pro";

interface TierData {
  tier: UserTier;
  canCreateUnlimitedCampaigns: boolean;
  pointsCap: number | null;
  questLimit: number | null;
}

export function TierInfo({ currentUserId }: TierInfoProps) {
  const [tierData, setTierData] = useState<TierData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTierData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Create authenticated Supabase client
      const supabase = createAuthenticatedSupabaseClient(currentUserId);

      // Fetch user profile to check for tier information
      const { data: profileData, error: profileError } = await supabase
        .from("user_profiles")
        .select("role, og_badge")
        .eq("user_id", currentUserId)
        .single();

      if (profileError) throw profileError;

      // Determine tier based on available data
      let tier: UserTier = "beta_free";
      let canCreateUnlimitedCampaigns = false;
      let pointsCap = 500;
      let questLimit = 1;

      // Check if user has OG badge (indicating OG Lifetime)
      if (profileData.og_badge) {
        tier = "og_lifetime";
        canCreateUnlimitedCampaigns = true;
        pointsCap = null; // No cap for OG
        questLimit = null; // No limit for OG
      } else if (profileData.role === "startup_verified") {
        // Check if startup has unlimited campaigns (could be Pro Startup)
        // First get the startup profile ID for this user
        const { data: startupProfile, error: startupError } = await supabase
          .from("startup_profiles")
          .select("id")
          .eq("owner_user_id", currentUserId)
          .single();

        if (!startupError && startupProfile) {
          const { data: campaignsData, error: campaignsError } = await supabase
            .from("campaigns")
            .select("id")
            .eq("startup_id", startupProfile.id);

          if (!campaignsError && campaignsData && campaignsData.length > 1) {
            tier = "pro_startup";
            canCreateUnlimitedCampaigns = true;
            pointsCap = null;
            questLimit = null;
          }
        }
      }

      setTierData({
        tier,
        canCreateUnlimitedCampaigns,
        pointsCap,
        questLimit,
      });
    } catch (err) {
      console.error("Failed to fetch tier data:", err);
      setError("Failed to load tier information");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUserId) {
      fetchTierData();
    }
  }, [currentUserId]);

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white">Your Tier</h3>
        <div className="animate-pulse">
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            <div className="h-6 bg-gray-700 rounded w-1/3 mb-2"></div>
            <div className="h-4 bg-gray-700 rounded w-2/3"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white">Your Tier</h3>
        <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  if (!tierData) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white">Your Tier</h3>
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
          <p className="text-gray-400">Tier information unavailable</p>
        </div>
      </div>
    );
  }

  const getTierInfo = (tier: UserTier) => {
    switch (tier) {
      case "og_lifetime":
        return {
          name: "OG Lifetime",
          icon: <Crown className="h-5 w-5 text-yellow-500" />,
          description: "Unlimited campaigns + early access to new features",
          color: "from-yellow-500/10 to-yellow-600/10",
          borderColor: "border-yellow-500/30",
          textColor: "text-yellow-400",
        };
      case "pro_startup":
        return {
          name: "Pro Startup",
          icon: <Star className="h-5 w-5 text-purple-500" />,
          description: "Unlimited campaigns + premium features",
          color: "from-purple-500/10 to-purple-600/10",
          borderColor: "border-purple-500/30",
          textColor: "text-purple-400",
        };
      case "community_pro":
        return {
          name: "Community Pro",
          icon: <Zap className="h-5 w-5 text-blue-500" />,
          description: "Enhanced community features + priority support",
          color: "from-blue-500/10 to-blue-600/10",
          borderColor: "border-blue-500/30",
          textColor: "text-blue-400",
        };
      default:
        return {
          name: "Beta Free",
          icon: <Zap className="h-5 w-5 text-green-500" />,
          description: `1 free quest, ${tierData.pointsCap} points cap`,
          color: "from-green-500/10 to-green-600/10",
          borderColor: "border-green-500/30",
          textColor: "text-green-400",
        };
    }
  };

  const currentTier = getTierInfo(tierData.tier);

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white">Your Tier</h3>
      
      <div className={`bg-gradient-to-r ${currentTier.color} border ${currentTier.borderColor} rounded-lg p-4`}>
        <div className="flex items-center space-x-3 mb-2">
          {currentTier.icon}
          <span className={`font-semibold ${currentTier.textColor}`}>
            {currentTier.name}
          </span>
        </div>
        <p className="text-gray-300 text-sm">{currentTier.description}</p>
      </div>

      {/* Coming Soon Tiers */}
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-gray-400">Coming Soon</h4>
        
        <div className="bg-gray-800/30 border border-gray-700/50 rounded-lg p-3 opacity-60">
          <div className="flex items-center space-x-2">
            <Star className="h-4 w-4 text-gray-500" />
            <span className="text-gray-500 text-sm">Pro Startup</span>
          </div>
        </div>
        
        <div className="bg-gray-800/30 border border-gray-700/50 rounded-lg p-3 opacity-60">
          <div className="flex items-center space-x-2">
            <Zap className="h-4 w-4 text-gray-500" />
            <span className="text-gray-500 text-sm">Community Pro</span>
          </div>
        </div>
      </div>
    </div>
  );
}
