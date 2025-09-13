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
import { 
  Clock, 
  Gift, 
  CreditCard, 
  ShoppingBag, 
  Coffee, 
  Gamepad2,
  Music,
  Plane,
  Star,
  Zap,
  DollarSign,
  TrendingUp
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
      setError(`Failed to load wallet data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }

    // Load rewards
    try {
      if (isSupabaseConfigured()) {
        const rewardsData = await rewardsService.listRewards();
        setRewards(rewardsData);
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
    <div className="w-full min-h-screen bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          {user ? "💎 My Rewards" : "🏆 Available Rewards"}
        </h1>
        <p className="text-gray-300">
          {user
            ? "Your points can be converted to rewards and cash!"
            : "See what you can earn by joining our community"}
        </p>
      </div>

      {/* Join CTA for non-users */}
      {!user && (
        <div className="bg-gradient-to-r from-emerald-900/30 to-teal-900/30 border border-emerald-700/50 rounded-xl p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Start Earning Points Today!
              </h3>
              <p className="text-gray-300">
                Complete quests from verified startups and redeem your points for amazing rewards.
              </p>
            </div>
            <div className="flex gap-3">
              <Button 
                onClick={() => navigate("/auth/signup")}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-6 py-3 rounded-lg font-semibold"
              >
                Join Community
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate("/browse")}
                className="border border-gray-600 hover:border-emerald-500 text-white hover:text-emerald-400 px-6 py-3 rounded-lg font-semibold"
              >
                Browse Quests
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/20 border border-red-700/50 rounded-xl p-4 mb-8">
          <h3 className="text-red-300 font-medium mb-2">Error Loading Data</h3>
          <p className="text-red-200 text-sm">{error}</p>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Wallet Overview - Only for logged in users */}
        {user && (
          <div className="lg:col-span-1 space-y-6">
            {/* User Profile Card */}
            <Card className="bg-gradient-to-br from-purple-900/30 to-pink-900/30 border border-purple-500/30">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="relative">
                    <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold text-xl">
                      {user?.email?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-2 border-gray-900 flex items-center justify-center text-xs font-bold">
                      {Math.floor(((wallet?.points ?? 0) / 1000) + 1)}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-white text-lg">
                      {user?.email?.split('@')[0] || 'User'}
                    </div>
                    <div className="text-sm text-purple-300 font-medium">
                      Level {Math.floor(((wallet?.points ?? 0) / 1000) + 1)} Player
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
                      <div className="text-2xl">🏆</div>
                      <div className="font-bold text-amber-300">OG STATUS</div>
                    </div>
                    <p className="text-xs text-amber-200">
                      Early member benefits: priority access to high-paying quests and exclusive rewards!
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Points Wallet */}
            <Card className="bg-gradient-to-br from-emerald-900/30 to-teal-900/30 border border-emerald-500/30">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center">
                    <div className="text-2xl">💎</div>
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
                      {Math.floor(((wallet?.lifetimePoints ?? 0) / 1000) + 1)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Transactions */}
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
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
          {/* Points to Cash Conversion */}
          {user && (
            <Card className="bg-gradient-to-r from-blue-900/30 to-cyan-900/30 border border-blue-500/30 mb-6">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Points to Cash</h3>
                    <p className="text-blue-300 text-sm">Convert your points to real money</p>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4 relative">
                  {/* Coming Soon Overlay */}
                  <div className="absolute inset-0 bg-gray-900/30 backdrop-blur-sm rounded-lg flex items-center justify-center z-10">
                    <div className="text-center">
                      <div className="text-4xl mb-2">🚀</div>
                      <div className="text-xl font-bold text-white mb-1">Coming Soon</div>
                      <div className="text-sm text-gray-300">Points to cash conversion</div>
                    </div>
                  </div>

                  {/* Direct Cashout */}
                  <div className="p-4 bg-gray-800/60 rounded-lg border border-gray-600/30">
                    <div className="flex items-center gap-2 mb-3">
                      <Zap className="h-5 w-5 text-yellow-400" />
                      <h4 className="font-bold text-white">Direct Cashout</h4>
                    </div>
                    <p className="text-sm text-gray-200 mb-3">Instant bank transfer</p>
                    <div className="text-sm text-gray-300">
                      <div className="font-semibold text-yellow-400 mb-1">Convert points to cash</div>
                      <div className="text-xs">Instant, guaranteed rate</div>
                    </div>
                  </div>

                  {/* P2P Marketplace */}
                  <div className="p-4 bg-gray-800/60 rounded-lg border border-gray-600/30">
                    <div className="flex items-center gap-2 mb-3">
                      <TrendingUp className="h-5 w-5 text-green-400" />
                      <h4 className="font-bold text-white">P2P Marketplace</h4>
                    </div>
                    <p className="text-sm text-gray-200 mb-3">Sell to other users at market rates</p>
                    <div className="text-sm text-gray-300">
                      <div className="font-semibold text-green-400 mb-1">Higher conversion rates</div>
                      <div className="text-xs">Community-driven pricing</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Rewards Store */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <Gift className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Rewards Store</h3>
                  <p className="text-purple-300 text-sm">Redeem your points for amazing rewards!</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {rewards.length === 0 && !error ? (
                <div>
                  {/* Sample Rewards - Coming Soon */}
                  <div className="mb-8 relative">
                    <div className="mb-4">
                      <h4 className="text-lg font-semibold text-white">Sample Rewards</h4>
                    </div>
                    <p className="text-gray-300 text-sm mb-6">
                      Here's a preview of the amazing rewards you'll be able to redeem with your points:
                    </p>
                    
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 relative">
                      {/* Coming Soon Overlay */}
                      <div className="absolute inset-0 bg-gray-900/30 backdrop-blur-sm rounded-xl flex items-center justify-center z-10">
                        <div className="text-center">
                          <div className="text-4xl mb-2">🎁</div>
                          <div className="text-xl font-bold text-white mb-1">Coming Soon</div>
                          <div className="text-sm text-gray-300">Rewards store launching soon</div>
                        </div>
                      </div>

                      {getSampleRewards().map((reward) => (
                        <div
                          key={reward.id}
                          className="border border-gray-700/50 rounded-xl p-4 bg-gray-800/60"
                        >
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-amber-400 to-orange-500 rounded-lg flex items-center justify-center">
                              {reward.title.includes('Amazon') && <ShoppingBag className="h-5 w-5 text-white" />}
                              {reward.title.includes('Starbucks') && <Coffee className="h-5 w-5 text-white" />}
                              {reward.title.includes('Netflix') && <CreditCard className="h-5 w-5 text-white" />}
                              {reward.title.includes('Spotify') && <Music className="h-5 w-5 text-white" />}
                              {reward.title.includes('Uber') && <Plane className="h-5 w-5 text-white" />}
                              {reward.title.includes('Steam') && <Gamepad2 className="h-5 w-5 text-white" />}
                            </div>
                            <div className="flex-1">
                              <h5 className="font-semibold text-white text-sm">{reward.title}</h5>
                              <p className="text-xs text-gray-300">{reward.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-emerald-400 text-sm">
                              {reward.pointsCost.toLocaleString()} pts
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Coming Soon Message */}
                  <div className="text-center py-8 bg-gradient-to-r from-purple-900/20 to-pink-900/20 rounded-xl border border-purple-500/30">
                    <div className="text-4xl mb-4">🎁</div>
                    <h4 className="text-xl font-bold text-white mb-2">Rewards Store Coming Soon!</h4>
                    <p className="text-gray-300 mb-4">
                      We're preparing an amazing selection of rewards for you to redeem with your points.
                    </p>
                    <div className="text-sm text-gray-400">
                      <p>• Gift cards for popular stores</p>
                      <p>• Subscription services</p>
                      <p>• Exclusive discounts</p>
                      <p>• And much more!</p>
                    </div>
                  </div>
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
                            {user ? (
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
                            )}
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
