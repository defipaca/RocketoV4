import { createAuthenticatedSupabaseClient } from "@rocketo/data";
import { useEffect, useState } from "react";
import { Coins, Target, Trophy, Zap } from "lucide-react";

interface MyRewardsData {
  points: number;
  questsCompleted: number;
  name: string;
  avatarUrl: string | null;
}

interface MyRewardsCardProps {
  currentUserId: string;
}

export function MyRewardsCard({ currentUserId }: MyRewardsCardProps) {
  const [rewardsData, setRewardsData] = useState<MyRewardsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRewardsData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Create authenticated Supabase client
      const supabase = createAuthenticatedSupabaseClient(currentUserId);

      // Fetch user's wallet data
      const { data: walletData, error: walletError } = await supabase
        .from("wallets")
        .select("points")
        .eq("user_id", currentUserId)
        .single();

      if (walletError) throw walletError;

      // Fetch user's profile data
      const { data: profileData, error: profileError } = await supabase
        .from("user_profiles")
        .select("id, user_id, username, avatar_url")
        .eq("user_id", currentUserId)
        .single();

      if (profileError) throw profileError;

      // Fetch quest completion count
      const { data: questCount, error: questCountError } = await supabase
        .from("submissions")
        .select("id")
        .eq("user_id", currentUserId)
        .eq("status", "approved");

      if (questCountError) throw questCountError;

      setRewardsData({
        points: walletData.points,
        questsCompleted: questCount?.length || 0,
        name: profileData?.username || "Anonymous",
        avatarUrl: profileData?.avatar_url || null,
      });
    } catch (err) {
      console.error("Failed to fetch rewards data:", err);
      setError("Failed to load your rewards");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUserId) {
      fetchRewardsData();

      // Subscribe to realtime updates for current user's wallet
      const channel = supabase
        .channel("my-rewards-updates")
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "wallets",
            filter: `user_id=eq.${currentUserId}`,
          },
          () => {
            console.log("🔄 Your points updated, refreshing...");
            fetchRewardsData();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [currentUserId]);

  if (loading) {
    return (
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <div className="animate-pulse">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gray-700 rounded-full"></div>
            <div className="flex-1">
              <div className="h-5 bg-gray-700 rounded w-1/3 mb-2"></div>
              <div className="h-4 bg-gray-700 rounded w-1/2"></div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-700 rounded-lg p-4">
              <div className="h-8 bg-gray-600 rounded w-16 mb-2"></div>
              <div className="h-4 bg-gray-600 rounded w-20"></div>
            </div>
            <div className="bg-gray-700 rounded-lg p-4">
              <div className="h-8 bg-gray-600 rounded w-12 mb-2"></div>
              <div className="h-4 bg-gray-600 rounded w-24"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  if (!rewardsData) {
    return (
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <p className="text-gray-400">No rewards data available</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden">
          {rewardsData.avatarUrl ? (
            <img
              src={rewardsData.avatarUrl}
              alt={rewardsData.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-gray-400 font-semibold text-lg">
              {rewardsData.name.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div>
          <h3 className="text-white font-semibold text-lg">{rewardsData.name}</h3>
          <p className="text-gray-400 text-sm">Your rewards summary</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 border border-yellow-500/30 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Coins className="h-5 w-5 text-yellow-500" />
            <span className="text-yellow-400 font-semibold">Points Balance</span>
          </div>
          <div className="text-3xl font-bold text-yellow-500">
            {rewardsData.points.toLocaleString()}
          </div>
          <div className="text-gray-400 text-sm">Available to spend</div>
        </div>

        <div className="bg-gradient-to-r from-blue-500/10 to-blue-600/10 border border-blue-500/30 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Target className="h-5 w-5 text-blue-500" />
            <span className="text-blue-400 font-semibold">Quests Completed</span>
          </div>
          <div className="text-3xl font-bold text-blue-500">
            {rewardsData.questsCompleted}
          </div>
          <div className="text-gray-400 text-sm">Total completed</div>
        </div>
      </div>

      <div className="bg-purple-900/20 border border-purple-500/30 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <Zap className="h-5 w-5 text-purple-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-purple-400 text-sm font-medium mb-1">
              Points are for leaderboard & perks (non-cash in beta)
            </p>
            <p className="text-gray-400 text-xs">
              Cash quests launching soon
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
