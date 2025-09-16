import {
  isSupabaseConfigured,
  rewardsService,
  walletsService,
} from "@rocketo/data";
import type { Reward, Transaction, UserProfile, Wallet } from "@rocketo/domain";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  OgBadge,
  RewardRedeemModal,
} from "@rocketo/ui";
import { SEOHead, SEOConfigs } from "../../components/SEOHead";
import { Clock, Gift } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function WalletPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [userProfile] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWalletData();
  }, [user]);

  // Auto-refresh wallet data every 30 seconds to catch new points
  useEffect(() => {
    if (!user) return;
    
    const interval = setInterval(() => {
      console.log("🔄 Auto-refreshing wallet data...");
      loadWalletData();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [user]);

  const loadWalletData = async () => {
    if (!user) {
      console.log("❌ No user found, skipping wallet load");
      setLoading(false);
      return;
    }

    console.log("🔍 Loading wallet data for user:", user.id);

    try {
      setLoading(true);
      setError(null);

      console.log("📡 Calling walletsService.getWallet...");
      const walletData = await walletsService.getWallet(user.id);
      console.log("✅ Wallet data received:", walletData);

      console.log("📡 Calling walletsService.getTransactions...");
      const transactionData = await walletsService.getTransactions(user.id);
      console.log("✅ Transaction data received:", transactionData);

      setWallet(walletData);
      setTransactions(transactionData);

      console.log("✅ Wallet data loaded successfully:", { 
        points: walletData?.points, 
        transactions: transactionData?.length 
      });
    } catch (error) {
      console.error("❌ Failed to load wallet data:", error);
      console.error("❌ Error details:", {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        user: user.id
      });
      setError(`Failed to load wallet data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }

    // Load rewards
    try {
      if (isSupabaseConfigured()) {
        console.log("📡 Loading rewards...");
        const rewardsData = await rewardsService.listRewards();
        console.log("✅ Rewards loaded:", rewardsData);
        setRewards(rewardsData);
      } else {
        console.log("⚠️ Supabase not configured, skipping rewards load");
      }
    } catch (error) {
      console.warn("⚠️ Failed to load rewards:", error);
    }
  };

  const handleRedeemReward = async (rewardId: string) => {
    if (!user || !wallet) return;

    try {
      await walletsService.redeemReward(user.id, rewardId);
      await loadWalletData(); // Refresh data
      setSelectedReward(null);
    } catch (error: any) {
      console.error("Failed to redeem reward:", error);
      alert(error.message);
    }
  };

  // Removed demo rewards - using real data only
  const getDemoRewards = (): Reward[] => [
    {
      id: "demo-reward-1",
      title: "$10 Amazon Gift Card",
      description: "Redeem your points for an Amazon gift card",
      pointsCost: 1000,
      cashValueCents: 1000,
      imageUrl: undefined,
      isActive: true,
      stockQuantity: 50,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "demo-reward-2",
      title: "$5 Cash Payout",
      description: "Direct cash payment to your account",
      pointsCost: 500,
      cashValueCents: 500,
      imageUrl: undefined,
      isActive: true,
      stockQuantity: undefined,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "demo-reward-3",
      title: "$25 Uber Eats",
      description: "Treat yourself to a delicious meal",
      pointsCost: 2500,
      cashValueCents: 2500,
      imageUrl: undefined,
      isActive: true,
      stockQuantity: 25,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "demo-reward-4",
      title: "Netflix 1 Month",
      description: "Enjoy unlimited streaming for a month",
      pointsCost: 1500,
      cashValueCents: 1500,
      imageUrl: undefined,
      isActive: true,
      stockQuantity: 30,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "demo-reward-5",
      title: "$50 Steam Card",
      description: "Level up your gaming experience",
      pointsCost: 5000,
      cashValueCents: 5000,
      imageUrl: undefined,
      isActive: true,
      stockQuantity: 15,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "demo-reward-6",
      title: "$20 Starbucks",
      description: "Fuel your productivity with coffee",
      pointsCost: 2000,
      cashValueCents: 2000,
      imageUrl: undefined,
      isActive: true,
      stockQuantity: 40,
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

  // Show demo rewards when not configured
  if (!isSupabaseConfigured()) {
    return (
      <div className="max-w-full mx-auto px-24 py-8 bg-gray-900 min-h-screen">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Available Rewards</h1>
          <p className="text-gray-300 mt-1">
            See what you can earn by joining our community
          </p>
        </div>

        <div className="bg-amber-900 border border-amber-700 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-amber-200 mb-2">
            Database Not Configured
          </h2>
          <p className="text-amber-300 mb-4">
            Supabase is not properly configured. To see real rewards and wallet
            functionality, you need to:
          </p>
          <ol className="list-decimal list-inside text-amber-300 space-y-1 mb-4">
            <li>
              Create a Supabase project at{" "}
              <a
                href="https://supabase.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-amber-200 hover:text-amber-100"
              >
                supabase.com
              </a>
            </li>
            <li>
              Set your{" "}
              <code className="bg-amber-800 px-1 rounded text-amber-100">
                VITE_SUPABASE_URL
              </code>{" "}
              environment variable
            </li>
            <li>
              Set your{" "}
              <code className="bg-amber-800 px-1 rounded text-amber-100">
                VITE_SUPABASE_ANON_KEY
              </code>{" "}
              environment variable
            </li>
            <li>Run the database migrations</li>
          </ol>
          <p className="text-amber-300 text-sm">
            For now, you're seeing demo rewards to preview the interface.
          </p>
        </div>

        {/* Show demo rewards using the component */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-white">Demo Rewards</h3>
          </CardHeader>
          <CardContent>
            {rewards.length === 0 && !error && isSupabaseConfigured() ? (
              <div className="text-center py-12">
                <Gift className="h-16 w-16 text-gray-400 mx-auto mb-6" />
                <h3 className="text-xl font-semibold text-white mb-2">
                  No rewards available
                </h3>
                <p className="text-gray-300">
                  Check back soon for exciting rewards!
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {rewards.map((reward) => (
                  <div
                    key={reward.id}
                    className="border border-gray-700 rounded-lg p-4 hover:shadow-md transition-all duration-200 bg-gray-800"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-amber-400 to-orange-500 rounded-lg flex items-center justify-center">
                        <Gift className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-white">
                          {reward.title}
                        </h4>
                        <p className="text-sm text-gray-300 mb-2">
                          {reward.description}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-blue-400">
                            {reward.pointsCost.toLocaleString()} pts
                          </span>
                          <Button size="sm" disabled>
                            Demo Reward
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Don't show demo rewards - show empty state instead

  return (
    <>
      <SEOHead {...SEOConfigs.rewards} />
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-900 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">
          {user ? "💎 My Points" : "🏆 Available Rewards"}
        </h1>
        <p className="text-gray-300 mt-1">
          {user
            ? "Your points can be converted to cash or redeemed for rewards!"
            : "See what you can earn by joining our community"}
        </p>
      </div>

      {!user && (
        <div className="bg-gradient-to-r from-amber-900/30 to-orange-900/30 border border-amber-700 rounded-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Start Earning Points Today!
              </h3>
              <p className="text-gray-300">
                Complete missions from projects and redeem your points
                for these amazing rewards.
              </p>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => navigate("/auth/signup")}>
                Join Community
              </Button>
              <Button variant="outline" onClick={() => navigate("/browse")} className="text-white font-semibold">
                Browse Quests
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Show error message if there's an error */}
      {error && (
        <div className="bg-red-900 border border-red-700 rounded-lg p-4 mb-8">
          <h3 className="text-red-200 font-medium mb-2">Error Loading Data</h3>
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Wallet Overview */}
        {user && (
          <div className="lg:col-span-1 space-y-6">
            {/* User Profile Card */}
            {/* Gamified Player Profile */}
            <Card className="bg-gradient-to-br from-gray-800/40 to-purple-900/20 border-purple-500/30">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative">
                    <div className="w-16 h-16 bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                      {user.email.charAt(0).toUpperCase()}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-2 border-gray-900 flex items-center justify-center text-xs font-bold">
                      {Math.floor(((wallet?.points ?? 0) / 1000) + 1)}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-white text-lg">🎮 {user.email.split('@')[0]}</div>
                    <div className="text-sm text-cyan-300 font-medium">Level {Math.floor(((wallet?.points ?? 0) / 1000) + 1)} Player</div>
                    <div className="text-xs text-gray-400 flex items-center gap-2">
                      <span>Quest Master</span>
                      {userProfile?.ogBadge && <OgBadge size="sm" />}
                    </div>
                  </div>
                </div>

                {userProfile?.ogBadge && (
                  <div className="bg-gradient-to-r from-amber-900/40 to-orange-900/40 border border-amber-500/50 rounded-xl p-4 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="text-2xl">🏆</div>
                      <div className="font-bold text-amber-300">LEGENDARY STATUS</div>
                    </div>
                    <p className="text-xs text-amber-200">
                      🎖 Rocketo OG Badge unlocked! Early members get priority access to top-paying missions and higher points multipliers.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Gamified Points Wallet */}
            <Card className="bg-gradient-to-br from-emerald-900/40 to-cyan-900/40 border-emerald-500/50 shadow-lg hover:shadow-emerald-500/25 transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
                    <div className="text-2xl animate-pulse">💎</div>
                  </div>
                  <div className="flex-1">
                    <div className="text-3xl font-black text-emerald-400 mb-1">
                      {wallet?.points.toLocaleString() || 0}
                    </div>
                    <div className="text-sm text-emerald-300 font-bold">
                      💰 Available Points
                    </div>
                    {/* Points Progress Bar */}
                    <div className="mt-2 bg-emerald-900/30 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-emerald-400 to-cyan-400 h-2 rounded-full transition-all duration-500"
                        style={{width: `${Math.min(((wallet?.points ?? 0) % 1000) / 10, 100)}%`}}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Gaming Stats */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between bg-emerald-900/30 rounded-lg px-3 py-2">
                    <span className="text-emerald-300 font-medium flex items-center gap-2">
                      <span>🏆</span> Total Points Earned:
                    </span>
                    <span className="font-bold text-emerald-400">
                      {wallet?.lifetimePoints.toLocaleString() || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between bg-emerald-900/30 rounded-lg px-3 py-2">
                    <span className="text-emerald-300 font-medium flex items-center gap-2">
                      <span>⭐</span> Player Level:
                    </span>
                    <span className="font-bold text-emerald-400">
                      {Math.floor(((wallet?.lifetimePoints ?? 0) / 1000) + 1)}
                    </span>
                  </div>
                  {wallet && wallet.cashCents > 0 && (
                    <div className="flex items-center justify-between bg-yellow-900/30 rounded-lg px-3 py-2">
                      <span className="text-yellow-300 font-medium flex items-center gap-2">
                        <span>💵</span> Cash Earned:
                      </span>
                      <span className="font-bold text-yellow-400">
                        ${(wallet.cashCents / 100).toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Transactions */}
            <Card>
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

        {/* Cash Conversion & Premium */}
        {user && (
          <div className="lg:col-span-2 space-y-6">
            {/* P2P & Direct Cashout */}
            <Card className="bg-gradient-to-r from-green-900/40 to-emerald-900/40 border-green-500/50 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">💰</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Points to Cash</h3>
                    <p className="text-green-300 text-sm">Direct conversion at competitive rates</p>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  {/* P2P Marketplace - Coming Soon */}
                  <div className="p-4 bg-gray-800/40 rounded-lg border border-gray-600/30 opacity-60">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg opacity-50">🤝</span>
                      <h4 className="font-bold text-gray-400">P2P Marketplace</h4>
                      <Badge variant="default" className="bg-orange-600 text-white text-xs">Coming Soon</Badge>
                    </div>
                    <p className="text-sm text-gray-400 mb-3">Sell to other users at market rates</p>
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-bold text-gray-500">1,000 pts → $12-15</div>
                        <div className="text-xs text-gray-500">Higher rates, community-driven</div>
                      </div>
                      <Button size="sm" disabled className="bg-gray-700 text-gray-400 cursor-not-allowed">
                        Coming Soon
                      </Button>
                    </div>
                  </div>

                  {/* Direct Cashout - Coming Soon */}
                  <div className="p-4 bg-gray-800/40 rounded-lg border border-gray-600/30 opacity-60">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg opacity-50">⚡</span>
                      <h4 className="font-bold text-gray-400">Direct Cashout</h4>
                      <Badge variant="default" className="bg-orange-600 text-white text-xs">Coming Soon</Badge>
                    </div>
                    <p className="text-sm text-gray-400 mb-3">Instant bank transfer</p>
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-bold text-gray-500">1,000 pts → $10</div>
                        <div className="text-xs text-gray-500">Instant, guaranteed rate</div>
                      </div>
                      <Button size="sm" disabled className="bg-gray-700 text-gray-400 cursor-not-allowed">
                        Coming Soon
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Premium Subscription - Coming Soon */}
                <div className="p-4 bg-gray-800/40 rounded-lg border border-gray-600/30 opacity-60">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg opacity-50">⭐</span>
                        <h4 className="font-bold text-gray-400">Premium Membership</h4>
                        <Badge variant="default" className="bg-gray-600 text-gray-300">$9/month</Badge>
                        <Badge variant="default" className="bg-orange-600 text-white text-xs">Coming Soon</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-1 text-sm text-gray-500">
                        <div>• 20% better conversion rates</div>
                        <div>• Priority support & cashouts</div>
                        <div>• Exclusive high-paying campaigns</div>
                        <div>• Reduced platform fees (2% vs 5%)</div>
                      </div>
                    </div>
                    <Button disabled className="bg-gray-700 text-gray-400 cursor-not-allowed">
                      Coming Soon
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Rewards Store */}
        <div className={user ? "lg:col-span-2" : "lg:col-span-3"}>
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">🏆</span>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">🎁 Growth Arcade Store</h3>
                  <p className="text-purple-300 text-sm">Spend your points on amazing rewards!</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {rewards.length === 0 && !error ? (
                <div className="text-center py-12">
                  <Gift className="h-16 w-16 text-gray-400 mx-auto mb-6" />
                  <div className="text-6xl mb-4">🎮</div>
                  <h4 className="text-xl font-bold text-white mb-2">Epic Rewards Coming Soon!</h4>
                  <p className="text-gray-300">We're preparing legendary rewards for our Growth Arcade champions.</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {rewards.map((reward) => (
                    <div
                      key={reward.id}
                      className="border border-gray-700 rounded-lg p-4 hover:shadow-md transition-all duration-200 bg-gray-800"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-amber-400 to-orange-500 rounded-lg flex items-center justify-center">
                          {reward.imageUrl ? (
                            <img
                              src={reward.imageUrl}
                              alt={reward.title}
                              className="w-8 h-8 rounded"
                            />
                          ) : (
                            <Gift className="h-6 w-6 text-white" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white">
                            {reward.title}
                          </h4>
                          <p className="text-sm text-gray-300 mb-2">
                            {reward.description}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-blue-400">
                              {reward.pointsCost.toLocaleString()} pts
                            </span>
                            {reward.cashValueCents &&
                            reward.cashValueCents > 0 &&
                            isSupabaseConfigured() ? (
                              user ? (
                                <Button
                                  size="sm"
                                  onClick={() => setSelectedReward(reward)}
                                  disabled={
                                    !wallet || wallet.points < reward.pointsCost
                                  }
                                >
                                  Redeem
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  onClick={() => navigate("/auth/signup")}
                                >
                                  Join to Redeem
                                </Button>
                              )
                            ) : (
                              <Button size="sm" disabled>
                                {isSupabaseConfigured()
                                  ? "Coming Soon"
                                  : "Demo Reward"}
                              </Button>
                            )}
                          </div>
                          {!(
                            reward.cashValueCents &&
                            reward.cashValueCents > 0 &&
                            isSupabaseConfigured()
                          ) && (
                            <div className="mt-2">
                              <Badge variant="default" size="sm">
                                {isSupabaseConfigured()
                                  ? "Coming Soon"
                                  : "Demo"}
                              </Badge>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
    </>
  );
}
