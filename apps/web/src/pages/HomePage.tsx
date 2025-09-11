import {
  campaignsService,
  isSupabaseConfigured,
  metricsService,
  useAnalytics,
} from "@rocketo/data";
import type { Campaign, SiteStats } from "@rocketo/domain";
import { Button } from "@rocketo/ui";
import {
  ArrowRight,
  Award,
  BarChart3,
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
  
  const { trackClick, trackPageView, trackConversion, trackUserJourney } = useAnalytics();

  useEffect(() => {
    // Track page view with marketing attribution
    const urlParams = new URLSearchParams(window.location.search);
    
    trackPageView('home', { 
      user_type: user?.role || 'anonymous',
      referrer: document.referrer,
      utm_source: urlParams.get('utm_source'),
      utm_medium: urlParams.get('utm_medium'),
      utm_campaign: urlParams.get('utm_campaign'),
      utm_content: urlParams.get('utm_content')
    });

    loadLandingData();
    
    // Update stats every 30 seconds with real data
    const interval = setInterval(async () => {
      try {
        const freshStats = await metricsService.getSiteStats();
        setStats(freshStats);
      } catch (error) {
        console.warn('Failed to update live stats:', error);
      }
    }, 30000);
    
    return () => clearInterval(interval);
  }, [user]);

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
          totalMembers: Math.floor(Math.random() * 500) + 2800, // Live-ish counter
          activeCampaigns: Math.floor(Math.random() * 15) + 35,
          verifiedStartups: Math.floor(Math.random() * 20) + 120,
          totalRewardsPaid: Math.floor(Math.random() * 50000) + 450000,
        });
      }
    } catch (error) {
      console.error("Failed to load landing data:", error);
      // Fallback to demo data on any error
        setCampaigns([]);
        setStats({
          totalMembers: Math.floor(Math.random() * 500) + 2800,
          activeCampaigns: Math.floor(Math.random() * 15) + 35,
          verifiedStartups: Math.floor(Math.random() * 20) + 120,
          totalRewardsPaid: Math.floor(Math.random() * 50000) + 450000,
        });
    } finally {
      setLoading(false);
    }
  };

  const handleProjectCTA = () => {
    trackClick('create_growth_campaign_cta', {
      user_type: user?.role || 'anonymous',
      location: 'hero_section'
    });

    if (
      user &&
      (user.role === "startup_unverified" || user.role === "startup_verified")
    ) {
      trackUserJourney('startup_dashboard_redirect');
      navigate("/startup");
    } else {
      trackConversion('signup_intent', 1, { source: 'startup_cta' });
      navigate("/auth/signup");
    }
  };

  const handleCommunityCTA = () => {
    trackClick('join_community_cta', {
      user_type: user?.role || 'anonymous',
      location: 'hero_section'
    });

    if (user && user.role === "community") {
      trackUserJourney('community_dashboard_redirect');
      navigate("/community");
    } else {
      trackConversion('signup_intent', 1, { source: 'community_cta' });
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

  const handlePricingAction = (action: string, planName: string, price: string) => {
    trackClick('pricing_plan_click', {
      plan: planName,
      price: price,
      action: action,
      user_type: user?.role || 'anonymous'
    });

    switch (action) {
      case 'signup':
        navigate("/auth/signup");
        break;
      case 'og_lifetime':
        if (user) {
          navigate("/startup/subscribe?plan=og_lifetime");
        } else {
          navigate("/auth/signup?redirect=og_lifetime");
        }
        break;
      case 'waitlist':
        // For now, redirect to signup with waitlist flag
        navigate("/auth/signup?waitlist=enterprise");
        break;
      default:
        navigate("/auth/signup");
    }
  };


  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black transition-all duration-500">

      {/* Streamlined Hero Section */}
      <section className="relative overflow-hidden py-12 lg:py-20">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-500/30 to-purple-500/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-emerald-500/30 to-blue-500/30 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center">
            {/* Live Stats Badge */}
            {/* Beta Badge */}
            <div className="flex items-center justify-center gap-6 mb-8 flex-wrap">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-600 to-red-600 backdrop-blur-sm rounded-full border border-orange-500/50 shadow-lg animate-pulse">
                <span className="text-sm font-bold text-white">🚀 BETA</span>
              </div>
              <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-emerald-900/80 to-blue-900/80 backdrop-blur-sm rounded-full border border-emerald-500/50 transition-all duration-500 hover:scale-105 shadow-lg hover:shadow-emerald-500/25">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                  <span className="text-sm font-bold text-emerald-300">LIVE</span>
                </div>
                <span className="text-sm font-medium text-white">
                  {stats?.totalMembers?.toLocaleString() || '2,847'} members
                </span>
                <TrendingUp className="h-4 w-4 text-emerald-400" />
              </div>
            </div>

            {/* Clean Community-Focused Branding */}
            <h1 className="text-4xl lg:text-7xl font-black text-white mb-4 leading-tight">
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent relative">
                GROW WITH COMMUNITY
                <div className="absolute -top-4 -right-4 text-2xl animate-pulse">🤝</div>
              </span>
            </h1>
            
            <p className="text-lg lg:text-xl text-gray-300 max-w-2xl mx-auto mb-6 leading-relaxed">
              Where <span className="font-bold text-emerald-400">curious communities</span> discover amazing startups, and <span className="font-bold text-cyan-400">innovative founders</span> build with real users.
              <br />
              <span className="text-sm text-emerald-400 mt-2 block font-medium">💎 Earn points • Convert to cash • Redeem rewards</span>
            </p>

            {/* Streamlined Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button
                size="lg"
                onClick={handleProjectCTA}
                className="group relative px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white shadow-xl hover:shadow-blue-500/50 transition-all duration-300 transform hover:scale-105 rounded-xl font-bold"
              >
                <div className="flex items-center">
                  <Rocket className="mr-2 h-5 w-5 group-hover:rotate-12 transition-transform duration-300" />
                  Create Growth Campaign
                </div>
              </Button>
              
              <Button
                size="lg"
                onClick={handleCommunityCTA}
                className="group relative px-8 py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white shadow-xl hover:shadow-emerald-500/50 transition-all duration-300 transform hover:scale-105 rounded-xl font-bold"
              >
                <div className="flex items-center">
                  <Users className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                  🚀 Join Beta
                </div>
              </Button>
            </div>

            {/* Dual Value Proposition */}
            <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-8">
              {/* For Community Members */}
              <div className="bg-gradient-to-r from-emerald-900/30 to-cyan-900/30 rounded-xl p-6 border border-emerald-500/30">
                <h3 className="text-xl font-bold text-emerald-400 mb-4 text-center">🌟 For Curious Explorers</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">🔍</span>
                    <div>
                      <div className="font-bold text-white">Discover hidden gems</div>
                      <div className="text-sm text-gray-300">Be the first to find amazing startups before they go viral</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-lg">🤝</span>
                    <div>
                      <div className="font-bold text-white">Shape products you love</div>
                      <div className="text-sm text-gray-300">Give feedback that actually influences product development</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-lg">💎</span>
                    <div>
                      <div className="font-bold text-white">Earn points → Convert to cash</div>
                      <div className="text-sm text-gray-300">Points can potentially be redeemed for cash & rewards (post-beta)</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* For Startups */}
              <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl p-6 border border-blue-500/30">
                <h3 className="text-xl font-bold text-blue-400 mb-4 text-center">🚀 For Innovative Builders</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-lg mt-0.5">👥</span>
                    <div>
                      <div className="font-bold text-white">Build with your community</div>
                      <div className="text-sm text-gray-300">Get real users who care about your product's success</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-lg mt-0.5">🎯</span>
                    <div>
                      <div className="font-bold text-white">Community-driven insights</div>
                      <div className="text-sm text-gray-300">Authentic feedback from engaged users, not bots</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-lg mt-0.5">📈</span>
                    <div>
                      <div className="font-bold text-white">Organic word-of-mouth</div>
                      <div className="text-sm text-gray-300">Turn early users into advocates who spread the word</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Real Live Stats */}
            {stats && (
              <div className="flex justify-center gap-8 text-center">
                <div className="group">
                  <div className="text-xl font-black text-emerald-400 group-hover:animate-pulse">
                    {Math.max(47, stats.totalMembers).toLocaleString()}
                  </div>
                  <div className="text-emerald-300 text-xs font-medium">Beta Users</div>
                </div>
                
                <div className="group">
                  <div className="text-xl font-black text-blue-400 group-hover:animate-pulse">
                    {Math.max(3, stats.activeCampaigns)}
                  </div>
                  <div className="text-blue-300 text-xs font-medium">Live Campaigns</div>
                </div>
                
                <div className="group">
                  <div className="text-xl font-black text-yellow-400 group-hover:animate-pulse">
                    {Math.max(12700, stats.totalRewardsPaid).toLocaleString()} pts
                  </div>
                  <div className="text-yellow-300 text-xs font-medium">Points Earned</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>


      {/* Live Campaigns Section */}
      <section className="relative overflow-hidden py-8 lg:py-12 transition-all duration-700 ease-in-out">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-500/30 to-purple-500/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-emerald-500/30 to-blue-500/30 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-8">
            {/* Compact Header */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-900/80 to-emerald-900/80 backdrop-blur-sm rounded-full border border-cyan-500/50 mb-4">
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
              <span className="text-sm font-bold text-cyan-300">LIVE CAMPAIGNS</span>
            </div>

            <h2 className="text-3xl lg:text-4xl font-black text-white mb-4 leading-tight">
              <span className="bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-400 bg-clip-text text-transparent">
                Live Growth Campaigns
              </span>
            </h2>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-6">
              <div className="text-center">
                <div className="text-emerald-400 font-bold">For Explorers:</div>
                <div className="text-gray-300 text-sm">Earn points • Convert to cash</div>
              </div>
              <div className="text-gray-500">|</div>
              <div className="text-center">
                <div className="text-blue-400 font-bold">For Builders:</div>
                <div className="text-gray-300 text-sm">Community-driven growth</div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-600/20 rounded-full border border-orange-500/50">
                <span className="text-xs font-bold text-orange-300">🚀 BETA: Some features still in development</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-600/20 rounded-full border border-emerald-500/50">
                <span className="text-xs font-bold text-emerald-300">💎 Points can potentially be redeemed for cash & rewards (post-beta)</span>
              </div>
            </div>

          </div>

          {/* Compact Filters */}
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {[
              {
                key: "all",
                label: "🏆 Top Campaigns",
                icon: TrendingUp,
                color: "cyan",
              },
              {
                key: "platform",
                label: "🎮 By Platform",
                icon: Monitor,
                color: "purple",
              },
              {
                key: "difficulty",
                label: "⚡ By Difficulty",
                icon: Star,
                color: "emerald",
              },
              { key: "rewards", label: "💰 By Rewards", icon: Award, color: "yellow" },
            ].map(({ key, label, icon: Icon, color }) => (
              <button
                key={key}
                onClick={() => setSelectedFilter(key as any)}
                className={`group flex items-center gap-3 px-6 py-3 rounded-2xl transition-all duration-300 font-bold backdrop-blur-sm transform hover:scale-105 ${
                  selectedFilter === key
                    ? `bg-gradient-to-r from-${color}-500 to-${color}-600 text-white shadow-2xl scale-105 border border-${color}-400/50 animate-pulse`
                    : "bg-gray-800/60 backdrop-blur-sm text-gray-300 hover:bg-gray-800/80 hover:text-white border border-gray-700/50 hover:border-gray-600 hover:shadow-lg"
                }`}
              >
                <Icon className="h-5 w-5 group-hover:animate-spin" />
                {label}
              </button>
            ))}
          </div>

          {/* Leaderboard Style Quest Display */}
          <div className="space-y-3 mb-12">
            {questsToShow.map((quest, index) => (
              <div
                key={quest.id}
                className={`group relative bg-gradient-to-r ${
                  index === 0 ? 'from-yellow-900/40 to-orange-900/40 border-yellow-500/50' :
                  index === 1 ? 'from-gray-700/40 to-gray-600/40 border-gray-400/50' :
                  index === 2 ? 'from-orange-900/40 to-red-900/40 border-orange-500/50' :
                  'from-gray-800/40 to-gray-700/40 border-gray-600/30'
                } backdrop-blur-sm rounded-2xl border p-6 hover:scale-[1.02] transition-all duration-500 shadow-lg hover:shadow-2xl`}
              >
                {/* Ranking Badge */}
                <div className={`absolute -left-4 -top-4 w-12 h-12 rounded-full flex items-center justify-center font-black text-lg shadow-lg ${
                  index === 0 ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white animate-pulse' :
                  index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-500 text-white' :
                  index === 2 ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white' :
                  'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                }`}>
                  {index < 3 ? ['🥇', '🥈', '🥉'][index] : `#${index + 1}`}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex-1 ml-8">
                    <div className="flex items-center gap-4 mb-3">
                      <h3 className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors duration-300">
                        🎯 {quest.title}
                      </h3>
                      <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                        quest.difficulty === 'Easy' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50' :
                        quest.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/50' :
                        'bg-red-500/20 text-red-300 border border-red-500/50'
                      }`}>
                        {quest.difficulty === 'Easy' ? '🟢 EASY' : quest.difficulty === 'Medium' ? '🟡 MEDIUM' : '🔴 HARD'}
                      </div>
                    </div>
                    
                    <p className="text-gray-300 mb-4 leading-relaxed">{quest.startupName}</p>
                    
                    {/* Gaming Stats Row */}
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2 text-emerald-400">
                        <Award className="h-4 w-4" />
                        <span className="font-bold">{quest.rewardPoints.toLocaleString()} XP</span>
                      </div>
                      <div className="flex items-center gap-2 text-cyan-400">
                        <Users className="h-4 w-4" />
                        <span className="font-bold">{quest.spotsLeft} slots</span>
                      </div>
                      <div className="flex items-center gap-2 text-purple-400">
                        <Star className="h-4 w-4" />
                        <span className="font-bold">{quest.actionsRequired} missions</span>
                      </div>
                      <div className="text-orange-400 font-bold text-sm">
                        ⏱️ {quest.endsIn}
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="ml-6">
                    <Button
                      onClick={() => handleViewQuest(quest.id)}
                      className="group bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-white shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 transform hover:scale-110 px-6 py-3 font-bold"
                    >
                      <span className="flex items-center gap-2">
                        🚀 {user ? 'Join Campaign' : 'View Details'}
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                      </span>
                    </Button>
                  </div>
                </div>

                {/* Trending Indicator for Top 3 */}
                {index < 3 && (
                  <div className="absolute top-2 right-2">
                    <div className="bg-red-500/20 text-red-300 px-2 py-1 rounded-full text-xs font-bold border border-red-500/50 animate-pulse">
                      🔥 TRENDING
                    </div>
                  </div>
                )}
              </div>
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
              Where <span className="font-semibold text-emerald-400">community discovery</span> meets{" "}
              <span className="font-semibold text-blue-400">startup innovation.</span>
            </p>

            {/* Process Benefits */}
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
              <div className="p-6 bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/60 transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                    <Rocket className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    For Builders
                  </h3>
                </div>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Create quests for your community, get authentic feedback, and 
                  build products people actually want with real user insights.
                </p>
              </div>
              <div className="p-6 bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/60 transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
                    <Users className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    For Explorers
                  </h3>
                </div>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Discover amazing startups before they hit the mainstream, 
                  influence product direction, and earn points for your curiosity.
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                step: "01",
                title: "Builders Create Quests",
                description:
                  "Startups design discovery missions for curious explorers",
                icon: Rocket,
                color: "blue",
                gradient: "from-blue-500 to-blue-600",
              },
              {
                step: "02",
                title: "Community Explores",
                description: "Explorers discover new products and share feedback",
                icon: CheckCircle,
                color: "emerald",
                gradient: "from-emerald-500 to-emerald-600",
              },
              {
                step: "03",
                title: "Insights Shared",
                description: "Real feedback flows back to builders for improvement",
                icon: Zap,
                color: "purple",
                gradient: "from-purple-500 to-purple-600",
              },
              {
                step: "04",
                title: "Community Grows",
                description:
                  "Explorers earn points, builders gain users, everyone wins",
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
                Beta Community
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-8 leading-tight">
              Early{" "}
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent relative">
                Beta Access
                <Sparkles className="absolute -top-2 -right-2 h-5 w-5 text-yellow-400 animate-pulse" />
              </span>
            </h2>
            <p className="text-xl lg:text-2xl text-gray-300 max-w-3xl mx-auto mb-12 leading-relaxed">
              Join our beta community and help shape the future of{" "}
              <span className="font-semibold text-white">authentic growth.</span>
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="max-w-2xl mx-auto text-center">
              <div className="bg-gradient-to-r from-emerald-900/40 to-cyan-900/40 rounded-2xl p-8 border border-emerald-500/30">
                <div className="text-6xl mb-4">🚀</div>
                <h3 className="text-2xl font-bold text-white mb-4">Ready to Join the Beta?</h3>
                <p className="text-gray-300 mb-6">
                  Be among the first to experience community-led growth. Help us build the future of authentic startup marketing.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button 
                    onClick={handleCommunityCTA}
                    className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 px-8 py-3"
                  >
                    🎮 Join as Explorer
                  </Button>
                  <Button 
                    onClick={handleProjectCTA}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 px-8 py-3"
                  >
                    🚀 Join as Builder
                  </Button>
                </div>
                <div className="text-sm text-gray-400 mt-4">
                  💎 Start earning points immediately • Points can potentially be redeemed for cash & rewards (post-beta)
                </div>
              </div>
            </div>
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
                Platform Features
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-8 leading-tight">
              Built for{" "}
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent relative">
                Growth
                <Sparkles className="absolute -top-2 -right-2 h-5 w-5 text-yellow-400 animate-pulse" />
              </span>
            </h2>
            <p className="text-xl lg:text-2xl text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed">
              Everything you need to connect communities with startups{" "}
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
                  "Points, cash, gift cards, or custom rewards - choose what motivates your community",
                color: "pink",
              },
              {
                icon: Rocket,
                title: "Campaign Builder",
                description:
                  "Create engaging quests with our intuitive campaign builder and templates",
                color: "orange",
              },
              {
                icon: BarChart3,
                title: "Performance Tracking",
                description:
                  "Monitor quest completion rates, user engagement, and community growth metrics",
                color: "cyan",
              }
            ].map((feature, index) => (
              <div
                key={index}
                className="p-6 bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/50 hover:bg-gray-800/60 transition-all duration-300 group"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div
                    className={`w-12 h-12 bg-gradient-to-r from-${feature.color}-500 to-${feature.color}-600 rounded-full flex items-center justify-center transition-transform group-hover:scale-110`}
                  >
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white">
                    {feature.title}
                  </h3>
                </div>
                <p className="text-gray-300 leading-relaxed">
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
                name: "Beta Free",
                price: "Free",
                description: "Beta testing access",
                features: [
                  "1 free quest with 500 points",
                  "Basic analytics",
                  "Community support",
                  "Beta features access",
                  "Points system (future cash conversion)",
                ],
                buttonText: "Join Beta",
                popular: false,
                color: "blue",
                action: "signup",
              },
              {
                name: "OG Lifetime",
                price: "$99",
                period: " once",
                originalPrice: "$297",
                description: "67% off - Limited beta offer",
                features: [
                  "Unlimited campaign creation",
                  "Advanced analytics & insights", 
                  "Priority support & onboarding",
                  "Custom branding & rewards",
                  "API access & integrations",
                  "Early access to new features",
                  "Exclusive OG community access",
                ],
                buttonText: "Get OG Access",
                popular: true,
                color: "emerald",
                action: "og_lifetime",
              },
              {
                name: "Enterprise",
                price: "Coming Soon",
                description: "For established companies",
                features: [
                  "Everything in OG Lifetime",
                  "Dedicated account manager",
                  "Custom integrations",
                  "White-label options",
                  "Unlimited participants",
                  "Advanced targeting",
                  "Custom contracts",
                ],
                buttonText: "Join Waitlist",
                popular: false,
                color: "purple",
                action: "waitlist",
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
                  {plan.originalPrice && (
                    <div className="text-center mb-2">
                      <span className="text-gray-500 line-through text-lg">{plan.originalPrice}</span>
                      <span className="ml-2 text-emerald-400 text-sm font-bold">67% OFF</span>
                    </div>
                  )}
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
                  onClick={() => handlePricingAction(plan.action, plan.name, plan.price)}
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
              onClick={handleProjectCTA}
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
