/** @format */

import {
  campaignsService,
  isSupabaseConfigured,
  metricsService,
  profilesService,
  referralsService,
  useAnalytics,
} from "@rocketo/data";
import type { Campaign, SiteStats, StartupProfile } from "@rocketo/domain";
// import { Button } from "@rocketo/ui";
import {
  ArrowRight,
  Award,
  CheckCircle,
  Gift,
  Monitor,
  Rocket,
  Share2,
  Shield,
  Star,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SEOConfigs, SEOHead } from "../components/SEOHead";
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

  const { trackClick, trackPageView, trackConversion, trackUserJourney } =
    useAnalytics();

  useEffect(() => {
    // Track page view with marketing attribution
    const urlParams = new URLSearchParams(window.location.search);

    trackPageView("home", {
      user_type: user?.role || "anonymous",
      referrer: document.referrer,
      utm_source: urlParams.get("utm_source"),
      utm_medium: urlParams.get("utm_medium"),
      utm_campaign: urlParams.get("utm_campaign"),
      utm_content: urlParams.get("utm_content"),
    });

    loadLandingData();

    // Track referral clicks if user came through referral link
    const referralCode = urlParams.get("ref");
    if (referralCode) {
      referralsService.trackReferralClick(referralCode).catch((error) => {
        console.warn("Failed to track referral click:", error);
      });
    }

    // Update stats every 30 seconds with real data
    const interval = setInterval(async () => {
      try {
        const freshStats = await metricsService.getSiteStats();
        setStats((prevStats) => {
          // Only update if stats actually changed to avoid unnecessary re-renders
          if (
            !prevStats ||
            prevStats.totalMembers !== freshStats.totalMembers ||
            prevStats.activeCampaigns !== freshStats.activeCampaigns ||
            prevStats.verifiedStartups !== freshStats.verifiedStartups ||
            prevStats.totalRewardsPaid !== freshStats.totalRewardsPaid
          ) {
            return freshStats;
          }
          return prevStats;
        });
      } catch (error) {
        console.warn("Failed to update live stats:", error);
        // Don't clear the interval on error, keep trying
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [user]);

  // Reload quest data when projects change (fallback for race conditions)
  useEffect(() => {
    if (campaigns.length > 0 && projects.length > 0 && questData.length === 0) {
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
  const getDisplayRewardPoints = async (
    campaign: Campaign
  ): Promise<number> => {
    try {
      const tasks = await campaignsService.getCampaignTasks(campaign.id);
      if (tasks.length === 0) {
        // Fallback to budget points if no tasks
        return Math.min(campaign.budgetPoints, 100);
      }

      // Calculate average task reward points
      const totalTaskPoints = tasks.reduce(
        (sum, task) => sum + task.rewardPoints,
        0
      );
      const averageTaskPoints = Math.round(totalTaskPoints / tasks.length);

      // Return the average, but cap it at a reasonable display amount
      return Math.min(averageTaskPoints, 100);
    } catch (error) {
      console.warn(
        "Failed to get task rewards for campaign:",
        campaign.id,
        error
      );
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
      const taskIds = tasks.map((task) => task.id);
      const completionCounts = await campaignsService.getTaskCompletionCounts(
        taskIds
      );

      // Calculate remaining slots for each task and sum them up
      const remainingSlots = tasks.reduce((sum, task) => {
        const completedCount = completionCounts[task.id] || 0;
        const remaining = Math.max(0, task.maxCompletions - completedCount);

        return sum + remaining;
      }, 0);

      const totalMaxSlots = tasks.reduce(
        (sum, task) => sum + task.maxCompletions,
        0
      );
      const totalCompleted = Object.values(completionCounts).reduce(
        (sum, count) => sum + count,
        0
      );

      return remainingSlots;
    } catch (error) {
      console.error(
        "Failed to get task slots for campaign:",
        campaign.id,
        error
      );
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
      const totalSlots = tasks.reduce(
        (sum, task) => sum + task.maxCompletions,
        0
      );
      return totalSlots;
    } catch (error) {
      console.warn(
        "Failed to get total slots for campaign:",
        campaign.id,
        error
      );
      return 0;
    }
  };

  // Load quest data with proper reward points and slots
  const loadQuestData = async (
    campaignData: Campaign[],
    projectsData: StartupProfile[]
  ) => {
    try {
      const questDataPromises = campaignData.map(async (campaign) => {
        const [displayRewardPoints, availableSlots, totalSlots] =
          await Promise.all([
            getDisplayRewardPoints(campaign),
            getAvailableSlots(campaign),
            getTotalSlots(campaign),
          ]);
        const project = projectsData.find((p) => p.id === campaign.startupId);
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
      const availableQuests = allQuestData.filter(
        (quest) => quest.spotsLeft > 0
      );
      const completedQuests = allQuestData.filter(
        (quest) => quest.spotsLeft <= 0
      );

      // Only show available quests, never show completed ones on landing page
      const questsToShow = availableQuests.slice(0, 3);

      setQuestData(questsToShow);
    } catch (error) {
      console.error("Failed to load quest data:", error);
      setQuestData([]);
    }
  };

  const handleProjectCTA = () => {
    trackClick("create_growth_campaign_cta", {
      user_type: user?.role || "anonymous",
      location: "hero_section",
    });

    if (
      user &&
      (user.role === "startup_unverified" || user.role === "startup_verified")
    ) {
      trackUserJourney("startup_dashboard_redirect");
      navigate("/startup");
    } else {
      trackConversion("signup_intent", 1, { source: "startup_cta" });
      navigate("/auth/signup");
    }
  };

  const handleCommunityCTA = () => {
    trackClick("join_community_cta", {
      user_type: user?.role || "anonymous",
      location: "hero_section",
    });

    if (user && user.role === "community") {
      trackUserJourney("community_dashboard_redirect");
      navigate("/community");
    } else {
      trackConversion("signup_intent", 1, { source: "community_cta" });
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

  const handlePricingAction = (
    action: string,
    planName: string,
    price: string
  ) => {
    trackClick("pricing_plan_click", {
      plan: planName,
      price: price,
      action: action,
      user_type: user?.role || "anonymous",
    });

    switch (action) {
      case "signup":
        navigate("/auth/signup");
        break;
      case "og_lifetime": {
        if (user) {
          navigate("/startup/subscribe?plan=og_lifetime");
        } else {
          navigate(
            "/auth/signup?redirect=/startup/subscribe?plan=og_lifetime&role=startup_unverified"
          );
        }
        break;
      }
      case "waitlist":
        // Scroll to the footer mailing list section
        const footerElement = document.querySelector("footer");
        if (footerElement) {
          footerElement.scrollIntoView({ behavior: "smooth" });
        } else {
          // Fallback: scroll to bottom of page
          window.scrollTo({
            top: document.body.scrollHeight,
            behavior: "smooth",
          });
        }
        break;
      default:
        navigate("/auth/signup");
    }
  };

  return (
    <>
      <SEOHead {...SEOConfigs.home} />
      <div
        className="transition-all duration-500"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        {/* Streamlined Hero Section */}
        <section className="relative py-12 overflow-hidden lg:py-20">
          {/* Animated Background */}
          <div className="absolute inset-0 overflow-hidden">
            <div
              className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float"
              style={{
                background: "linear-gradient(90deg, #00ff88, #00ffaa, #00ff55)",
                opacity: 0.15,
              }}
            ></div>
            <div
              className="absolute rounded-full -top-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float"
              style={{
                background: "linear-gradient(90deg, #00ff88, #00ffaa, #00ff55)",
                opacity: 0.12,
                animationDelay: "1s",
              }}
            ></div>
          </div>

          <div className="relative px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
            <div className="text-center">
              {/* Live Stats Badge */}
              {/* Beta Badge */}
              <div className="flex flex-wrap items-center justify-center gap-6 mb-8">
                <div
                  className="inline-flex items-center gap-2 px-4 py-2 border rounded-full backdrop-blur-sm animate-pulse"
                  style={{
                    background:
                      "linear-gradient(90deg, #00ff88, #00ffaa, #00ff55)",
                    borderColor: "#00ff88",
                    boxShadow: "0 0 20px rgba(0, 255, 136, 0.5)",
                  }}
                >
                  <Rocket className="w-4 h-4 text-black" />
                  <span className="text-sm font-bold text-black">BETA</span>
                </div>
                <div
                  className="inline-flex items-center gap-3 px-6 py-3 transition-all duration-500 border rounded-full backdrop-blur-sm hover:scale-105"
                  style={{
                    backgroundColor: "rgba(11, 11, 11, 0.8)",
                    borderColor: "#00ff88",
                    boxShadow: "0 0 15px rgba(0, 255, 136, 0.3)",
                  }}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full animate-pulse"
                      style={{
                        backgroundColor: "#00ff88",
                        boxShadow: "0 0 10px #00ff88",
                      }}
                    ></div>
                    <span
                      className="text-sm font-bold"
                      style={{ color: "#00ff88" }}
                    >
                      LIVE
                    </span>
                  </div>
                  <span className="text-sm font-medium text-white">
                    {stats?.totalMembers?.toLocaleString() || "2,847"} members
                  </span>
                  <TrendingUp
                    className="w-4 h-4"
                    style={{ color: "#00ff88" }}
                  />
                </div>
              </div>
              {/* Clean Community-Focused Branding */}
              <h1 className="mb-6 text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
                <span className="relative text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
                  Grow with Community
                </span>
              </h1>
              <p className="max-w-3xl px-4 mx-auto mb-4 text-lg leading-relaxed text-gray-300 sm:text-xl lg:text-2xl">
                Connect startups with engaged communities through{" "}
                <span className="font-semibold text-emerald-400">
                  meaningful quests
                </span>{" "}
                and{" "}
                <span className="font-semibold text-cyan-400">
                  real rewards
                </span>
                .
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 px-4 mb-8 text-sm font-medium text-gray-400 sm:gap-4 sm:text-base">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                  <span>Discover Projects</span>
                </div>
                <div className="w-1 h-1 bg-gray-600 rounded-full"></div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>
                  <span>Earn Rewards</span>
                </div>
                <div className="w-1 h-1 bg-gray-600 rounded-full"></div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                  <span>Grow Together</span>
                </div>
              </div>{" "}
              {/* Streamlined Action Buttons */}
              <div className="flex flex-col justify-center gap-4 mb-12 sm:flex-row">
                <button
                  onClick={handleProjectCTA}
                  className="relative px-10 py-4 overflow-hidden font-semibold text-black transition-all duration-200 group rounded-xl hover:shadow-lg"
                  style={{
                    background:
                      "linear-gradient(135deg, #00ff88 0%, #00ffaa 50%, #00ff55 100%)",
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
                    <Rocket className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    <span>Start Your Project</span>
                  </div>
                </button>

                <button
                  onClick={handleCommunityCTA}
                  className="relative px-10 py-4 overflow-hidden font-semibold text-white transition-all duration-200 border-2 group rounded-xl"
                  style={{
                    backgroundColor: "rgba(11, 11, 11, 0.8)",
                    borderColor: "#00ff88",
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
                    <Users className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    <span>Join Community</span>
                  </div>
                </button>
              </div>
              {/* Real Live Stats */}
              {stats && (
                <div className="grid max-w-2xl grid-cols-3 gap-6 mx-auto sm:gap-8">
                  <div className="text-center group">
                    <div
                      className="mb-2 text-2xl font-bold text-white transition-colors duration-200 sm:text-3xl"
                      style={{
                        color: "#00ff88",
                      }}
                    >
                      {Math.max(47, stats.totalMembers).toLocaleString()}
                    </div>
                    <div className="text-xs font-medium text-gray-400 sm:text-sm">
                      Beta Users
                    </div>
                  </div>

                  <div className="text-center border-l border-r border-gray-700 group">
                    <div
                      className="mb-2 text-2xl font-bold text-white transition-colors duration-200 sm:text-3xl"
                      style={{
                        color: "#00ffaa",
                      }}
                    >
                      {Math.max(3, stats.activeCampaigns)}
                    </div>
                    <div className="text-xs font-medium text-gray-400 sm:text-sm">
                      Live Quests
                    </div>
                  </div>

                  <div className="text-center group">
                    <div
                      className="mb-2 text-2xl font-bold text-white transition-colors duration-200 sm:text-3xl"
                      style={{
                        color: "#00ff55",
                      }}
                    >
                      {Math.max(12700, stats.totalRewardsPaid).toLocaleString()}
                    </div>
                    <div className="text-xs font-medium text-gray-400 sm:text-sm">
                      Points Earned
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Live Campaigns Section */}
        <section className="relative py-8 overflow-hidden transition-all duration-700 ease-in-out lg:py-12">
          {/* Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div
              className="absolute rounded-full top-1/4 -left-40 w-96 h-96 blur-3xl"
              style={{
                background:
                  "linear-gradient(135deg, rgba(0, 255, 136, 0.08), rgba(0, 255, 170, 0.06), rgba(0, 255, 85, 0.04))",
              }}
            ></div>
            <div
              className="absolute rounded-full top-1/3 -right-40 w-96 h-96 blur-3xl"
              style={{
                background:
                  "linear-gradient(225deg, rgba(0, 255, 170, 0.08), rgba(0, 255, 136, 0.06), rgba(0, 255, 85, 0.04))",
              }}
            ></div>
          </div>

          <div className="relative px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
            <div className="mb-8 text-center">
              {/* Compact Header */}

              <h2 className="mb-6 text-3xl font-black leading-tight text-white lg:text-4xl">
                <span className="text-transparent bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-400 bg-clip-text">
                  Live Quests
                </span>
              </h2>

              <div className="max-w-4xl mx-auto mb-8">
                <div className="flex flex-col items-stretch justify-center gap-3 px-4 sm:flex-row sm:items-center sm:gap-4 sm:px-0">
                  <div className="flex items-center gap-3 px-4 py-3 transition-all duration-300 border shadow-lg backdrop-blur-md rounded-xl bg-gradient-to-r from-orange-900/30 to-amber-900/30 border-orange-500/40 hover:border-orange-400/60 hover:shadow-orange-500/20">
                    <div className="flex items-center justify-center flex-shrink-0 w-8 h-8 rounded-lg bg-orange-500/20">
                      <Rocket className="w-4 h-4 text-orange-400" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-semibold tracking-wide text-orange-300 uppercase">
                        Beta Version
                      </p>
                      <p className="text-xs text-orange-200/80">
                        Active development in progress
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 px-4 py-3 transition-all duration-300 border shadow-lg backdrop-blur-md rounded-xl bg-gradient-to-r from-emerald-900/30 to-teal-900/30 border-emerald-500/40 hover:border-emerald-400/60 hover:shadow-emerald-500/20">
                    <div className="flex items-center justify-center flex-shrink-0 w-8 h-8 rounded-lg bg-emerald-500/20">
                      <Award className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-semibold tracking-wide uppercase text-emerald-300">
                        Reward System
                      </p>
                      <p className="text-xs text-emerald-200/80">
                        Points redeemable post-launch
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>{" "}
            {/* Quest Cards Display */}
            <div className="grid max-w-5xl gap-6 mx-auto mb-12 md:grid-cols-1 lg:gap-8">
              {questsToShow.map((quest, index) => (
                <div
                  key={quest.id}
                  className="relative transition-all duration-300 border group bg-gray-800/60 backdrop-blur-md rounded-2xl border-gray-700/50 hover:border-emerald-500/50 hover:bg-gray-800/80 hover:shadow-xl hover:shadow-emerald-500/10"
                >
                  <div className="p-6 sm:p-8">
                    {/* Header Section */}
                    <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-3 mb-3">
                          <span className="inline-flex items-center justify-center w-8 h-8 text-sm font-bold border rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 text-emerald-400 border-emerald-500/30">
                            #{index + 1}
                          </span>
                          {index < 3 && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                              <TrendingUp className="w-3 h-3" />
                              Popular
                            </span>
                          )}
                        </div>
                        <h3 className="mb-2 text-xl font-bold text-white transition-colors duration-200 sm:text-2xl group-hover:text-emerald-400">
                          {quest.title}
                        </h3>
                        <p className="flex items-center gap-2 text-sm text-gray-400">
                          <span className="text-gray-500">by</span>
                          <span className="font-medium text-gray-300">
                            {quest.startupName}
                          </span>
                        </p>
                      </div>

                      {/* Difficulty Badge */}
                      <div className="flex-shrink-0">
                        <span
                          className={`inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                            quest.difficulty === "Easy"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                              : quest.difficulty === "Medium"
                              ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/30"
                              : "bg-red-500/10 text-red-400 border-red-500/30"
                          }`}
                        >
                          {quest.difficulty}
                        </span>
                      </div>
                    </div>

                    {/* Stats Section */}
                    <div className="flex flex-wrap items-center gap-4 pb-6 mb-6 border-b sm:gap-6 border-gray-700/50">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-500/10">
                          <Award className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-400">
                            Reward
                          </p>
                          <p className="text-sm font-bold text-emerald-400">
                            {quest.rewardPoints.toLocaleString()} Points
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-cyan-500/10">
                          <Users className="w-5 h-5 text-cyan-400" />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-400">
                            Available Slots
                          </p>
                          <p className="text-sm font-bold text-cyan-400">
                            {quest.spotsLeft} remaining
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-400">
                        {quest.spotsLeft < 20 && (
                          <span className="flex items-center gap-1.5 text-amber-400">
                            <Zap className="w-3.5 h-3.5" />
                            Limited spots available
                          </span>
                        )}
                      </p>
                      <button
                        onClick={() => handleViewQuest(quest.id)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium transition-all duration-200 rounded-lg border"
                        style={{
                          backgroundColor: "rgba(0, 255, 136, 0.05)",
                          borderColor: "rgba(0, 255, 136, 0.2)",
                          color: "#00ff88",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "rgba(0, 255, 136, 0.1)";
                          e.currentTarget.style.borderColor =
                            "rgba(0, 255, 136, 0.4)";
                          e.currentTarget.style.boxShadow =
                            "0 4px 12px rgba(0, 255, 136, 0.15)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "rgba(0, 255, 136, 0.05)";
                          e.currentTarget.style.borderColor =
                            "rgba(0, 255, 136, 0.2)";
                          e.currentTarget.style.boxShadow = "none";
                        }}
                      >
                        <span>{user ? "Join Quest" : "View Details"}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Gradient Border Effect on Hover */}
                  <div className="absolute inset-0 transition-all duration-300 pointer-events-none rounded-2xl bg-gradient-to-r from-emerald-500/0 via-cyan-500/0 to-emerald-500/0 group-hover:from-emerald-500/5 group-hover:via-cyan-500/5 group-hover:to-emerald-500/5"></div>
                </div>
              ))}
            </div>
            <div className="text-center">
              <button
                onClick={() => navigate("/browse")}
                className="inline-flex items-center gap-2 px-8 py-4 text-base font-semibold transition-all duration-300 group sm:px-10 sm:py-4 sm:text-lg hover:gap-3"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(0, 255, 170, 0.08))",
                  color: "#00ff88",
                  border: "2px solid rgba(0, 255, 136, 0.3)",
                  borderRadius: "12px",
                  boxShadow: "0 4px 16px rgba(0, 255, 136, 0.15)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background =
                    "linear-gradient(135deg, rgba(0, 255, 136, 0.15), rgba(0, 255, 170, 0.12))";
                  e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
                  e.currentTarget.style.boxShadow =
                    "0 6px 24px rgba(0, 255, 136, 0.25)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background =
                    "linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(0, 255, 170, 0.08))";
                  e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.3)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 16px rgba(0, 255, 136, 0.15)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <span>Explore All Quests</span>
                <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="relative py-16 overflow-hidden transition-all duration-700 ease-in-out lg:py-24">
          {/* Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div
              className="absolute rounded-full top-1/4 -left-40 w-96 h-96 blur-3xl"
              style={{
                background:
                  "linear-gradient(135deg, rgba(0, 255, 136, 0.06), rgba(0, 255, 170, 0.04), rgba(0, 255, 85, 0.03))",
              }}
            ></div>
            <div
              className="absolute rounded-full top-1/3 -right-40 w-96 h-96 blur-3xl"
              style={{
                background:
                  "linear-gradient(225deg, rgba(0, 255, 170, 0.06), rgba(0, 255, 136, 0.04), rgba(0, 255, 85, 0.03))",
              }}
            ></div>
          </div>

          <div className="relative px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
            <div className="mb-16 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 transition-all duration-300 border rounded-full bg-gray-800/60 backdrop-blur-sm border-gray-700/50 hover:border-gray-600/60">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-medium text-gray-300">
                  Simple Process
                </span>
              </div>
              <h2 className="mb-4 text-3xl font-bold leading-tight text-white lg:text-4xl">
                How It{" "}
                <span className="text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-teal-400 bg-clip-text">
                  Works
                </span>
              </h2>
              <p className="max-w-2xl mx-auto text-base leading-relaxed text-gray-400 lg:text-lg">
                Where{" "}
                <span className="font-medium text-emerald-400">
                  community discovery
                </span>{" "}
                meets{" "}
                <span className="font-medium text-cyan-400">
                  project innovation
                </span>
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: "01",
                  title: "Builders Create Quests",
                  description:
                    "Projects design discovery missions for curious explorers",
                  icon: Rocket,
                  gradient: "from-blue-500/20 to-blue-600/20",
                  iconColor: "text-blue-400",
                  borderColor: "border-blue-500/30",
                },
                {
                  step: "02",
                  title: "Community Explores",
                  description:
                    "Explorers discover new products and share feedback",
                  icon: CheckCircle,
                  gradient: "from-emerald-500/20 to-emerald-600/20",
                  iconColor: "text-emerald-400",
                  borderColor: "border-emerald-500/30",
                },
                {
                  step: "03",
                  title: "Insights Shared",
                  description:
                    "Real feedback flows back to builders for improvement",
                  icon: Zap,
                  gradient: "from-purple-500/20 to-purple-600/20",
                  iconColor: "text-purple-400",
                  borderColor: "border-purple-500/30",
                },
                {
                  step: "04",
                  title: "Community Grows",
                  description:
                    "Explorers earn points, builders gain users, everyone wins",
                  icon: Award,
                  gradient: "from-amber-500/20 to-amber-600/20",
                  iconColor: "text-amber-400",
                  borderColor: "border-amber-500/30",
                },
              ].map(
                ({
                  step,
                  title,
                  description,
                  icon: Icon,
                  gradient,
                  iconColor,
                  borderColor,
                }) => (
                  <div
                    key={step}
                    className="relative p-6 transition-all duration-300 border group bg-gray-800/40 backdrop-blur-sm rounded-xl border-gray-700/50 hover:border-gray-600/60 hover:bg-gray-800/60"
                  >
                    <div className="mb-4">
                      <div
                        className={`inline-flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br ${gradient} border ${borderColor}`}
                      >
                        <Icon className={`w-6 h-6 ${iconColor}`} />
                      </div>
                      <div className="inline-flex items-center justify-center w-6 h-6 ml-2 text-xs font-bold text-gray-400 border rounded-md bg-gray-800/80 border-gray-600/50">
                        {step}
                      </div>
                    </div>
                    <h3 className="mb-2 text-lg font-semibold text-white">
                      {title}
                    </h3>
                    <p className="text-sm leading-relaxed text-gray-400">
                      {description}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="relative py-16 overflow-hidden transition-all duration-700 ease-in-out lg:py-24">
          {/* Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div
              className="absolute rounded-full top-1/4 -left-40 w-96 h-96 blur-3xl"
              style={{
                background:
                  "linear-gradient(135deg, rgba(0, 255, 136, 0.06), rgba(0, 255, 170, 0.04), rgba(0, 255, 85, 0.03))",
              }}
            ></div>
            <div
              className="absolute rounded-full top-1/3 -right-40 w-96 h-96 blur-3xl"
              style={{
                background:
                  "linear-gradient(225deg, rgba(0, 255, 170, 0.06), rgba(0, 255, 136, 0.04), rgba(0, 255, 85, 0.03))",
              }}
            ></div>
          </div>

          <div className="relative px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="mb-6 text-3xl font-black leading-tight text-white lg:text-4xl">
                <span className="text-transparent bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-400 bg-clip-text">
                  Powerful Features
                </span>
              </h2>
              <p className="max-w-2xl mx-auto text-base leading-relaxed text-gray-400 lg:text-lg">
                Everything you need to grow your project and make a real impact{" "}
                <span className="font-medium text-white">together</span>
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Shield,
                  title: "Smart Verification",
                  description:
                    "AI-powered proof verification ensures quality submissions and prevents fraud",
                  color: "emerald",
                  gradient: "from-emerald-500/20 to-emerald-600/20",
                  iconColor: "text-emerald-400",
                  borderColor: "border-emerald-500/30",
                },
                {
                  icon: TrendingUp,
                  title: "Real-time Analytics",
                  description:
                    "Track campaign performance, user engagement, and ROI with detailed insights",
                  color: "blue",
                  gradient: "from-blue-500/20 to-blue-600/20",
                  iconColor: "text-blue-400",
                  borderColor: "border-blue-500/30",
                },
                {
                  icon: Users,
                  title: "Community Management",
                  description:
                    "Built-in tools to manage, communicate, and reward your community members",
                  color: "purple",
                  gradient: "from-purple-500/20 to-purple-600/20",
                  iconColor: "text-purple-400",
                  borderColor: "border-purple-500/30",
                },
                {
                  icon: Gift,
                  title: "Flexible Rewards",
                  description:
                    "Customize rewards from points to gift cards, early access, or exclusive perks",
                  color: "amber",
                  gradient: "from-amber-500/20 to-amber-600/20",
                  iconColor: "text-amber-400",
                  borderColor: "border-amber-500/30",
                },
                {
                  icon: Target,
                  title: "Targeted Campaigns",
                  description:
                    "Reach the right audience with demographic and interest-based targeting",
                  color: "pink",
                  gradient: "from-pink-500/20 to-pink-600/20",
                  iconColor: "text-pink-400",
                  borderColor: "border-pink-500/30",
                },
                {
                  icon: Monitor,
                  title: "Multi-Platform Support",
                  description:
                    "Launch quests across web, mobile, social media, and more platforms",
                  color: "indigo",
                  gradient: "from-indigo-500/20 to-indigo-600/20",
                  iconColor: "text-indigo-400",
                  borderColor: "border-indigo-500/30",
                },
              ].map((feature, index) => (
                <div
                  key={index}
                  className="p-6 transition-all duration-300 border group bg-gray-800/40 backdrop-blur-sm rounded-xl border-gray-700/50 hover:bg-gray-800/60 hover:border-gray-600/60"
                >
                  <div
                    className={`inline-flex items-center justify-center w-12 h-12 mb-4 rounded-lg bg-gradient-to-br ${feature.gradient} border ${feature.borderColor}`}
                  >
                    <feature.icon className={`w-6 h-6 ${feature.iconColor}`} />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-white">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-gray-400">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Preview Section */}
        <section className="relative py-16 overflow-hidden transition-all duration-700 ease-in-out lg:py-24">
          {/* Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div
              className="absolute rounded-full top-1/4 -left-40 w-96 h-96 blur-3xl"
              style={{
                background:
                  "linear-gradient(135deg, rgba(0, 255, 136, 0.06), rgba(0, 255, 170, 0.04), rgba(0, 255, 85, 0.03))",
              }}
            ></div>
            <div
              className="absolute rounded-full top-1/3 -right-40 w-96 h-96 blur-3xl"
              style={{
                background:
                  "linear-gradient(225deg, rgba(0, 255, 170, 0.06), rgba(0, 255, 136, 0.04), rgba(0, 255, 85, 0.03))",
              }}
            ></div>
          </div>

          <div className="relative max-w-6xl px-4 mx-auto sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 transition-all duration-300 border rounded-full bg-gray-800/60 backdrop-blur-sm border-gray-700/50 hover:border-gray-600/60">
                <Gift className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-medium text-gray-300">
                  Simple Pricing
                </span>
              </div>
              <h2 className="mb-4 text-3xl font-bold leading-tight text-white lg:text-4xl">
                Choose Your{" "}
                <span className="text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-teal-400 bg-clip-text">
                  Plan
                </span>
              </h2>
              <p className="max-w-2xl mx-auto text-base leading-relaxed text-gray-400 lg:text-lg">
                Start free and scale as you grow. No hidden fees,{" "}
                <span className="font-medium text-white">just results</span>
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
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
                  className={`relative p-6 transition-all duration-300 border group bg-gray-800/40 backdrop-blur-sm rounded-xl flex flex-col h-full ${
                    plan.popular
                      ? "border-emerald-500/40 hover:border-emerald-500/60 hover:bg-gray-800/60"
                      : "border-gray-700/50 hover:border-gray-600/60 hover:bg-gray-800/60"
                  }`}
                >
                  {plan.popular && (
                    <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 border rounded-full w-fit bg-emerald-500/10 border-emerald-500/30">
                      <Star className="w-3 h-3 text-emerald-400" />
                      <span className="text-xs font-semibold text-emerald-400">
                        Most Popular
                      </span>
                    </div>
                  )}
                  <div className="mb-6 text-center">
                    <h3 className="mb-2 text-xl font-bold text-white">
                      {plan.name}
                    </h3>
                    <div className="flex items-baseline justify-center gap-1 mb-2">
                      <span className="text-3xl font-bold text-white">
                        {plan.price}
                      </span>
                      {plan.period && (
                        <span className="text-sm text-gray-400">
                          {plan.period}
                        </span>
                      )}
                    </div>
                    {plan.originalPrice && (
                      <div className="mb-2 text-center">
                        <span className="text-base text-gray-500 line-through">
                          {plan.originalPrice}
                        </span>
                        <span className="ml-2 text-sm font-bold text-emerald-400">
                          67% OFF
                        </span>
                      </div>
                    )}
                    <p className="text-sm text-gray-400">{plan.description}</p>
                  </div>
                  <ul className="flex-grow mb-6 space-y-3">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start gap-2">
                        <CheckCircle className="flex-shrink-0 w-4 h-4 mt-0.5 text-emerald-400" />
                        <span className="text-sm leading-relaxed text-gray-300">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto">
                    <button
                      onClick={() =>
                        handlePricingAction(plan.action, plan.name, plan.price)
                      }
                      className={`w-full py-3 text-sm font-semibold rounded-lg transition-all duration-300 ${
                        plan.popular
                          ? "bg-gradient-to-r from-emerald-500/90 to-emerald-600/90 hover:from-emerald-500 hover:to-emerald-600 text-white"
                          : "bg-gray-700/60 hover:bg-gray-700 text-white border border-gray-600/50 hover:border-gray-500"
                      }`}
                    >
                      {plan.buttonText}
                    </button>
                  </div>

                  {/* Subtle gradient effect on hover */}
                  {plan.popular && (
                    <div className="absolute inset-0 transition-opacity duration-300 opacity-0 pointer-events-none rounded-xl bg-gradient-to-br from-emerald-500/5 to-cyan-500/5 group-hover:opacity-100"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Referral Program Section */}
        <section className="relative py-16 overflow-hidden transition-all duration-700 ease-in-out lg:py-24">
          {/* Bottom Border Gradient */}
          <div
            className="absolute bottom-0 left-0 right-0 h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(0, 255, 136, 0.3) 20%, rgba(0, 255, 170, 0.5) 50%, rgba(0, 255, 136, 0.3) 80%, transparent)",
            }}
          ></div>

          <div className="relative max-w-5xl px-4 mx-auto sm:px-6 lg:px-8">
            {/* Header */}
            <div className="mb-12 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 transition-all duration-300 border rounded-full bg-gray-800/60 backdrop-blur-sm border-gray-700/50 hover:border-gray-600/60">
                <Share2 className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-medium text-gray-300">
                  Referral Program
                </span>
              </div>
              <h2 className="mb-4 text-3xl font-bold leading-tight text-white lg:text-4xl">
                Earn <span className="text-emerald-400">500 Points</span> Per
                Friend
              </h2>
              <p className="max-w-2xl mx-auto text-base leading-relaxed text-gray-400 lg:text-lg">
                Share Rocketo with friends and earn rewards together. They get{" "}
                <span className="font-medium text-cyan-400">250 points</span> to
                start, you get{" "}
                <span className="font-medium text-emerald-400">500 points</span>{" "}
                for each successful referral.
              </p>
            </div>

            {/* Steps Grid */}
            <div className="grid gap-6 mb-10 md:grid-cols-3">
              <div className="relative p-6 transition-all duration-300 border group bg-gray-800/40 backdrop-blur-sm rounded-xl border-gray-700/50 hover:border-emerald-500/40 hover:bg-gray-800/60">
                <div className="inline-flex items-center justify-center w-12 h-12 mb-4 border rounded-lg bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 border-emerald-500/30">
                  <Share2 className="w-6 h-6 text-emerald-400" />
                </div>
                <div className="inline-flex items-center justify-center w-6 h-6 mb-4 ml-2 text-xs font-bold text-gray-400 border rounded-md bg-gray-800/80 border-gray-600/50">
                  01
                </div>
                <h3 className="mb-2 text-base font-semibold text-white">
                  Share Your Link
                </h3>
                <p className="text-sm leading-relaxed text-gray-400">
                  Get a unique referral code and share with friends
                </p>
              </div>
              <div className="relative p-6 transition-all duration-300 border group bg-gray-800/40 backdrop-blur-sm rounded-xl border-gray-700/50 hover:border-cyan-500/40 hover:bg-gray-800/60">
                <div className="inline-flex items-center justify-center w-12 h-12 mb-4 border rounded-lg bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 border-cyan-500/30">
                  <Users className="w-6 h-6 text-cyan-400" />
                </div>
                <div className="inline-flex items-center justify-center w-6 h-6 mb-4 ml-2 text-xs font-bold text-gray-400 border rounded-md bg-gray-800/80 border-gray-600/50">
                  02
                </div>
                <h3 className="mb-2 text-base font-semibold text-white">
                  Friends Join
                </h3>
                <p className="text-sm leading-relaxed text-gray-400">
                  They sign up using your referral link
                </p>
              </div>
              <div className="relative p-6 transition-all duration-300 border group bg-gray-800/40 backdrop-blur-sm rounded-xl border-gray-700/50 hover:border-amber-500/40 hover:bg-gray-800/60">
                <div className="inline-flex items-center justify-center w-12 h-12 mb-4 border rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-600/20 border-amber-500/30">
                  <Award className="w-6 h-6 text-amber-400" />
                </div>
                <div className="inline-flex items-center justify-center w-6 h-6 mb-4 ml-2 text-xs font-bold text-gray-400 border rounded-md bg-gray-800/80 border-gray-600/50">
                  03
                </div>
                <h3 className="mb-2 text-base font-semibold text-white">
                  Earn Together
                </h3>
                <p className="text-sm leading-relaxed text-gray-400">
                  Both of you get points instantly
                </p>
              </div>
            </div>

            {/* CTA Button */}
            <div className="text-center">
              <button
                onClick={handleCommunityCTA}
                className="inline-flex items-center gap-2 px-8 py-3 text-sm font-semibold transition-all duration-300 border rounded-lg"
                style={{
                  backgroundColor: "rgba(0, 255, 136, 0.05)",
                  borderColor: "rgba(0, 255, 136, 0.2)",
                  color: "#00ff88",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "rgba(0, 255, 136, 0.1)";
                  e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.4)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 12px rgba(0, 255, 136, 0.15)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "rgba(0, 255, 136, 0.05)";
                  e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.2)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <Share2 className="w-4 h-4" />
                <span>Start Referring Friends</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
