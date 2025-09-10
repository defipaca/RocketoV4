import {
  campaignsService,
  isSupabaseConfigured,
  metricsService,
} from "@rocketo/data";
import type { Campaign, SiteStats } from "@rocketo/domain";
import { Button, QuestCard } from "@rocketo/ui";
import {
  ArrowRight,
  Award,
  Building,
  CheckCircle,
  Gift,
  Monitor,
  Rocket,
  Shield,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

interface QuestData {
  id: string;
  title: string;
  startupName: string;
  actionsRequired: number;
  rewardPoints: number;
  spotsLeft: number;
  endsIn: string;
  difficulty: "Easy" | "Medium" | "Hard";
  platform: string;
  category: string;
}

export function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [stats, setStats] = useState<SiteStats | null>(null);
  const [, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "platform" | "difficulty" | "rewards"
  >("all");

  useEffect(() => {
    loadLandingData();
  }, []);

  const loadLandingData = async () => {
    try {
      if (isSupabaseConfigured()) {
        const [campaignData, statsData] = await Promise.all([
          campaignsService.listPublished({ limit: 6 }),
          metricsService.getSiteStats(),
        ]);
        setCampaigns(campaignData);
        setStats(statsData);
      } else {
        // Use demo data when Supabase is not configured
        setCampaigns([]);
        setStats({
          totalMembers: 1250,
          activeCampaigns: 23,
          verifiedStartups: 45,
          totalRewardsPaid: 125000,
        });
      }
    } catch (error) {
      console.error("Failed to load landing data:", error);
      // Fallback to demo data on any error
      setCampaigns([]);
      setStats({
        totalMembers: 1250,
        activeCampaigns: 23,
        verifiedStartups: 45,
        totalRewardsPaid: 125000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStartupCTA = () => {
    if (
      user &&
      (user.role === "startup_unverified" || user.role === "startup_verified")
    ) {
      navigate("/startup");
    } else {
      navigate("/auth/signup");
    }
  };

  const handleCommunityCTA = () => {
    if (user && user.role === "community") {
      navigate("/community");
    } else {
      navigate("/browse");
    }
  };

  const getDemoQuests = (): QuestData[] => [
    {
      id: "1",
      title: "Test Our AI Writing Assistant",
      startupName: "WriteAI",
      actionsRequired: 3,
      rewardPoints: 750,
      spotsLeft: 47,
      endsIn: "2 days",
      difficulty: "Easy",
      platform: "Web",
      category: "Product Testing",
    },
    {
      id: "2",
      title: "Social Media Challenge",
      startupName: "SocialBoost",
      actionsRequired: 2,
      rewardPoints: 500,
      spotsLeft: 23,
      endsIn: "5 hours",
      difficulty: "Easy",
      platform: "Twitter",
      category: "Social",
    },
    {
      id: "3",
      title: "Beta Test Mobile App",
      startupName: "MobileFirst",
      actionsRequired: 5,
      rewardPoints: 1200,
      spotsLeft: 12,
      endsIn: "1 week",
      difficulty: "Medium",
      platform: "Mobile",
      category: "Beta Testing",
    },
    {
      id: "4",
      title: "Content Creation Contest",
      startupName: "ContentHub",
      actionsRequired: 4,
      rewardPoints: 2000,
      spotsLeft: 8,
      endsIn: "3 days",
      difficulty: "Hard",
      platform: "Multi",
      category: "Creative",
    },
    {
      id: "5",
      title: "User Survey & Feedback",
      startupName: "FeedbackPro",
      actionsRequired: 1,
      rewardPoints: 300,
      spotsLeft: 156,
      endsIn: "1 day",
      difficulty: "Easy",
      platform: "Web",
      category: "Research",
    },
    {
      id: "6",
      title: "Referral Program Launch",
      startupName: "ReferralMax",
      actionsRequired: 3,
      rewardPoints: 1500,
      spotsLeft: 34,
      endsIn: "4 days",
      difficulty: "Medium",
      platform: "Multi",
      category: "Referral",
    },
    {
      id: "7",
      title: "Voice Assistant Testing",
      startupName: "VoiceAI",
      actionsRequired: 2,
      rewardPoints: 800,
      spotsLeft: 67,
      endsIn: "6 days",
      difficulty: "Easy",
      platform: "Mobile",
      category: "Product Testing",
    },
    {
      id: "8",
      title: "Crypto Wallet Review",
      startupName: "CryptoVault",
      actionsRequired: 4,
      rewardPoints: 2000,
      spotsLeft: 15,
      endsIn: "2 days",
      difficulty: "Hard",
      platform: "Web",
      category: "Finance",
    },
    {
      id: "9",
      title: "Fitness App Challenge",
      startupName: "FitTracker",
      actionsRequired: 1,
      rewardPoints: 400,
      spotsLeft: 89,
      endsIn: "1 week",
      difficulty: "Easy",
      platform: "Mobile",
      category: "Health",
    },
    {
      id: "10",
      title: "E-commerce Platform Test",
      startupName: "ShopEasy",
      actionsRequired: 5,
      rewardPoints: 1800,
      spotsLeft: 22,
      endsIn: "3 days",
      difficulty: "Medium",
      platform: "Web",
      category: "E-commerce",
    },
    {
      id: "11",
      title: "Video Creation Contest",
      startupName: "VideoPro",
      actionsRequired: 3,
      rewardPoints: 2500,
      spotsLeft: 8,
      endsIn: "5 days",
      difficulty: "Hard",
      platform: "Multi",
      category: "Creative",
    },
  ];

  const questsToShow =
    campaigns.length > 0
      ? campaigns.map((campaign) => ({
          id: campaign.id,
          title: campaign.title,
          startupName: "Verified Startup",
          actionsRequired: 3,
          rewardPoints: campaign.budgetPoints,
          spotsLeft: Math.floor(Math.random() * 100) + 10,
          endsIn: "3 days",
          difficulty: "Medium" as const,
          platform: "Web",
          category: "Growth",
        }))
      : getDemoQuests();

  const handleViewQuest = (questId: string) => {
    if (user) {
      navigate(`/community/quest/${questId}`);
    } else {
      navigate(`/browse/quest/${questId}`);
    }
  };

  const handleJoinQuest = (_questId: string) => {
    navigate("/auth/signup");
  };

  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black transition-all duration-500">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 lg:py-36 transition-all duration-700 ease-in-out">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-500/30 to-purple-500/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-emerald-500/30 to-blue-500/30 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm rounded-full border border-gray-700 mb-8 transition-all duration-500 hover:bg-gray-800/90 hover:border-gray-600">
              <Sparkles className="h-4 w-4 text-blue-400 animate-pulse" />
              <span className="text-sm font-medium text-gray-300">
                Join 1000+ startups already growing
              </span>
            </div>

            <h1 className="text-6xl lg:text-8xl font-bold text-white mb-8 leading-tight">
              Turn traction into a{" "}
              <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent relative">
                game
                <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-yellow-400 animate-pulse" />
              </span>
            </h1>
            <p className="text-xl lg:text-2xl text-gray-300 max-w-3xl mx-auto mb-12 leading-relaxed">
              Startups launch quests. Communities complete them and get
              rewarded.{" "}
              <span className="font-semibold text-white">Everyone wins.</span>
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center mb-20">
              <Button
                size="lg"
                onClick={handleStartupCTA}
                className="text-lg px-10 py-5 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 rounded-2xl font-semibold"
              >
                <Rocket className="h-6 w-6 mr-3" />
                Start Free
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleCommunityCTA}
                className="text-lg px-10 py-5 border-2 border-gray-500 hover:border-blue-400 hover:bg-gray-800/60 backdrop-blur-sm text-white hover:text-white transition-all duration-300 transform hover:scale-105 rounded-2xl font-semibold shadow-lg hover:shadow-xl"
              >
                <Users className="h-6 w-6 mr-3" />
                Join as Community
              </Button>
            </div>

            {/* Stats Bar */}
            {stats && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
                <div className="text-center p-6 bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/80 transition-all duration-300">
                  <div className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-blue-500 bg-clip-text text-transparent mb-2">
                    {stats.totalMembers.toLocaleString()}
                  </div>
                  <div className="text-sm font-medium text-gray-300">
                    Community Members
                  </div>
                </div>
                <div className="text-center p-6 bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/80 transition-all duration-300">
                  <div className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-emerald-500 bg-clip-text text-transparent mb-2">
                    {stats.activeCampaigns}
                  </div>
                  <div className="text-sm font-medium text-gray-300">
                    Active Quests
                  </div>
                </div>
                <div className="text-center p-6 bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/80 transition-all duration-300">
                  <div className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-purple-500 bg-clip-text text-transparent mb-2">
                    {stats.verifiedStartups}
                  </div>
                  <div className="text-sm font-medium text-gray-300">
                    Verified Startups
                  </div>
                </div>
                <div className="text-center p-6 bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/80 transition-all duration-300">
                  <div className="text-4xl font-bold bg-gradient-to-r from-amber-400 to-amber-500 bg-clip-text text-transparent mb-2">
                    ${(stats.totalRewardsPaid / 100).toLocaleString()}
                  </div>
                  <div className="text-sm font-medium text-gray-300">
                    Rewards Paid
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Live Quests Section */}
      <section className="relative overflow-hidden py-24 lg:py-36 transition-all duration-700 ease-in-out">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-500/30 to-purple-500/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-emerald-500/30 to-blue-500/30 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm rounded-full border border-gray-700 mb-8 transition-all duration-500 hover:bg-gray-800/90 hover:border-gray-600">
              <Target className="h-4 w-4 text-blue-400 animate-pulse" />
              <span className="text-sm font-medium text-gray-300">
                Live Now
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-8 leading-tight">
              Live{" "}
              <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent relative">
                Quests
                <Sparkles className="absolute -top-2 -right-2 h-5 w-5 text-yellow-400 animate-pulse" />
              </span>
            </h2>
            <p className="text-xl lg:text-2xl text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed">
              Join thousands completing missions from verified startups{" "}
              <span className="font-semibold text-white">
                and earn rewards.
              </span>
            </p>

            {/* Additional Features */}
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
              <div className="text-center p-6 bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/60 transition-all duration-300">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Instant Rewards
                </h3>
                <p className="text-sm text-gray-300">
                  Get points immediately after completing tasks
                </p>
              </div>
              <div className="text-center p-6 bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/60 transition-all duration-300">
                <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Verified Startups
                </h3>
                <p className="text-sm text-gray-300">
                  Work with trusted and verified companies
                </p>
              </div>
              <div className="text-center p-6 bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/60 transition-all duration-300">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Community Driven
                </h3>
                <p className="text-sm text-gray-300">
                  Join a growing community of builders
                </p>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap justify-center gap-4 mb-16">
            {[
              {
                key: "all",
                label: "All Quests",
                icon: TrendingUp,
                color: "blue",
              },
              {
                key: "platform",
                label: "Platform",
                icon: Monitor,
                color: "purple",
              },
              {
                key: "difficulty",
                label: "Difficulty",
                icon: Star,
                color: "emerald",
              },
              { key: "rewards", label: "Rewards", icon: Award, color: "amber" },
            ].map(({ key, label, icon: Icon, color }) => (
              <button
                key={key}
                onClick={() => setSelectedFilter(key as any)}
                className={`flex items-center gap-3 px-6 py-3 rounded-2xl transition-all duration-300 font-semibold backdrop-blur-sm ${
                  selectedFilter === key
                    ? `bg-gradient-to-r from-${color}-500 to-${color}-600 text-white shadow-xl transform scale-105 border border-${color}-400/50`
                    : "bg-gray-800/60 backdrop-blur-sm text-gray-300 hover:bg-gray-800/80 hover:text-white border border-gray-700/50 hover:border-gray-600"
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </button>
            ))}
          </div>

          {/* Quest Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {questsToShow.map((quest) => (
              <QuestCard
                key={quest.id}
                {...quest}
                onViewDetails={handleViewQuest}
                onJoin={handleJoinQuest}
                showJoinButton={!user}
              />
            ))}
          </div>

          <div className="text-center">
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate("/browse")}
              className="px-10 text-white py-5 text-lg font-semibold border-2 border-gray-600 hover:border-blue-400 hover:bg-gray-800/60 backdrop-blur-sm text-gray-300 hover:text-white transition-all duration-300 transform hover:scale-105 rounded-2xl"
            >
              View All Quests
              <ArrowRight className="h-5 w-5 ml-3" />
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative overflow-hidden py-24 lg:py-36 transition-all duration-700 ease-in-out">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-emerald-500/30 to-blue-500/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-blue-500/20 to-emerald-500/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm rounded-full border border-gray-700 mb-8 transition-all duration-500 hover:bg-gray-800/90 hover:border-gray-600">
              <Shield className="h-4 w-4 text-emerald-400 animate-pulse" />
              <span className="text-sm font-medium text-gray-300">
                Simple Process
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-8 leading-tight">
              How It{" "}
              <span className="bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 bg-clip-text text-transparent relative">
                Works
                <Sparkles className="absolute -top-2 -right-2 h-5 w-5 text-yellow-400 animate-pulse" />
              </span>
            </h2>
            <p className="text-xl lg:text-2xl text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed">
              Simple steps to growth and rewards{" "}
              <span className="font-semibold text-white">for everyone.</span>
            </p>

            {/* Process Benefits */}
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
              <div className="p-6 bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/60 transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                    <Rocket className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    For Startups
                  </h3>
                </div>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Launch targeted campaigns, engage your community, and grow
                  your user base with verified, high-quality interactions.
                </p>
              </div>
              <div className="p-6 bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/60 transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
                    <Users className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    For Community
                  </h3>
                </div>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Discover exciting new products, earn rewards for your
                  participation, and be part of the next big thing in tech.
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                step: "01",
                title: "Create Quests",
                description:
                  "Startups design engaging missions for their community",
                icon: Rocket,
                color: "blue",
                gradient: "from-blue-500 to-blue-600",
              },
              {
                step: "02",
                title: "Complete Tasks",
                description: "Community members participate and submit proof",
                icon: CheckCircle,
                color: "emerald",
                gradient: "from-emerald-500 to-emerald-600",
              },
              {
                step: "03",
                title: "Proof Verified",
                description: "API, AI, or peer verification ensures quality",
                icon: Zap,
                color: "purple",
                gradient: "from-purple-500 to-purple-600",
              },
              {
                step: "04",
                title: "Rewards Issued",
                description:
                  "Points awarded and analytics updated in real-time",
                icon: Award,
                color: "amber",
                gradient: "from-amber-500 to-amber-600",
              },
            ].map(({ step, title, description, icon: Icon, gradient }) => (
              <div key={step} className="text-center group">
                <div className="relative mb-8">
                  <div
                    className={`w-20 h-20 bg-gradient-to-r ${gradient} rounded-2xl flex items-center justify-center mx-auto shadow-xl group-hover:shadow-2xl transition-all duration-300 transform group-hover:scale-110 backdrop-blur-sm`}
                  >
                    <Icon className="h-10 w-10 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-gray-800/80 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-gray-600">
                    <span className="text-xs font-bold text-gray-300">
                      {step}
                    </span>
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">{title}</h3>
                <p className="text-gray-300 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="relative overflow-hidden py-24 lg:py-36 transition-all duration-700 ease-in-out">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-500/30 to-emerald-500/30 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-pink-500/20 to-purple-500/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm rounded-full border border-gray-700 mb-8 transition-all duration-500 hover:bg-gray-800/90 hover:border-gray-600">
              <Gift className="h-4 w-4 text-purple-400 animate-pulse" />
              <span className="text-sm font-medium text-gray-300">
                Trusted Partners
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-8 leading-tight">
              Trusted by{" "}
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent relative">
                Growing Startups
                <Sparkles className="absolute -top-2 -right-2 h-5 w-5 text-yellow-400 animate-pulse" />
              </span>
            </h2>
            <p className="text-xl lg:text-2xl text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed">
              Join the companies already building their communities{" "}
              <span className="font-semibold text-white">
                and growing together.
              </span>
            </p>

            {/* Success Stats */}
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
              <div className="text-center p-6 bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/60 transition-all duration-300">
                <div className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-blue-500 bg-clip-text text-transparent mb-2">
                  95%
                </div>
                <div className="text-sm font-medium text-gray-300">
                  Task Completion Rate
                </div>
              </div>
              <div className="text-center p-6 bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/60 transition-all duration-300">
                <div className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-emerald-500 bg-clip-text text-transparent mb-2">
                  24h
                </div>
                <div className="text-sm font-medium text-gray-300">
                  Average Response Time
                </div>
              </div>
              <div className="text-center p-6 bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/60 transition-all duration-300">
                <div className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-purple-500 bg-clip-text text-transparent mb-2">
                  4.9★
                </div>
                <div className="text-sm font-medium text-gray-300">
                  User Satisfaction
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center">
            {[
              "TechFlow",
              "DataSync",
              "CloudBase",
              "DevTools",
              "AppForge",
              "CodeLab",
            ].map((company, index) => (
              <div key={index} className="text-center group">
                <div className="w-20 h-20 bg-gradient-to-br from-gray-700/80 to-gray-800/80 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:from-blue-500/30 group-hover:to-purple-500/30 transition-all duration-300 transform group-hover:scale-105 border border-gray-600/50 group-hover:border-blue-400/50 shadow-lg group-hover:shadow-xl">
                  <Building className="h-10 w-10 text-gray-400 group-hover:text-blue-400 transition-colors duration-300" />
                </div>
                <div className="text-sm font-semibold text-gray-300 group-hover:text-white transition-colors duration-300">
                  {company}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="relative overflow-hidden py-24 lg:py-36 transition-all duration-700 ease-in-out">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-emerald-500/30 to-blue-500/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-blue-500/20 to-emerald-500/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm rounded-full border border-gray-700 mb-8 transition-all duration-500 hover:bg-gray-800/90 hover:border-gray-600">
              <Star className="h-4 w-4 text-yellow-400 animate-pulse" />
              <span className="text-sm font-medium text-gray-300">
                What People Say
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-8 leading-tight">
              Loved by{" "}
              <span className="bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent relative">
                Thousands
                <Sparkles className="absolute -top-2 -right-2 h-5 w-5 text-yellow-400 animate-pulse" />
              </span>
            </h2>
            <p className="text-xl lg:text-2xl text-gray-300 max-w-3xl mx-auto mb-12 leading-relaxed">
              See what our community members and startup founders are saying
              about their experience{" "}
              <span className="font-semibold text-white">with Rocketo.</span>
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                name: "Sarah Chen",
                role: "Community Member",
                avatar: "SC",
                content:
                  "I've earned over 2,000 points in just 3 months! The quests are fun and I love discovering new startups before they hit the mainstream.",
                rating: 5,
                color: "blue",
              },
              {
                name: "Marcus Rodriguez",
                role: "Startup Founder",
                avatar: "MR",
                content:
                  "Rocketo helped us get 500+ beta testers in our first week. The quality of feedback we received was incredible and our community engagement skyrocketed.",
                rating: 5,
                color: "emerald",
              },
              {
                name: "Emily Watson",
                role: "Community Member",
                avatar: "EW",
                content:
                  "The platform is so intuitive and the rewards are actually valuable. I've been able to redeem points for gift cards and even got early access to premium features.",
                rating: 5,
                color: "purple",
              },
              {
                name: "David Kim",
                role: "Startup Founder",
                avatar: "DK",
                content:
                  "As a bootstrapped startup, Rocketo gave us access to a community we couldn't have reached otherwise. ROI was immediate and measurable.",
                rating: 5,
                color: "amber",
              },
              {
                name: "Lisa Thompson",
                role: "Community Member",
                avatar: "LT",
                content:
                  "I love how diverse the quests are - from testing apps to social media challenges. It's like getting paid to discover the next big thing!",
                rating: 5,
                color: "pink",
              },
              {
                name: "Alex Johnson",
                role: "Startup Founder",
                avatar: "AJ",
                content:
                  "The verification system ensures we get genuine users, not bots. Our conversion rate from quest participants to paying customers is 15%.",
                rating: 5,
                color: "indigo",
              },
            ].map((testimonial, index) => (
              <div
                key={index}
                className="p-6 bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/60 transition-all duration-300 group"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div
                    className={`w-12 h-12 bg-gradient-to-r from-${testimonial.color}-500 to-${testimonial.color}-600 rounded-full flex items-center justify-center text-white font-semibold`}
                  >
                    {testimonial.avatar}
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">
                      {testimonial.name}
                    </h4>
                    <p className="text-sm text-gray-400">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 text-yellow-400 fill-current"
                    />
                  ))}
                </div>
                <p className="text-gray-300 leading-relaxed text-sm">
                  "{testimonial.content}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative overflow-hidden py-24 lg:py-36 transition-all duration-700 ease-in-out">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-500/30 to-emerald-500/30 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-pink-500/20 to-purple-500/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm rounded-full border border-gray-700 mb-8 transition-all duration-500 hover:bg-gray-800/90 hover:border-gray-600">
              <Zap className="h-4 w-4 text-purple-400 animate-pulse" />
              <span className="text-sm font-medium text-gray-300">
                Powerful Features
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-8 leading-tight">
              Everything You Need to{" "}
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent relative">
                Grow
                <Sparkles className="absolute -top-2 -right-2 h-5 w-5 text-yellow-400 animate-pulse" />
              </span>
            </h2>
            <p className="text-xl lg:text-2xl text-gray-300 max-w-3xl mx-auto mb-12 leading-relaxed">
              Built for startups and communities who want to make a real impact{" "}
              <span className="font-semibold text-white">together.</span>
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: "Smart Verification",
                description:
                  "AI-powered proof verification ensures quality submissions and prevents fraud",
                color: "emerald",
              },
              {
                icon: TrendingUp,
                title: "Real-time Analytics",
                description:
                  "Track campaign performance, user engagement, and ROI with detailed insights",
                color: "blue",
              },
              {
                icon: Users,
                title: "Community Management",
                description:
                  "Built-in tools to manage, communicate, and reward your community members",
                color: "purple",
              },
              {
                icon: Gift,
                title: "Flexible Rewards",
                description:
                  "Customize rewards from points to gift cards, early access, or exclusive perks",
                color: "amber",
              },
              {
                icon: Target,
                title: "Targeted Campaigns",
                description:
                  "Reach the right audience with demographic and interest-based targeting",
                color: "pink",
              },
              {
                icon: Monitor,
                title: "Multi-Platform Support",
                description:
                  "Launch campaigns across web, mobile, social media, and more platforms",
                color: "indigo",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="p-6 bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/60 transition-all duration-300 group"
              >
                <div
                  className={`w-12 h-12 bg-gradient-to-r from-${feature.color}-500 to-${feature.color}-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
                >
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="relative overflow-hidden py-24 lg:py-36 transition-all duration-700 ease-in-out">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-500/30 to-purple-500/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-emerald-500/30 to-blue-500/30 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm rounded-full border border-gray-700 mb-8 transition-all duration-500 hover:bg-gray-800/90 hover:border-gray-600">
              <CheckCircle className="h-4 w-4 text-blue-400 animate-pulse" />
              <span className="text-sm font-medium text-gray-300">
                Common Questions
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-8 leading-tight">
              Frequently Asked{" "}
              <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent relative">
                Questions
                <Sparkles className="absolute -top-2 -right-2 h-5 w-5 text-yellow-400 animate-pulse" />
              </span>
            </h2>
            <p className="text-xl lg:text-2xl text-gray-300 max-w-3xl mx-auto mb-12 leading-relaxed">
              Everything you need to know about getting started{" "}
              <span className="font-semibold text-white">with Rocketo.</span>
            </p>
          </div>

          <div className="space-y-6">
            {[
              {
                question: "How do I get started as a startup?",
                answer:
                  "Simply sign up, verify your startup, and create your first quest. Our platform guides you through the entire process with templates and best practices.",
              },
              {
                question: "What types of quests can I create?",
                answer:
                  "You can create various quests including app testing, social media challenges, surveys, content creation, referrals, and custom tasks tailored to your needs.",
              },
              {
                question: "How are rewards distributed?",
                answer:
                  "Rewards are automatically distributed once quest completion is verified. You can set up points, gift cards, early access, or custom rewards for your community.",
              },
              {
                question: "Is there a minimum budget requirement?",
                answer:
                  "No minimum budget required! Start with as little as $50 and scale up as you see results. We offer flexible pricing to fit any startup's budget.",
              },
              {
                question: "How do you ensure quality submissions?",
                answer:
                  "We use AI-powered verification, manual review processes, and community reporting to ensure all submissions meet quality standards and prevent fraud.",
              },
              {
                question: "Can I track my campaign performance?",
                answer:
                  "Yes! Our analytics dashboard provides real-time insights on engagement, completion rates, user demographics, and ROI metrics for all your campaigns.",
              },
            ].map((faq, index) => (
              <div
                key={index}
                className="p-6 bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/60 transition-all duration-300"
              >
                <h3 className="text-lg font-semibold text-white mb-3">
                  {faq.question}
                </h3>
                <p className="text-gray-300 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview Section */}
      <section className="relative overflow-hidden py-24 lg:py-36 transition-all duration-700 ease-in-out">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-emerald-500/30 to-blue-500/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-blue-500/20 to-emerald-500/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm rounded-full border border-gray-700 mb-8 transition-all duration-500 hover:bg-gray-800/90 hover:border-gray-600">
              <Gift className="h-4 w-4 text-emerald-400 animate-pulse" />
              <span className="text-sm font-medium text-gray-300">
                Simple Pricing
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-8 leading-tight">
              Choose Your{" "}
              <span className="bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 bg-clip-text text-transparent relative">
                Plan
                <Sparkles className="absolute -top-2 -right-2 h-5 w-5 text-yellow-400 animate-pulse" />
              </span>
            </h2>
            <p className="text-xl lg:text-2xl text-gray-300 max-w-3xl mx-auto mb-12 leading-relaxed">
              Start free and scale as you grow. No hidden fees, no surprises{" "}
              <span className="font-semibold text-white">just results.</span>
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Starter",
                price: "Free",
                description: "Perfect for testing the waters",
                features: [
                  "Up to 3 quests per month",
                  "Basic analytics",
                  "Community support",
                  "Standard verification",
                  "Up to 100 participants",
                ],
                buttonText: "Get Started",
                popular: false,
                color: "blue",
              },
              {
                name: "Growth",
                price: "$99",
                period: "/month",
                description: "For growing startups",
                features: [
                  "Unlimited quests",
                  "Advanced analytics",
                  "Priority support",
                  "AI verification",
                  "Up to 1,000 participants",
                  "Custom rewards",
                  "API access",
                ],
                buttonText: "Start Growth",
                popular: true,
                color: "emerald",
              },
              {
                name: "Enterprise",
                price: "Custom",
                description: "For established companies",
                features: [
                  "Everything in Growth",
                  "Dedicated account manager",
                  "Custom integrations",
                  "White-label options",
                  "Unlimited participants",
                  "Advanced targeting",
                  "24/7 phone support",
                ],
                buttonText: "Contact Sales",
                popular: false,
                color: "purple",
              },
            ].map((plan, index) => (
              <div
                key={index}
                className={`p-8 bg-gray-800/40 backdrop-blur-sm rounded-2xl border transition-all duration-300 hover:bg-gray-800/60 ${
                  plan.popular
                    ? "border-emerald-500/50 ring-2 ring-emerald-500/20 scale-105"
                    : "border-gray-700/50 hover:border-gray-600"
                }`}
              >
                {plan.popular && (
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 rounded-full mb-6 border border-emerald-500/30">
                    <Star className="h-3 w-3 text-emerald-400" />
                    <span className="text-xs font-medium text-emerald-300">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {plan.name}
                  </h3>
                  <div className="flex items-baseline justify-center gap-1 mb-2">
                    <span className="text-4xl font-bold text-white">
                      {plan.price}
                    </span>
                    {plan.period && (
                      <span className="text-gray-400">{plan.period}</span>
                    )}
                  </div>
                  <p className="text-gray-300 text-sm">{plan.description}</p>
                </div>
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                      <span className="text-gray-300 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  size="lg"
                  className={`w-full py-3 font-semibold rounded-xl transition-all duration-300 ${
                    plan.popular
                      ? "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white shadow-lg hover:shadow-xl"
                      : "bg-gray-700 hover:bg-gray-600 text-white border border-gray-600"
                  }`}
                >
                  {plan.buttonText}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="relative overflow-hidden py-24 lg:py-36 transition-all duration-700 ease-in-out">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-500/30 to-purple-500/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-emerald-500/30 to-blue-500/30 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm rounded-full border border-gray-700 mb-8 transition-all duration-500 hover:bg-gray-800/90 hover:border-gray-600">
            <Sparkles className="h-4 w-4 text-blue-400 animate-pulse" />
            <span className="text-sm font-medium text-gray-300">
              Join the Revolution
            </span>
          </div>

          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-8 leading-tight">
            Ready to Turn Traction Into a{" "}
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent relative">
              Game?
              <Sparkles className="absolute -top-2 -right-2 h-5 w-5 text-yellow-400 animate-pulse" />
            </span>
          </h2>
          <p className="text-xl lg:text-2xl text-gray-300 max-w-3xl mx-auto mb-12 leading-relaxed">
            Join thousands of startups and community members already building
            the future together.{" "}
            <span className="font-semibold text-white">
              Start your journey today.
            </span>
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button
              size="lg"
              onClick={handleStartupCTA}
              className="text-lg px-10 py-5 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 rounded-2xl font-semibold"
            >
              <Rocket className="h-6 w-6 mr-3" />
              Start Free
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handleCommunityCTA}
              className="text-lg px-10 py-5 border-2 border-gray-500 hover:border-blue-400 hover:bg-gray-800/60 backdrop-blur-sm text-white hover:text-white transition-all duration-300 transform hover:scale-105 rounded-2xl font-semibold shadow-lg hover:shadow-xl"
            >
              <Users className="h-6 w-6 mr-3" />
              Join as Community
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
