import {
  isSupabaseConfigured,
  rewardsService,
  walletsService,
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
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { WithdrawalModal } from "../../components/WithdrawalModal";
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
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
  const [withdrawalLoading, setWithdrawalLoading] = useState(false);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);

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
      const withdrawalData = await walletsService.getWithdrawals(user.id);

      setWallet(walletData);
      setTransactions(transactionData);
      setWithdrawals(withdrawalData);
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

  const handleWithdrawal = async (amountCents: number) => {
    if (!user || !wallet) return;

    setWithdrawalLoading(true);
    try {
      console.log("💰 Processing withdrawal:", { amountCents });

      const result = await walletsService.createWithdrawal(
        user.id,
        amountCents,
        "Points to cash withdrawal"
      );

      console.log("✅ Withdrawal successful:", result);

      // Show success message with details
      const netAmount = result.netAmountCents / 100;
      const platformFee = result.platformFeeCents / 100;

      alert(
        `Withdrawal successful!\n\n` +
          `Amount requested: $${(amountCents / 100).toFixed(2)}\n` +
          `Platform fee (6%): -$${platformFee.toFixed(2)}\n` +
          `Net amount: $${netAmount.toFixed(2)}\n\n` +
          `Funds will be transferred to your connected account.`
      );

      // Reload wallet data
      await loadWalletData();
    } catch (error: any) {
      console.error("❌ Withdrawal failed:", error);
      alert(`Withdrawal failed: ${error.message}`);
    } finally {
      setWithdrawalLoading(false);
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
            {/* Points to Cash Conversion */}
            {user && (
              <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 hover:border-blue-500/50 mb-6">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                      <DollarSign className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">
                        Points to Cash
                      </h3>
                      <p className="text-blue-300 text-sm">
                        Convert your points to real money
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Direct Cashout - Now Available */}
                    <div className="p-4 bg-gradient-to-r from-blue-900/40 to-purple-900/40 border border-blue-500/50 rounded-lg">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                          <DollarSign className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white">
                            Direct Cashout
                          </h4>
                          <p className="text-sm text-blue-300">
                            Convert points to real money
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3 mb-4">
                        <div className="flex items-center justify-between">
                          <span className="text-white font-medium">
                            Available Points:
                          </span>
                          <span className="text-emerald-400 font-bold">
                            {wallet?.points.toLocaleString() || 0}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-300">Maximum Cash:</span>
                          <span className="text-white">
                            ${((wallet?.points || 0) * 0.94).toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => setShowWithdrawalModal(true)}
                        disabled={
                          !wallet || wallet.points < 1 || withdrawalLoading
                        }
                        className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold rounded-lg transition-all duration-200 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {withdrawalLoading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Processing...
                          </>
                        ) : !wallet || wallet.points < 1 ? (
                          "Minimum 1 point required"
                        ) : (
                          "Withdraw Cash"
                        )}
                      </button>
                    </div>

                    {/* P2P Marketplace - Coming Soon */}
                    <div className="p-4 bg-gray-800/60 rounded-lg border border-gray-600/30 opacity-60">
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingUp className="h-5 w-5 text-green-400" />
                        <h4 className="font-bold text-white">
                          P2P Marketplace
                        </h4>
                        <span className="px-2 py-1 text-xs bg-orange-600 text-white rounded-full">
                          Coming Soon
                        </span>
                      </div>
                      <p className="text-sm text-gray-200 mb-3">
                        Sell to other users at market rates
                      </p>
                      <div className="text-sm text-gray-300">
                        <div className="font-semibold text-green-400 mb-1">
                          Higher conversion rates
                        </div>
                        <div className="text-xs">Community-driven pricing</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Withdrawal History */}
            {user && (
              <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 hover:border-gray-600/60 mb-6">
                <CardHeader>
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <DollarSign
                      className="w-5 h-5"
                      style={{ color: "#83EFAA" }}
                    />
                    Withdrawal History
                  </h3>
                </CardHeader>
                <CardContent className="p-0">
                  {withdrawals.length === 0 ? (
                    <div className="p-6 text-center">
                      <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-300">No withdrawals yet</p>
                      <p className="text-gray-400 text-sm mt-1">
                        Convert your points to cash to see your withdrawal
                        history
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-700">
                      {withdrawals.slice(0, 5).map((withdrawal) => (
                        <div
                          key={withdrawal.id}
                          className="p-4 flex items-center justify-between"
                        >
                          <div className="flex-1">
                            <p className="font-medium text-white text-sm">
                              Withdrawal Request
                            </p>
                            <p className="text-xs text-gray-400">
                              {new Date(
                                withdrawal.created_at
                              ).toLocaleDateString()}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span
                                className={`px-2 py-1 text-xs rounded-full ${
                                  withdrawal.status === "completed"
                                    ? "bg-green-900/30 text-green-400"
                                    : withdrawal.status === "pending"
                                    ? "bg-yellow-900/30 text-yellow-400"
                                    : "bg-red-900/30 text-red-400"
                                }`}
                              >
                                {withdrawal.status}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-white text-sm">
                              ${(withdrawal.net_amount_cents / 100).toFixed(2)}
                            </div>
                            <div className="text-xs text-gray-400">
                              -$
                              {(withdrawal.platform_fee_cents / 100).toFixed(
                                2
                              )}{" "}
                              fee
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Rewards Store */}
            <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 hover:border-gray-600/60">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl flex items-center justify-center">
                    <Gift className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">
                      Rewards Store
                    </h3>
                    <p className="text-emerald-300 text-sm">
                      Redeem your points for amazing rewards!
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {rewards.length === 0 && !error ? (
                  <div>
                    {/* Sample Rewards - Coming Soon */}
                    <div className="mb-8 relative">
                      <div className="mb-4">
                        <h4 className="text-lg font-semibold text-white">
                          Sample Rewards
                        </h4>
                      </div>
                      <p className="text-gray-300 text-sm mb-6">
                        Here's a preview of the amazing rewards you'll be able
                        to redeem with your points:
                      </p>

                      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 relative">
                        {/* Coming Soon Overlay */}
                        <div className="absolute inset-0 bg-gray-900/30 backdrop-blur-sm rounded-xl flex items-center justify-center z-10">
                          <div className="text-center">
                            <Gift className="h-12 w-12 text-emerald-400 mx-auto mb-2" />
                            <div className="text-xl font-bold text-white mb-1">
                              Coming Soon
                            </div>
                            <div className="text-sm text-gray-300">
                              Rewards store launching soon
                            </div>
                          </div>
                        </div>

                        {getSampleRewards().map((reward) => (
                          <div
                            key={reward.id}
                            className="border border-gray-700/50 rounded-xl p-4 bg-gray-800/60"
                          >
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-10 h-10 bg-gradient-to-r from-amber-400 to-orange-500 rounded-lg flex items-center justify-center">
                                {reward.title.includes("Amazon") && (
                                  <ShoppingBag className="h-5 w-5 text-white" />
                                )}
                                {reward.title.includes("Starbucks") && (
                                  <Coffee className="h-5 w-5 text-white" />
                                )}
                                {reward.title.includes("Netflix") && (
                                  <CreditCard className="h-5 w-5 text-white" />
                                )}
                                {reward.title.includes("Spotify") && (
                                  <Music className="h-5 w-5 text-white" />
                                )}
                                {reward.title.includes("Uber") && (
                                  <Plane className="h-5 w-5 text-white" />
                                )}
                                {reward.title.includes("Steam") && (
                                  <Gamepad2 className="h-5 w-5 text-white" />
                                )}
                              </div>
                              <div className="flex-1">
                                <h5 className="font-semibold text-white text-sm">
                                  {reward.title}
                                </h5>
                                <p className="text-xs text-gray-300">
                                  {reward.description}
                                </p>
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
                    <div className="text-center py-8 bg-gradient-to-r from-emerald-900/20 to-cyan-900/20 rounded-xl border border-emerald-500/30">
                      <Gift className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
                      <h4 className="text-xl font-bold text-white mb-2">
                        Rewards Store Coming Soon!
                      </h4>
                      <p className="text-gray-300 mb-4">
                        We're preparing an amazing selection of rewards for you
                        to redeem with your points.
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
                                <button
                                  onClick={() => setSelectedReward(reward)}
                                  disabled={
                                    !wallet || wallet.points < reward.pointsCost
                                  }
                                  className="px-4 py-2 text-sm font-semibold text-white transition-all duration-200 rounded-lg border disabled:opacity-50 disabled:cursor-not-allowed"
                                  style={{
                                    backgroundColor: "rgba(0, 255, 136, 0.1)",
                                    borderColor: "rgba(0, 255, 136, 0.3)",
                                    color: "#83EFAA",
                                  }}
                                  onMouseEnter={(e) => {
                                    if (!e.currentTarget.disabled) {
                                      e.currentTarget.style.backgroundColor =
                                        "rgba(0, 255, 136, 0.2)";
                                      e.currentTarget.style.borderColor =
                                        "rgba(0, 255, 136, 0.5)";
                                    }
                                  }}
                                  onMouseLeave={(e) => {
                                    if (!e.currentTarget.disabled) {
                                      e.currentTarget.style.backgroundColor =
                                        "rgba(0, 255, 136, 0.1)";
                                      e.currentTarget.style.borderColor =
                                        "rgba(0, 255, 136, 0.3)";
                                    }
                                  }}
                                >
                                  Redeem
                                </button>
                              ) : (
                                <button
                                  onClick={() => navigate("/auth/signup")}
                                  className="px-4 py-2 text-sm font-semibold text-white transition-all duration-200 rounded-lg border"
                                  style={{
                                    backgroundColor: "rgba(0, 255, 136, 0.1)",
                                    borderColor: "rgba(0, 255, 136, 0.3)",
                                    color: "#83EFAA",
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor =
                                      "rgba(0, 255, 136, 0.2)";
                                    e.currentTarget.style.borderColor =
                                      "rgba(0, 255, 136, 0.5)";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor =
                                      "rgba(0, 255, 136, 0.1)";
                                    e.currentTarget.style.borderColor =
                                      "rgba(0, 255, 136, 0.3)";
                                  }}
                                >
                                  Join to Redeem
                                </button>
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

        {/* Withdrawal Modal */}
        {wallet && (
          <WithdrawalModal
            isOpen={showWithdrawalModal}
            onClose={() => setShowWithdrawalModal(false)}
            onWithdraw={handleWithdrawal}
            availablePoints={wallet.points}
            loading={withdrawalLoading}
          />
        )}
      </div>
    </div>
  );
}
