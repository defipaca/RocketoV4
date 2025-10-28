import { supabase } from "@rocketo/data";
import { useEffect, useState } from "react";
import { DollarSign, Gift, Trophy, Zap } from "lucide-react";
import { SEOConfigs, SEOHead } from "../../components/SEOHead";
import { useAuth } from "../../contexts/AuthContext";
import { ErrorBoundary } from "../../components/ErrorBoundary";
import { Leaderboard } from "../../components/rewards/Leaderboard";
import { MyRewardsCard } from "../../components/rewards/MyRewardsCard";
import { TierInfo } from "../../components/rewards/TierInfo";
import { Confetti } from "../../components/rewards/Confetti";
import { LoadingState, ErrorState } from "../../components/ui/State";

export function RewardsPage() {
  const { user } = useAuth();
  const [previousPoints, setPreviousPoints] = useState<number | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  // Track points changes for confetti effect
  useEffect(() => {
    if (!user?.id) return;

    try {
      const channel = supabase
        .channel("points-change-tracker")
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "wallets",
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            try {
              const newPoints = payload.new?.points;
              if (newPoints !== undefined && previousPoints !== null && newPoints > previousPoints) {
                console.log("🎉 Points increased! Showing confetti...");
                setShowConfetti(true);
              }
              if (newPoints !== undefined) {
                setPreviousPoints(newPoints);
              }
            } catch (error) {
              console.error("Error processing points change:", error);
            }
          }
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            console.log("✅ Points tracking subscription active");
          } else if (status === 'CHANNEL_ERROR') {
            console.error("❌ Points tracking subscription failed");
          }
        });

      return () => {
        try {
          supabase.removeChannel(channel);
        } catch (error) {
          console.error("Error removing channel:", error);
        }
      };
    } catch (error) {
      console.error("Error setting up points tracking:", error);
    }
  }, [user?.id, previousPoints]);

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-dark flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Please sign in</h1>
          <p className="text-gray-400">You need to be signed in to view your rewards.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-dark">
      <SEOHead
        title="Rewards & Leaderboard | Rocketo"
        description="View your points, track your progress, and see where you rank on the leaderboard. Complete quests to earn more points and climb the ranks!"
        config={SEOConfigs.REWARDS}
      />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Trophy className="h-8 w-8 text-yellow-500" />
            <h1 className="text-4xl font-bold text-white">Rewards & Leaderboard</h1>
          </div>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Track your progress, earn points, and compete with the community. 
            Complete quests to climb the leaderboard and unlock rewards!
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Leaderboard */}
          <div className="lg:col-span-2">
            <ErrorBoundary fallback={
              <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6">
                <p className="text-red-400">Failed to load leaderboard. Please try refreshing the page.</p>
              </div>
            }>
              <Leaderboard currentUserId={user.id} />
            </ErrorBoundary>
          </div>

          {/* Right Column - User Info & Tiers */}
          <div className="space-y-6">
            {/* My Rewards Card */}
            <ErrorBoundary fallback={
              <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6">
                <p className="text-red-400">Failed to load your rewards. Please try refreshing the page.</p>
              </div>
            }>
              <MyRewardsCard currentUserId={user.id} />
            </ErrorBoundary>

            {/* Tier Info */}
            <ErrorBoundary fallback={
              <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6">
                <p className="text-red-400">Failed to load tier information. Please try refreshing the page.</p>
              </div>
            }>
              <TierInfo currentUserId={user.id} />
            </ErrorBoundary>

            {/* Future Cash Quest Teaser */}
            <div className="bg-gradient-to-r from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-lg p-6">
              <div className="flex items-center space-x-3 mb-3">
                <DollarSign className="h-6 w-6 text-green-500" />
                <h3 className="text-lg font-semibold text-green-400">Cash Quests Coming Soon</h3>
              </div>
              <p className="text-gray-300 text-sm mb-4">
                Earn real rewards for approved submissions. Cash quests will launch soon with verified payouts.
              </p>
              <div className="flex items-center space-x-2 text-green-400 text-sm">
                <Gift className="h-4 w-4" />
                <span>Real rewards • Verified payouts • Coming soon</span>
              </div>
            </div>

            {/* How to Earn Points */}
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Zap className="h-5 w-5 text-blue-500" />
                <h3 className="text-lg font-semibold text-white">How to Earn Points</h3>
              </div>
              <div className="space-y-3 text-sm text-gray-300">
                <div className="flex items-start space-x-2">
                  <span className="text-blue-400 font-semibold">1.</span>
                  <span>Complete quests from verified startups</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-blue-400 font-semibold">2.</span>
                  <span>Submit proof of completion</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-blue-400 font-semibold">3.</span>
                  <span>Get approved and earn points instantly</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-blue-400 font-semibold">4.</span>
                  <span>Climb the leaderboard and unlock perks</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Beta Notice */}
        <div className="mt-12 bg-blue-900/20 border border-blue-500/30 rounded-lg p-6 text-center">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <Zap className="h-5 w-5 text-blue-400" />
            <span className="text-blue-400 font-semibold">Beta Mode</span>
          </div>
          <p className="text-gray-300 text-sm">
            You're using Rocketo in beta mode. Points are for leaderboard ranking and future perks. 
            Cash quests and real rewards are launching soon!
          </p>
        </div>
      </div>

      {/* Confetti Effect */}
      <Confetti 
        trigger={showConfetti} 
        onComplete={() => setShowConfetti(false)} 
      />
    </div>
  );
}
