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
  useNotificationContext,
} from "@rocketo/ui";
import {
  Award,
  Clock,
  CreditCard,
  DollarSign,
  Gift,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function WalletPageClean() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showError, showSuccess } = useNotificationContext();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [userProfile] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);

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
      showError("Redemption Failed", error.message);
    }
  };

  const handleWithdrawCash = async () => {
    if (!user || !wallet || wallet.cashCents <= 0) return;

    // Check minimum withdrawal requirement
    if (wallet.cashCents < 5000) {
      showError(
        "Minimum Required",
        "You need at least $50.00 to make a withdrawal."
      );
      return;
    }

    try {
      setWithdrawing(true);

      // Calculate withdrawal amount (after 8% fee)
      const totalAmount = wallet.cashCents;
      const platformFeeAmount = Math.round(totalAmount * 0.08);
      const withdrawalAmount = totalAmount - platformFeeAmount;

      // Create withdrawal request
      const response = await fetch("/api/stripe/create-withdrawal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: withdrawalAmount, // Amount in cents after fee
          userId: user.id,
          description: `Cash withdrawal - ${(withdrawalAmount / 100).toFixed(
            2
          )} USD`,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create withdrawal");
      }

      const { success, message } = await response.json();

      if (success) {
        // Show success message and refresh wallet data
        showSuccess("Withdrawal Successful!", message);
        await loadWalletData(); // Refresh wallet data
      } else {
        throw new Error("Failed to process withdrawal");
      }
    } catch (error: any) {
      console.error("Withdrawal failed:", error);
      showError("Withdrawal Failed", error.message);
    } finally {
      setWithdrawing(false);
    }
  };

  const getSampleRewards = (): Reward[] => [
    {
      id: "sample-1",
      title: "Rocketo T-Shirt",
      description: "Premium quality branded t-shirt",
      pointsCost: 1500,
      cashValueCents: 0,
      imageUrl:
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop&crop=center",
      isActive: true,
      stockQuantity: 50,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "sample-2",
      title: "Rocketo Cap",
      description: "Stylish branded baseball cap",
      pointsCost: 800,
      cashValueCents: 0,
      imageUrl:
        "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=400&h=400&fit=crop&crop=center",
      isActive: true,
      stockQuantity: 100,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "sample-3",
      title: "Rocketo Hoodie",
      description: "Comfortable branded hoodie",
      pointsCost: 2500,
      cashValueCents: 0,
      imageUrl:
        "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop&crop=center",
      isActive: true,
      stockQuantity: 30,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "sample-4",
      title: "Rocketo Mug",
      description: "Ceramic coffee mug with logo",
      pointsCost: 600,
      cashValueCents: 0,
      imageUrl:
        "https://images.unsplash.com/photo-1514228742587-6b1558fcf93a?w=400&h=400&fit=crop&crop=center",
      isActive: true,
      stockQuantity: 40,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "sample-5",
      title: "Rocketo Stickers",
      description: "Pack of 10 premium stickers",
      pointsCost: 300,
      cashValueCents: 0,
      imageUrl:
        "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop&crop=center",
      isActive: true,
      stockQuantity: 25,
      createdAt: new Date("2024-01-01"),
    },
    {
      id: "sample-6",
      title: "Rocketo Tote Bag",
      description: "Eco-friendly canvas tote bag",
      pointsCost: 1200,
      cashValueCents: 0,
      imageUrl:
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center",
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

              {/* Cash Wallet */}
              <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 hover:border-yellow-500/50">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
                      <DollarSign className="h-8 w-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="text-3xl font-bold text-yellow-400 mb-1">
                        ${((wallet?.cashCents || 0) / 100).toFixed(2)}
                      </div>
                      <div className="text-sm text-yellow-300 font-semibold">
                        Available Cash
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-yellow-900/30 rounded-lg px-3 py-2">
                      <span className="text-yellow-300 font-medium flex items-center gap-2">
                        <DollarSign className="h-4 w-4" />
                        Withdrawable:
                      </span>
                      <span className="font-bold text-yellow-400">
                        ${(((wallet?.cashCents || 0) / 100) * 0.92).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between bg-yellow-900/30 rounded-lg px-3 py-2">
                      <span className="text-yellow-300 font-medium flex items-center gap-2">
                        <CreditCard className="h-4 w-4" />
                        Platform Fee:
                      </span>
                      <span className="font-bold text-yellow-400">8%</span>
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
                      {transactions.slice(0, 5).map((transaction) => {
                        const hasCash = !!(
                          transaction.cashCents && transaction.cashCents > 0
                        );
                        return (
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
                                hasCash
                                  ? transaction.type === "credit"
                                    ? "text-yellow-400"
                                    : "text-red-400"
                                  : transaction.type === "credit"
                                  ? "text-emerald-400"
                                  : "text-red-400"
                              }`}
                            >
                              {transaction.type === "credit" ? "+" : "-"}
                              {hasCash
                                ? `$${(
                                    (transaction.cashCents || 0) / 100
                                  ).toFixed(2)}`
                                : transaction.points}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Main Content */}
          <div className={user ? "lg:col-span-2" : "lg:col-span-3"}>
            {/* Cash Withdrawal */}
            {user && wallet && (
              <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 hover:border-yellow-500/50 mb-6">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
                      <DollarSign className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">
                        Cash Withdrawal
                      </h3>
                      <p className="text-yellow-300 text-sm">
                        Withdraw your cash to your bank account
                      </p>
                    </div>
                  </div>

                  {wallet.cashCents >= 5000 ? (
                    <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4 mb-6">
                      <div className="flex items-center gap-2 mb-2">
                        <CreditCard className="h-5 w-5 text-yellow-400" />
                        <span className="font-semibold text-yellow-300">
                          Withdrawal Details
                        </span>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-yellow-200">
                            Available Cash:
                          </span>
                          <span className="font-bold text-yellow-400 ml-2">
                            ${(wallet.cashCents / 100).toFixed(2)}
                          </span>
                        </div>
                        <div>
                          <span className="text-yellow-200">
                            Platform Fee (8%):
                          </span>
                          <span className="font-bold text-yellow-400 ml-2">
                            ${((wallet.cashCents / 100) * 0.08).toFixed(2)}
                          </span>
                        </div>
                        <div>
                          <span className="text-yellow-200">
                            You'll Receive:
                          </span>
                          <span className="font-bold text-yellow-400 ml-2">
                            ${((wallet.cashCents / 100) * 0.92).toFixed(2)}
                          </span>
                        </div>
                        <div>
                          <span className="text-yellow-200">
                            Processing Time:
                          </span>
                          <span className="font-bold text-yellow-400 ml-2">
                            1-3 business days
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-800/60 border border-gray-600/30 rounded-lg p-4 mb-6">
                      <div className="flex items-center gap-2 mb-2">
                        <CreditCard className="h-5 w-5 text-gray-400" />
                        <span className="font-semibold text-gray-300">
                          Minimum Withdrawal Required
                        </span>
                      </div>
                      <div className="text-sm text-gray-300">
                        <div className="mb-2">
                          <span className="text-gray-200">
                            Current Balance:
                          </span>
                          <span className="font-bold text-gray-400 ml-2">
                            ${(wallet.cashCents / 100).toFixed(2)}
                          </span>
                        </div>
                        <div className="mb-2">
                          <span className="text-gray-200">
                            Minimum Required:
                          </span>
                          <span className="font-bold text-gray-400 ml-2">
                            $50.00
                          </span>
                        </div>
                        <div className="text-xs text-gray-400">
                          Complete more quests to reach the minimum withdrawal
                          amount!
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => handleWithdrawCash()}
                    disabled={withdrawing || wallet.cashCents < 5000}
                    className={`w-full font-bold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                      wallet.cashCents >= 5000
                        ? "bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white"
                        : "bg-gray-600 text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    {withdrawing ? (
                      <>
                        <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                        Processing...
                      </>
                    ) : wallet.cashCents >= 5000 ? (
                      <>
                        <CreditCard className="h-5 w-5" />
                        Withdraw ${((wallet.cashCents / 100) * 0.92).toFixed(
                          2
                        )}{" "}
                        to Bank
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-5 w-5" />
                        Minimum $50 Required for Withdrawal
                      </>
                    )}
                  </button>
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
                      DigiMerch Store
                    </h3>
                    <p className="text-emerald-300 text-sm">
                      Redeem your points for digital rewards, gift cards, and
                      subscriptions!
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
                            <div className="flex items-center justify-center gap-2 mb-3">
                              <span className="text-2xl">👕</span>
                              <span className="text-2xl">🧢</span>
                              <span className="text-2xl">🎁</span>
                            </div>
                            <div className="text-xl font-bold text-white mb-1">
                              Coming Soon
                            </div>
                            <div className="text-sm text-gray-300">
                              T-shirts, caps & merchandise store launching soon
                            </div>
                          </div>
                        </div>

                        {getSampleRewards().map((reward) => (
                          <div
                            key={reward.id}
                            className="border border-gray-700/50 rounded-xl p-4 bg-gray-800/60"
                          >
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-10 h-10 rounded-lg flex items-center justify-center">
                                {reward.title.includes("T-Shirt") && (
                                  <span className="text-lg">👕</span>
                                )}
                                {reward.title.includes("Cap") && (
                                  <span className="text-lg">🧢</span>
                                )}
                                {reward.title.includes("Hoodie") && (
                                  <span className="text-lg">👔</span>
                                )}
                                {reward.title.includes("Mug") && (
                                  <span className="text-lg">☕</span>
                                )}
                                {reward.title.includes("Stickers") && (
                                  <span className="text-lg">🏷️</span>
                                )}
                                {reward.title.includes("Tote Bag") && (
                                  <span className="text-lg">👜</span>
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
      </div>
    </div>
  );
}
