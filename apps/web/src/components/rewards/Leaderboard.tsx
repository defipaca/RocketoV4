import { createAuthenticatedSupabaseClient, supabase } from "@rocketo/data";
import { useEffect, useState, useMemo, useCallback } from "react";
import { Crown, Medal, Trophy, Users } from "lucide-react";

interface LeaderboardEntry {
  id: string;
  name: string;
  avatarUrl: string | null;
  points: number;
  questsCompleted: number;
  rank: number;
}

interface LeaderboardProps {
  currentUserId: string;
}

export function Leaderboard({ currentUserId }: LeaderboardProps) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [currentUserRank, setCurrentUserRank] = useState<LeaderboardEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Create authenticated Supabase client
      const supabase = createAuthenticatedSupabaseClient(currentUserId);

      // Fetch top 10 users by points
      const { data: topUsers, error: topUsersError } = await supabase
        .from("wallets")
        .select("user_id, points")
        .order("points", { ascending: false })
        .limit(10);

      if (topUsersError) throw topUsersError;

      // Fetch current user's data if not in top 10
      const { data: currentUserData, error: currentUserError } = await supabase
        .from("wallets")
        .select("user_id, points")
        .eq("user_id", currentUserId)
        .single();

      if (currentUserError && currentUserError.code !== "PGRST116") {
        throw currentUserError;
      }

      // Fetch user profiles for all users
      const allUserIds = [
        ...(topUsers || []).map(user => user.user_id),
        ...(currentUserData ? [currentUserData.user_id] : [])
      ];

      const { data: userProfiles, error: profilesError } = await supabase
        .from("user_profiles")
        .select("id, user_id, username, avatar_url")
        .in("user_id", allUserIds);

      if (profilesError) throw profilesError;

      // Create a map for quick lookup
      const profileMap = (userProfiles || []).reduce((acc, profile) => {
        acc[profile.user_id] = profile;
        return acc;
      }, {} as Record<string, any>);

      // Get current user's rank by counting users with more points
      let currentUserRank = null;
      if (currentUserData) {
        const { data: rankData, error: rankError } = await supabase
          .from("wallets")
          .select("user_id")
          .gt("points", currentUserData.points);

        if (!rankError) {
          const rank = (rankData?.length || 0) + 1;
          const userProfile = profileMap[currentUserData.user_id];
          currentUserRank = {
            id: userProfile?.id || currentUserData.user_id,
            name: userProfile?.username || "Anonymous",
            avatarUrl: userProfile?.avatar_url || null,
            points: currentUserData.points,
            questsCompleted: 0, // We'll calculate this separately
            rank,
          };
        }
      }

      // Transform top users data
      const leaderboardData: LeaderboardEntry[] = (topUsers || []).map((user, index) => {
        const userProfile = profileMap[user.user_id];
        return {
          id: userProfile?.id || user.user_id,
          name: userProfile?.username || "Anonymous",
          avatarUrl: userProfile?.avatar_url || null,
          points: user.points,
          questsCompleted: 0, // We'll calculate this separately
          rank: index + 1,
        };
      });

      // Get quest completion counts for all users
      // We need to use the actual user_id (Clerk ID) from the wallets table, not user_profiles.id
      const questUserIds = [
        ...(topUsers || []).map(user => user.user_id),
        ...(currentUserData ? [currentUserData.user_id] : [])
      ];
      
      const { data: questCounts, error: questCountsError } = await supabase
        .from("submissions")
        .select("user_id")
        .in("user_id", questUserIds)
        .eq("status", "approved");

      if (!questCountsError && questCounts) {
        const questCountMap = questCounts.reduce((acc, submission) => {
          acc[submission.user_id] = (acc[submission.user_id] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        // Update quest completion counts
        leaderboardData.forEach((user, index) => {
          const walletUserId = (topUsers || [])[index]?.user_id;
          user.questsCompleted = questCountMap[walletUserId] || 0;
        });
        if (currentUserRank && currentUserData) {
          currentUserRank.questsCompleted = questCountMap[currentUserData.user_id] || 0;
        }
      }

      setLeaderboard(leaderboardData);
      setCurrentUserRank(currentUserRank);
    } catch (err) {
      console.error("Failed to fetch leaderboard:", err);
      setError("Failed to load leaderboard");
    } finally {
      setLoading(false);
    }
  }, [currentUserId]);

  useEffect(() => {
    if (currentUserId) {
      fetchLeaderboard();

      // Subscribe to realtime updates on wallets table
      const channel = supabase
        .channel("leaderboard-updates")
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "wallets",
          },
          () => {
            console.log("🔄 Points updated, refreshing leaderboard...");
            fetchLeaderboard();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [currentUserId, fetchLeaderboard]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center space-x-2 mb-6">
          <Trophy className="h-6 w-6 text-yellow-500" />
          <h2 className="text-2xl font-bold text-white">Points Leaderboard</h2>
        </div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-700 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-700 rounded w-1/3 mb-2"></div>
                    <div className="h-3 bg-gray-700 rounded w-1/4"></div>
                  </div>
                  <div className="h-6 bg-gray-700 rounded w-16"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center space-x-2 mb-6">
          <Trophy className="h-6 w-6 text-yellow-500" />
          <h2 className="text-2xl font-bold text-white">Points Leaderboard</h2>
        </div>
        <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  if (leaderboard.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-center space-x-2 mb-6">
          <Trophy className="h-6 w-6 text-yellow-500" />
          <h2 className="text-2xl font-bold text-white">Points Leaderboard</h2>
        </div>
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-8 text-center">
          <Users className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <p className="text-gray-400 text-lg mb-2">No points yet</p>
          <p className="text-gray-500">Complete quests to climb the leaderboard!</p>
        </div>
      </div>
    );
  }

  const getRankIcon = useCallback((rank: number) => {
    if (rank === 1) return <Crown className="h-5 w-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />;
    if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />;
    return <span className="text-gray-400 font-bold">#{rank}</span>;
  }, []);

  const getRankGlow = useCallback((rank: number) => {
    if (rank === 1) {
      return "ring-2 ring-yellow-500/50 bg-gradient-to-r from-yellow-500/20 to-yellow-600/10 shadow-lg shadow-yellow-500/20";
    }
    if (rank === 2) {
      return "ring-2 ring-gray-400/50 bg-gradient-to-r from-gray-500/20 to-gray-600/10 shadow-lg shadow-gray-400/20";
    }
    if (rank === 3) {
      return "ring-2 ring-amber-600/50 bg-gradient-to-r from-amber-600/20 to-amber-700/10 shadow-lg shadow-amber-600/20";
    }
    if (rank <= 5) {
      return "ring-1 ring-blue-500/30 bg-gradient-to-r from-blue-500/10 to-transparent";
    }
    return "";
  }, []);

  const getRankReward = useCallback((rank: number) => {
    if (rank === 1) return "🥇 $50 + Badge";
    if (rank === 2) return "🥈 $25 + Premium";
    if (rank === 3) return "🥉 $10 + Early Access";
    if (rank <= 5) return "🏅 $5 + Recognition";
    return "";
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 mb-6">
        <Trophy className="h-6 w-6 text-yellow-500" />
        <h2 className="text-2xl font-bold text-white">Points Leaderboard</h2>
      </div>
      
      <div className="bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border border-yellow-500/30 rounded-lg p-4 mb-6">
        <div className="flex items-center space-x-2 mb-2">
          <Trophy className="h-5 w-5 text-yellow-500" />
          <h3 className="text-yellow-400 font-semibold">🏆 Leaderboard Rewards</h3>
        </div>
        <div className="space-y-1 text-sm">
          <p className="text-yellow-300">🥇 #1: $50 cash + exclusive badge</p>
          <p className="text-yellow-300">🥈 #2: $25 cash + premium features</p>
          <p className="text-yellow-300">🥉 #3: $10 cash + early access</p>
          <p className="text-gray-300">#4-5: $5 cash + special recognition</p>
          <p className="text-gray-400 text-xs mt-2">💡 Rewards distributed monthly to top performers!</p>
        </div>
      </div>

      <div className="space-y-3">
        {leaderboard.map((user) => (
          <div
            key={user.id}
            className={`bg-gray-800/50 border border-gray-700 rounded-lg p-4 transition-all duration-200 hover:bg-gray-800/70 ${getRankGlow(user.rank)}`}
          >
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                {getRankIcon(user.rank)}
              </div>
              
              <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-gray-400 font-semibold">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-semibold truncate">{user.name}</h3>
                <p className="text-gray-400 text-sm">
                  {user.questsCompleted} quest{user.questsCompleted !== 1 ? 's' : ''} completed
                </p>
                {user.rank <= 5 && (
                  <p className="text-yellow-400 text-xs font-medium mt-1">
                    {getRankReward(user.rank)}
                  </p>
                )}
              </div>
              
              <div className="text-right">
                <div className="text-2xl font-bold text-yellow-500">
                  {user.points.toLocaleString()}
                </div>
                <div className="text-gray-400 text-sm">points</div>
                {user.rank <= 3 && (
                  <div className="text-xs text-yellow-300 font-medium mt-1">
                    Top {user.rank === 1 ? '1' : user.rank === 2 ? '2' : '3'}!
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Current user rank if not in top 10 */}
        {currentUserRank && !leaderboard.find(u => u.id === currentUserRank!.id) && (
          <div className="border-t border-gray-700 pt-4 mt-4">
            <div className="bg-purple-900/20 border border-purple-500/30 rounded-lg p-4">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <span className="text-purple-400 font-bold">#{currentUserRank.rank}</span>
                </div>
                
                <div className="w-10 h-10 rounded-full bg-purple-700 flex items-center justify-center overflow-hidden">
                  {currentUserRank.avatarUrl ? (
                    <img
                      src={currentUserRank.avatarUrl}
                      alt={currentUserRank.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-purple-200 font-semibold">
                      {currentUserRank.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold truncate">Your rank</h3>
                  <p className="text-gray-400 text-sm">
                    {currentUserRank.questsCompleted} quest{currentUserRank.questsCompleted !== 1 ? 's' : ''} completed
                  </p>
                </div>
                
                <div className="text-right">
                  <div className="text-2xl font-bold text-purple-400">
                    {currentUserRank.points.toLocaleString()}
                  </div>
                  <div className="text-gray-400 text-sm">points</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
