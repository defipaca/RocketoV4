import {
  isSupabaseConfigured,
  rewardsService,
  walletsService,
  metricsService,
} from "@rocketo/data";
import type { Reward, Transaction, UserProfile, Wallet } from "@rocketo/domain";
import {
  Card,
  CardContent,
  CardHeader,
  OgBadge,
  RewardRedeemModal,
} from "@rocketo/ui";
import {
  Award,
  Clock,
  Coffee,
  CreditCard,
  DollarSign,
  Gamepad2,
  Gift,
  Music,
  Plane,
  ShoppingBag,
  Star,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function WalletPageClean() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [userProfile] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [leaderboard, setLeaderboard] = useState<Array<{ userId: string; displayName: string; username: string; points: number; lifetimePoints: number }>>([]);
  const maskName = (raw: string): string => {
    if (!raw) return "User";
    const s = raw.trim();
    if (s.length <= 4) return "****";
    const head = Math.min(5, Math.floor(s.length / 2));
    const tail = Math.min(3, Math.max(0, s.length - head - 4));
    const maskedCore = "*".repeat(Math.max(4, s.length - head - tail));
    return s.slice(0, head) + maskedCore + s.slice(s.length - tail);
  };
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWalletData();
  }, [user]);

  // Auto-refresh wallet data every 30 seconds
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      loadWalletData();
    }, 30000);

    return () => clearInterval(interval);
  }, [user]);

  const loadWalletData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const walletData = await walletsService.getWallet(user.id);
      const transactionData = await walletsService.getTransactions(user.id);

      setWallet(walletData);
      setTransactions(transactionData);
    } catch (error) {
      console.error("Failed to load wallet data:", error);
      setError(
        `Failed to load wallet data: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setLoading(false);
    }

    // Load rewards
    try {
      if (isSupabaseConfigured()) {
        const [rewardsData, topUsers] = await Promise.all([
          rewardsService.listRewards().catch(() => []),
          metricsService.getLeaderboardTopUsers(50).catch(() => []),
        ]);
        setRewards(rewardsData);
        setLeaderboard(topUsers);
      }
    } catch (error) {
      console.warn("Failed to load rewards:", error);
    }
  };

  const handleRedeemReward = async (rewardId: string) => {
    if (!user || !wallet) return;

    try {
      await walletsService.redeemReward(user.id, rewardId);
      await loadWalletData();
      setSelectedReward(null);
    } catch (error: any) {
      console.error("Failed to redeem reward:", error);
      alert(error.message);
    }
  };

  const getSampleRewards = (): Reward[] => [
    {
      id: "sample-1",
      title: "Amazon Gift Card",
      description: "Shop for anything on Amazon",
      pointsCost: 1000,
      cashValueCents: 0,
      imageUrl: undefined,
      isActive: true,
      stockQuantity: 50,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "sample-2",
      title: "Starbucks Voucher",
      description: "Free coffee and treats",
      pointsCost: 500,
      cashValueCents: 0,
      imageUrl: undefined,
      isActive: true,
      stockQuantity: 100,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "sample-3",
      title: "Netflix Subscription",
      description: "1 month of unlimited streaming",
      pointsCost: 1500,
      cashValueCents: 0,
      imageUrl: undefined,
      isActive: true,
      stockQuantity: 30,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "sample-4",
      title: "Spotify Premium",
      description: "Ad-free music for 1 month",
      pointsCost: 800,
      cashValueCents: 0,
      imageUrl: undefined,
      isActive: true,
      stockQuantity: 40,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "sample-5",
      title: "Uber Eats Credit",
      description: "Free food delivery",
      pointsCost: 1200,
      cashValueCents: 0,
      imageUrl: undefined,
      isActive: true,
      stockQuantity: 25,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "sample-6",
      title: "Steam Gift Card",
      description: "Digital games and content",
      pointsCost: 2000,
      cashValueCents: 0,
      imageUrl: undefined,
      isActive: true,
      stockQuantity: 20,
      createdAt: new Date("2024-01-01"),
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div
      className="w-full min-h-screen transition-all duration-500"
      style={{ backgroundColor: "#0B0B0B" }}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.15,
          }}
        ></div>
        <div
          className="absolute rounded-full -top-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.12,
            animationDelay: "1s",
          }}
        ></div>
      </div>

      <div className="relative max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl flex items-center justify-center">
              <Gift className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white sm:text-5xl lg:text-6xl">
              <span className="relative text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
                {user ? "My Rewards" : "Available Rewards"}
              </span>
            </h1>
          </div>
          <p className="max-w-3xl mx-auto text-lg leading-relaxed text-gray-300 sm:text-xl lg:text-2xl">
            {user
              ? "Your points can be converted to rewards and cash!"
              : "See what you can earn by joining our community"}
          </p>
        </div>

        {/* Join CTA for non-users */}
        {!user && (
          <div className="relative p-6 mb-8 transition-all duration-300 border group bg-gray-800/40 backdrop-blur-sm rounded-xl border-gray-700/50 hover:border-emerald-500/50 hover:bg-gray-800/60">
            <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
              <div className="text-center sm:text-left">
                <h3 className="text-xl font-bold text-white mb-2">
                  Start Earning Points Today!
                </h3>
                <p className="text-gray-300">
                  Complete quests from verified startups and redeem your points
                  for amazing rewards.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => navigate("/auth/signup")}
                  className="relative px-8 py-3 overflow-hidden font-semibold text-black transition-all duration-200 group rounded-xl hover:shadow-lg"
                  style={{
                    background:
                      "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
                    boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow =
                      "0 4px 20px rgba(0, 255, 136, 0.5)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow =
                      "0 2px 10px rgba(0, 255, 136, 0.3)";
                  }}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Users className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    <span>Join Community</span>
                  </div>
                </button>
                <button
                  onClick={() => navigate("/browse")}
                  className="relative px-8 py-3 overflow-hidden font-semibold text-white transition-all duration-200 border-2 group rounded-xl"
                  style={{
                    backgroundColor: "rgba(11, 11, 11, 0.8)",
                    borderColor: "#83EFAA",
                    boxShadow: "0 2px 10px rgba(0, 255, 136, 0.2)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor =
                      "rgba(0, 255, 136, 0.08)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 20px rgba(0, 255, 136, 0.35)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor =
                      "rgba(11, 11, 11, 0.8)";
                    e.currentTarget.style.boxShadow =
                      "0 2px 10px rgba(0, 255, 136, 0.2)";
                  }}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Award className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    <span>Browse Quests</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-900/20 border border-red-700/50 rounded-xl p-4 mb-8">
            <h3 className="text-red-300 font-medium mb-2">
              Error Loading Data
            </h3>
            <p className="text-red-200 text-sm">{error}</p>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Wallet Overview - Only for logged in users */}
          {user && (
            <div className="lg:col-span-1 space-y-6">
              {/* User Profile Card */}
              <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 hover:border-gray-600/60">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="relative">
                      <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold text-xl">
                        {user?.email?.charAt(0).toUpperCase() || "U"}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-2 border-gray-900 flex items-center justify-center text-xs font-bold">
                        {Math.floor((wallet?.points ?? 0) / 1000 + 1)}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-white text-lg">
                        {user?.email?.split("@")[0] || "User"}
                      </div>
                      <div className="text-sm text-emerald-300 font-medium">
                        Level {Math.floor((wallet?.points ?? 0) / 1000 + 1)}{" "}
                        Player
                      </div>
                      <div className="text-xs text-gray-400 flex items-center gap-2">
                        <span>Quest Master</span>
                        {userProfile?.ogBadge && <OgBadge size="sm" />}
                      </div>
                    </div>
                  </div>

                  {userProfile?.ogBadge && (
                    <div className="bg-gradient-to-r from-amber-900/40 to-orange-900/40 border border-amber-500/50 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Award className="h-6 w-6 text-amber-400" />
                        <div className="font-bold text-amber-300">
                          OG STATUS
                        </div>
                      </div>
                      <p className="text-xs text-amber-200">
                        Early member benefits: priority access to high-paying
                        quests and exclusive rewards!
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Points Wallet */}
              <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 hover:border-emerald-500/50">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl flex items-center justify-center">
                      <Star className="h-8 w-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="text-3xl font-bold text-emerald-400 mb-1">
                        {wallet?.points.toLocaleString() || 0}
                      </div>
                      <div className="text-sm text-emerald-300 font-semibold">
                        Available Points
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-emerald-900/30 rounded-lg px-3 py-2">
                      <span className="text-emerald-300 font-medium flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" />
                        Total Earned:
                      </span>
                      <span className="font-bold text-emerald-400">
                        {wallet?.lifetimePoints.toLocaleString() || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between bg-emerald-900/30 rounded-lg px-3 py-2">
                      <span className="text-emerald-300 font-medium flex items-center gap-2">
                        <Star className="h-4 w-4" />
                        Player Level:
                      </span>
                      <span className="font-bold text-emerald-400">
                        {Math.floor((wallet?.lifetimePoints ?? 0) / 1000 + 1)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Transactions */}
              <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 hover:border-gray-600/60">
                <CardHeader>
                  <h3 className="text-lg font-semibold text-white">
                    Recent Activity
                  </h3>
                </CardHeader>
                <CardContent className="p-0">
                  {transactions.length === 0 ? (
                    <div className="p-6 text-center">
                      <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-300">No transactions yet</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-700">
                      {transactions.slice(0, 5).map((transaction) => (
                        <div
                          key={transaction.id}
                          className="p-4 flex items-center justify-between"
                        >
                          <div className="flex-1">
                            <p className="font-medium text-white text-sm">
                              {transaction.description}
                            </p>
                            <p className="text-xs text-gray-400">
                              {transaction.createdAt.toLocaleDateString()}
                            </p>
                          </div>
                          <div
                            className={`font-semibold text-sm ${
                              transaction.type === "credit"
                                ? "text-emerald-400"
                                : "text-red-400"
                            }`}
                          >
                            {transaction.type === "credit" ? "+" : "-"}
                            {transaction.points}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Main Content */}
          <div className={user ? "lg:col-span-2" : "lg:col-span-3"}>
            {/* Beta Leaderboard */}
            <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 mb-6">
                <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl flex items-center justify-center">
                    <Award className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Beta Leaderboard</h3>
                    <p className="text-emerald-300 text-sm">
                      Top players this beta season will win real rewards. Keep completing quests,
                      referring friends, and sharing feedback to help us launch strong.
                    </p>
                  </div>
                </div>

                {/* Your stats */}
                {user && (
                  <div className="grid sm:grid-cols-3 gap-4 mb-6">
                    <div className="p-4 rounded-lg border border-gray-700/50 bg-gray-800/60">
                      <div className="text-gray-300 text-sm mb-1">Your Points</div>
                      <div className="text-2xl font-bold text-emerald-400">
                        {wallet?.points?.toLocaleString?.() || 0}
                      </div>
                            </div>
                    <div className="p-4 rounded-lg border border-gray-700/50 bg-gray-800/60">
                      <div className="text-gray-300 text-sm mb-1">Total Earned</div>
                      <div className="text-2xl font-bold text-cyan-400">
                        {wallet?.lifetimePoints?.toLocaleString?.() || 0}
                      </div>
                    </div>
                    <div className="p-4 rounded-lg border border-gray-700/50 bg-gray-800/60">
                      <div className="text-gray-300 text-sm mb-1">Recent Activity</div>
                      <div className="text-sm text-gray-300">
                        {transactions.slice(0, 1).map((t) => (
                          <span key={t.id}>{t.description}</span>
                        )) || "Complete a quest to get started"}
                      </div>
                    </div>
                  </div>
                )}

                {/* Live Leaderboard */}
                <div className="rounded-lg border border-gray-700/50 bg-gray-800/60 p-0 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-700/50 text-gray-300 text-sm">
                    Top Players (Lifetime Quest Points)
                  </div>
                  {leaderboard.length === 0 ? (
                    <div className="p-4 text-gray-400 text-sm">
                      No leaderboard data yet. Complete quests to climb the ranks.
                          </div>
                  ) : (
                    <div className="divide-y divide-gray-800/80">
                      {leaderboard.map((row, idx) => (
                        <div key={row.userId} className="flex items-center justify-between px-4 py-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-6 text-gray-500 font-semibold">{idx + 1}</div>
                            <div className="w-8 h-8 rounded-md bg-gradient-to-r from-emerald-600/40 to-cyan-600/40 flex items-center justify-center text-white text-xs font-bold">
                              {(row.displayName || row.username || row.userId).charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <div className="text-white text-sm truncate max-w-[220px]">{maskName(row.displayName || row.username || row.userId)}</div>
                              <div className="text-xs text-gray-400 truncate max-w-[220px]">{maskName(row.username || row.userId)}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-emerald-400 font-bold text-sm">{(row as any).totalPoints?.toLocaleString?.() || 0} pts</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {selectedReward && wallet && (
          <RewardRedeemModal
            isOpen={!!selectedReward}
            onClose={() => setSelectedReward(null)}
            reward={selectedReward}
            wallet={wallet}
            onRedeem={handleRedeemReward}
          />
        )}
      </div>
    </div>
  );
}
