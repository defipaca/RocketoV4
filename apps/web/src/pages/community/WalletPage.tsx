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
import { Clock, Gift, Wallet as WalletIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function WalletPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWalletData();
  }, [user]);

  const loadWalletData = async () => {
    console.log("Loading wallet data...", { user: user?.id });
    console.log("Supabase configured:", isSupabaseConfigured());

    try {
      if (!isSupabaseConfigured()) {
        // Use demo data when Supabase is not configured
        setRewards(getDemoRewards());
        setError(null);
        setLoading(false);
        return;
      }

      const rewardData = await rewardsService.listRewards(true);
      console.log("Fetched rewards:", rewardData);
      setRewards(rewardData);

      if (user) {
        // For now, skip Supabase calls since we're using Clerk IDs instead of UUIDs
        console.log(
          "WalletPage: Skipping Supabase calls - using Clerk authentication"
        );
        // const [walletData, transactionData] = await Promise.all([
        //   walletsService.getWallet(user.id),
        //   walletsService.getTransactions(user.id, 20),
        //   profilesService.getUserProfile(user.id),
        // ]);
        // console.log('Fetched wallet data:', walletData);
        // console.log('Fetched transactions:', transactionData);
        // setWallet(walletData);
        // setTransactions(transactionData);
        // setUserProfile(transactionData[2] as any); // Fix type issue
      }
      setError(null);
    } catch (error) {
      console.error("Failed to load wallet data:", error);
      setError(
        error instanceof Error ? error.message : "Failed to load wallet data"
      );
      setRewards(getDemoRewards()); // Fallback to demo data
    } finally {
      setLoading(false);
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
                {getDemoRewards().map((reward) => (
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

  // Show configuration message if not configured
  if (!isSupabaseConfigured() && rewards.length === 0) {
    setRewards(getDemoRewards());
  }

  return (
    <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-900 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">
          {user ? "My Wallet" : "Available Rewards"}
        </h1>
        <p className="text-gray-300 mt-1">
          {user
            ? "Manage your points and redeem rewards"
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
                Complete missions from verified startups and redeem your points
                for these amazing rewards.
              </p>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => navigate("/auth/signup")}>
                Join Community
              </Button>
              <Button variant="outline" onClick={() => navigate("/browse")}>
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
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                    {user.email.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-white">{user.email}</div>
                    <div className="text-sm text-gray-300">
                      Community Member
                    </div>
                  </div>
                  {userProfile?.ogBadge && <OgBadge size="sm" />}
                </div>

                {userProfile?.ogBadge && (
                  <div className="bg-gradient-to-r from-amber-900/30 to-orange-900/30 border border-amber-700 rounded-lg p-3">
                    <p className="text-xs text-amber-200">
                      🎖 You've earned the Rocketo OG Badge! Early members get
                      future perks like priority access to top-paying missions
                      and higher multipliers.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-lg flex items-center justify-center">
                    <WalletIcon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white">
                      {wallet?.points.toLocaleString() || 0}
                    </div>
                    <div className="text-sm text-gray-300">
                      Available Points
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Lifetime Earned:</span>
                    <span className="font-semibold text-white">
                      {wallet?.lifetimePoints.toLocaleString() || 0} pts
                    </span>
                  </div>
                  {wallet && wallet.cashCents > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">Cash Balance:</span>
                      <span className="font-semibold text-white">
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

        {/* Rewards Catalog */}
        <div className={user ? "lg:col-span-2" : "lg:col-span-3"}>
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-white">
                Available Rewards
              </h3>
            </CardHeader>
            <CardContent>
              {rewards.length === 0 && !error ? (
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
  );
}
