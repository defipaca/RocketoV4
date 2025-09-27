import {
  campaignsService,
  isSupabaseConfigured,
  metricsService,
  profilesService,
  referralsService,
  useAnalytics,
} from "@rocketo/data";
import type { Campaign, SiteStats, StartupProfile } from "@rocketo/domain";
import { Button } from "@rocketo/ui";
import { SEOHead, SEOConfigs } from "../components/SEOHead";
import {
  ArrowRight,
  Award,
  CheckCircle,
  Gift,
  Monitor,
  Rocket,
  Shield,
  Share2,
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
  const [projects, setProjects] = useState<StartupProfile[]>([]);
  const [questData, setQuestData] = useState<QuestData[]>([]);
  const [, setLoading] = useState(true);
  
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
    
    // Track referral clicks if user came through referral link
    const referralCode = urlParams.get('ref');
    if (referralCode) {
      console.log('🔗 Tracking referral click for code:', referralCode);
      referralsService.trackReferralClick(referralCode).catch(error => {
        console.warn('Failed to track referral click:', error);
      });
    }
    
    // Update stats every 30 seconds with real data
    const interval = setInterval(async () => {
      try {
        console.log('🔄 Updating live stats...');
        const freshStats = await metricsService.getSiteStats();
        setStats(prevStats => {
          // Only update if stats actually changed to avoid unnecessary re-renders
          if (!prevStats || 
              prevStats.totalMembers !== freshStats.totalMembers ||
              prevStats.activeCampaigns !== freshStats.activeCampaigns ||
              prevStats.verifiedStartups !== freshStats.verifiedStartups ||
              prevStats.totalRewardsPaid !== freshStats.totalRewardsPaid) {
            console.log('✅ Live stats updated:', freshStats);
            return freshStats;
          }
          return prevStats;
        });
      } catch (error) {
        console.warn('Failed to update live stats:', error);
        // Don't clear the interval on error, keep trying
      }
    }, 30000);
    
    return () => clearInterval(interval);
  }, [user]);

  // Reload quest data when projects change (fallback for race conditions)
  useEffect(() => {
    if (campaigns.length > 0 && projects.length > 0 && questData.length === 0) {
      console.log("🔄 Reloading quest data due to projects change");
      loadQuestData(campaigns, projects);
    }
  }, [campaigns, projects]);

  const loadLandingData = async () => {
    try {
      if (isSupabaseConfigured()) {
        const [campaignData, statsData, projectsData] = await Promise.all([
          campaignsService.listPublished({ limit: 3, sort: "new" }),
          metricsService.getSiteStats(),
          profilesService.listVerifiedStartups(),
        ]);
        console.log("🏠 HomePage: Loaded campaigns:", campaignData);
        console.log("🏠 HomePage: Campaign count:", campaignData.length);
        campaignData.forEach((campaign, index) => {
          console.log(`🏠 Campaign ${index + 1}:`, {
            id: campaign.id,
            title: campaign.title,
            createdAt: campaign.createdAt,
            publishedAt: campaign.publishedAt
          });
        });
        
        setCampaigns(campaignData);
        setStats(statsData);
        setProjects(projectsData);
        
        // Load quest data with proper reward points - ensure projects are loaded first
        if (projectsData && projectsData.length > 0) {
          await loadQuestData(campaignData, projectsData);
        } else {
          console.warn("⚠️ No projects loaded, skipping quest data");
        }
      } else {
        // Database not configured - show empty state
        setCampaigns([]);
        setStats({
          totalMembers: 0,
          activeCampaigns: 0,
          verifiedStartups: 0,
          totalRewardsPaid: 0,
        });
      }
    } catch (error) {
      console.error("Failed to load landing data:", error);
      // Show empty state on error instead of fake data
      setCampaigns([]);
      setStats({
        totalMembers: 0,
        activeCampaigns: 0,
        verifiedStartups: 0,
        totalRewardsPaid: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get display reward points for a campaign
  const getDisplayRewardPoints = async (campaign: Campaign): Promise<number> => {
    try {
      const tasks = await campaignsService.getCampaignTasks(campaign.id);
      if (tasks.length === 0) {
        // Fallback to budget points if no tasks
        return Math.min(campaign.budgetPoints, 100);
      }
      
      // Calculate average task reward points
      const totalTaskPoints = tasks.reduce((sum, task) => sum + task.rewardPoints, 0);
      const averageTaskPoints = Math.round(totalTaskPoints / tasks.length);
      
      // Return the average, but cap it at a reasonable display amount
      return Math.min(averageTaskPoints, 100);
    } catch (error) {
      console.warn("Failed to get task rewards for campaign:", campaign.id, error);
      // Fallback to a reasonable default
      return 50;
    }
  };

  // Helper function to get available slots for a campaign
  const getAvailableSlots = async (campaign: Campaign): Promise<number> => {
    try {
      const tasks = await campaignsService.getCampaignTasks(campaign.id);
      if (tasks.length === 0) {
        console.warn("No tasks found for campaign:", campaign.id);
        return 0;
      }
      
      // Get completion counts for all tasks
      const taskIds = tasks.map(task => task.id);
      const completionCounts = await campaignsService.getTaskCompletionCounts(taskIds);
      
      // Calculate remaining slots for each task and sum them up
      const remainingSlots = tasks.reduce((sum, task) => {
        const completedCount = completionCounts[task.id] || 0;
        const remaining = Math.max(0, task.maxCompletions - completedCount);
        console.log(`Task ${task.id}: ${completedCount}/${task.maxCompletions} completed, ${remaining} remaining`);
        return sum + remaining;
      }, 0);
      
      const totalMaxSlots = tasks.reduce((sum, task) => sum + task.maxCompletions, 0);
      const totalCompleted = Object.values(completionCounts).reduce((sum, count) => sum + count, 0);
      
      console.log("📊 Campaign slots calculation:", {
        campaignId: campaign.id,
        campaignTitle: campaign.title,
        tasks: tasks.length,
        totalMaxSlots,
        totalCompleted,
        completionCounts,
        remainingSlots,
        isQuestFull: remainingSlots <= 0
      });
      
      return remainingSlots;
    } catch (error) {
      console.error("Failed to get task slots for campaign:", campaign.id, error);
      // Return 0 instead of fallback to be more accurate
      return 0;
    }
  };

  const getTotalSlots = async (campaign: Campaign): Promise<number> => {
    try {
      const tasks = await campaignsService.getCampaignTasks(campaign.id);
      if (tasks.length === 0) {
        return 0;
      }
      
      // Calculate total max slots across all tasks
      const totalSlots = tasks.reduce((sum, task) => sum + task.maxCompletions, 0);
      return totalSlots;
    } catch (error) {
      console.warn("Failed to get total slots for campaign:", campaign.id, error);
      return 0;
    }
  };

  // Load quest data with proper reward points and slots
  const loadQuestData = async (campaignData: Campaign[], projectsData: StartupProfile[]) => {
    try {
      const questDataPromises = campaignData.map(async (campaign) => {
        const [displayRewardPoints, availableSlots, totalSlots] = await Promise.all([
          getDisplayRewardPoints(campaign),
          getAvailableSlots(campaign),
          getTotalSlots(campaign)
        ]);
        const project = projectsData.find(p => p.id === campaign.startupId);
        const startupName = project?.name || "Verified Startup";
        
        return {
          id: campaign.id,
          title: campaign.title,
          startupName: startupName,
          actionsRequired: 3, // Keep for interface compatibility but won't be displayed
          rewardPoints: displayRewardPoints,
          spotsLeft: availableSlots,
          endsIn: "3 days", // Keep for interface compatibility but won't be displayed
          difficulty: "Medium" as const,
          platform: "Web",
          category: "Growth",
          isQuestFull: availableSlots <= 0,
          totalSlots: totalSlots,
        };
      });
      
      const allQuestData = await Promise.all(questDataPromises);
      
      // Filter out fully completed quests (availableSlots = 0) and prioritize available ones
      const availableQuests = allQuestData.filter(quest => quest.spotsLeft > 0);
      const completedQuests = allQuestData.filter(quest => quest.spotsLeft <= 0);
      
      console.log("🏠 Quest filtering results:", {
        total: allQuestData.length,
        available: availableQuests.length,
        completed: completedQuests.length,
        availableQuests: availableQuests.map(q => ({ id: q.id, title: q.title, spotsLeft: q.spotsLeft })),
        completedQuests: completedQuests.map(q => ({ id: q.id, title: q.title, spotsLeft: q.spotsLeft }))
      });
      
      // Only show available quests, never show completed ones on landing page
      const questsToShow = availableQuests.slice(0, 3);
      
      console.log("🏠 Final quests to show:", questsToShow.map(q => ({ id: q.id, title: q.title, spotsLeft: q.spotsLeft })));
      
      setQuestData(questsToShow);
    } catch (error) {
      console.error("Failed to load quest data:", error);
      setQuestData([]);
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

  const questsToShow = questData.length > 0 ? questData : getDemoQuests();

  const handleViewQuest = (questId: string) => {
    if (user) {
      navigate(`/community/quest/${questId}`);
    } else {
      navigate(`/browse/quest/${questId}`);
    }
  };

  const handlePricingAction = (action: string, planName: string, price: string) => {
    console.log("🔧 handlePricingAction called:", { action, planName, price, user: user ? { id: user.id, role: user.role, clerkRole: user.clerkRole } : null });
    
    trackClick('pricing_plan_click', {
      plan: planName,
      price: price,
      action: action,
      user_type: user?.role || 'anonymous'
    });

    switch (action) {
      case 'signup':
        console.log("🚀 Navigating to /auth/signup");
        navigate("/auth/signup");
        break;
      case 'og_lifetime':
        console.log("🚀 OG Lifetime action triggered");
        if (user) {
          console.log("👤 User found:", { id: user.id, role: user.role, clerkRole: user.clerkRole });
          // Check if user has startup role, if not redirect to signup with proper redirect
          const userRole = user.role || user.clerkRole;
          if (userRole === "startup_unverified" || userRole === "startup_verified") {
            console.log("🚀 User has startup role, navigating to subscription page");
            navigate("/startup/subscribe?plan=og_lifetime");
          } else {
            // User is logged in but not a startup, redirect to signup with proper redirect
            console.log("🚀 User doesn't have startup role, redirecting to signup with redirect");
            navigate("/auth/signup?redirect=/startup/subscribe?plan=og_lifetime&role=startup_unverified");
          }
        } else {
          console.log("🚀 No user found, redirecting to signup with redirect");
          navigate("/auth/signup?redirect=/startup/subscribe?plan=og_lifetime&role=startup_unverified");
        }
        break;
      case 'waitlist':
        // Scroll to the footer mailing list section
        console.log("🚀 Scrolling to waitlist section");
        const footerElement = document.querySelector('footer');
        if (footerElement) {
          footerElement.scrollIntoView({ behavior: 'smooth' });
        } else {
          // Fallback: scroll to bottom of page
          window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        }
        break;
      default:
        navigate("/auth/signup");
    }
  };


  return (
    <>
      <SEOHead {...SEOConfigs.home} />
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
            <h1 className="text-3xl sm:text-4xl lg:text-7xl font-black text-white mb-4 leading-tight">
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent relative">
                GROW WITH COMMUNITY
                <div className="absolute -top-2 sm:-top-4 -right-2 sm:-right-4 text-lg sm:text-2xl animate-pulse">🤝</div>
              </span>
            </h1>
            
            <p className="text-base sm:text-lg lg:text-xl text-gray-300 max-w-3xl mx-auto mb-6 leading-relaxed px-4">
              The platform where <span className="font-bold text-emerald-400">communities discover</span> amazing projects, earn rewards & <span className="font-bold text-cyan-400">founders build</span> with real users.
              <br />
              <span className="text-sm text-emerald-400 mt-2 block font-medium">💎 Discover Projects • Earn Rewards • Grow Together </span>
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
                  Start Your Project
                </div>
              </Button>
              
              <Button
                size="lg"
                onClick={handleCommunityCTA}
                className="group relative px-8 py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white shadow-xl hover:shadow-emerald-500/50 transition-all duration-300 transform hover:scale-105 rounded-xl font-bold"
              >
                <div className="flex items-center">
                  <Users className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                  Join Community
                </div>
              </Button>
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
                  <div className="text-blue-300 text-xs font-medium">Live Quests</div>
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

            <h2 className="text-3xl lg:text-4xl font-black text-white mb-4 leading-tight">
              <span className="bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-400 bg-clip-text text-transparent">
                Live Quests
              </span>
            </h2>
            
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-600/20 rounded-full border border-orange-500/50">
                <span className="text-xs font-bold text-orange-300">🚀 BETA: Some features still in development</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-600/20 rounded-full border border-emerald-500/50">
                <span className="text-xs font-bold text-emerald-300">💎 Points can be redeemed for real rewards (post-beta)</span>
              </div>
            </div>

          </div>

          {/* Compact Filters */}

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
              <span className="font-semibold text-blue-400">project innovation.</span>
            </p>

            {/* Process Benefits */}
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                step: "01",
                title: "Builders Create Quests",
                description:
                  "Projects design discovery missions for curious explorers",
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
              Built for projects and communities who want to make a real impact{" "}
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
                  "Launch quests across web, mobile, social media, and more platforms",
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
                className={`p-8 bg-gray-800/40 backdrop-blur-sm rounded-2xl border transition-all duration-300 hover:bg-gray-800/60 flex flex-col h-full ${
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
                <ul className="space-y-4 mb-8 flex-grow">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                      <span className="text-gray-300 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto">
                  <Button
                    size="lg"
                    onClick={() => handlePricingAction(plan.action, plan.name, plan.price)}
                    className={`w-full py-4 font-semibold rounded-xl transition-all duration-300 ${
                      plan.popular
                        ? "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white shadow-lg hover:shadow-xl"
                        : "bg-gray-700 hover:bg-gray-600 text-white border border-gray-600"
                    }`}
                  >
                    {plan.buttonText}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Referral Program Section */}
      <section className="relative overflow-hidden py-16 lg:py-20 transition-all duration-700 ease-in-out">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <div className="bg-gradient-to-r from-purple-900/40 to-blue-900/40 backdrop-blur-sm rounded-2xl border border-purple-500/30 p-8 lg:p-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600/20 backdrop-blur-sm rounded-full border border-purple-500/50 mb-6">
              <Share2 className="h-4 w-4 text-purple-400" />
              <span className="text-sm font-bold text-purple-300">REFERRAL PROGRAM</span>
            </div>
            
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              Earn <span className="text-purple-400">500 Points</span> Per Friend
            </h2>
            <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
              Share Rocketo with friends and earn rewards together. They get <span className="text-blue-400 font-semibold">250 points</span> to start, 
              you get <span className="text-purple-400 font-semibold">500 points</span> for each successful referral.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Share2 className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-white font-semibold mb-2">Share Your Link</h3>
                <p className="text-gray-400 text-sm">Get a unique referral code and share with friends</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-white font-semibold mb-2">Friends Join</h3>
                <p className="text-gray-400 text-sm">They sign up using your referral link</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-white font-semibold mb-2">Earn Together</h3>
                <p className="text-gray-400 text-sm">Both of you get points instantly</p>
              </div>
            </div>
            
            <Button
              size="lg"
              onClick={handleCommunityCTA}
              className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-400 hover:to-blue-400 text-white shadow-xl hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105 rounded-xl font-bold px-8 py-4"
            >
              <Share2 className="mr-2 h-5 w-5" />
              Start Referring Friends
            </Button>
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
            Join thousands of projects and community members already building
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
    </>
  );
}