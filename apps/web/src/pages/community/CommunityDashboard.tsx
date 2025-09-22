import {
  campaignsService,
  isSupabaseConfigured,
  metricsService,
} from "@rocketo/data";
import type { Campaign, SiteStats } from "@rocketo/domain";
import { Button, Card, CardContent } from "@rocketo/ui";
import { 
  Search, 
  TrendingUp, 
  Award, 
  Calendar, 
  Users, 
  Star,
  Share2, 
  ArrowRight,
  Trophy,
  Building,
  Gamepad2,
  Sparkles
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function CommunityDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [stats, setStats] = useState<SiteStats>({
    totalMembers: 0,
    activeCampaigns: 0,
    verifiedStartups: 0,
    totalRewardsPaid: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load recent campaigns and site stats
      const [campaignList, siteStats] = await Promise.all([
        campaignsService.listPublished({ limit: 6 }),
        metricsService.getSiteStats()
      ]);
      
      setCampaigns(campaignList);
      setStats(siteStats);
      setError(null);
    } catch (error) {
      console.error("Failed to load data:", error);
      setError(error instanceof Error ? error.message : "Failed to load data");
      setCampaigns([]); // Show empty state instead of demo data
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (campaignId: string) => {
    if (user) {
      navigate(`/community/project/${campaignId}`);
    } else {
      navigate(`/browse/quest/${campaignId}`);
    }
  };

  const getDemoCampaigns = (): Campaign[] => [
    {
      id: "demo-1",
      startupId: "startup-1",
      title: "Test Our AI Writing Assistant",
      summary:
        "Help us test our revolutionary AI writing tool and provide feedback on the user experience.",
      detailsMd:
        "We're launching a new AI writing assistant and need your help to test it! Complete simple tasks like creating content, testing features, and providing feedback.",
      budgetPoints: 750,
      status: "published" as const,
      createdAt: new Date("2024-01-15"),
      updatedAt: new Date("2024-01-15"),
      publishedAt: new Date("2024-01-15"),
    },
    {
      id: "demo-2",
      startupId: "startup-2",
      title: "Social Media Challenge",
      summary:
        "Share our product launch on social media and help us reach 10K followers milestone!",
      detailsMd:
        "Join our social media campaign! Share posts, engage with content, and help us build our community across platforms.",
      budgetPoints: 500,
      status: "published" as const,
      createdAt: new Date("2024-01-14"),
      updatedAt: new Date("2024-01-14"),
      publishedAt: new Date("2024-01-14"),
    },
    {
      id: "demo-3",
      startupId: "startup-3",
      title: "Beta Test Mobile App",
      summary:
        "Be among the first to test our mobile app and help us identify bugs before launch.",
      detailsMd:
        "We're preparing to launch our mobile app and need beta testers! Download the app, test key features, and report any issues you find.",
      budgetPoints: 1200,
      status: "published" as const,
      createdAt: new Date("2024-01-13"),
      updatedAt: new Date("2024-01-13"),
      publishedAt: new Date("2024-01-13"),
    },
    {
      id: "demo-4",
      startupId: "startup-4",
      title: "Content Creation Contest",
      summary:
        "Create engaging content about our platform and win bonus rewards for the best submissions!",
      detailsMd:
        "Show off your creativity! Create blog posts, videos, or social content about our platform. The best submissions win bonus rewards.",
      budgetPoints: 2000,
      status: "published" as const,
      createdAt: new Date("2024-01-12"),
      updatedAt: new Date("2024-01-12"),
      publishedAt: new Date("2024-01-12"),
    },
    {
      id: "demo-5",
      startupId: "startup-5",
      title: "User Survey & Feedback",
      summary:
        "Share your thoughts on our latest features and help shape the future of our product.",
      detailsMd:
        "Your opinion matters! Complete our comprehensive user survey and help us understand what features you want to see next.",
      budgetPoints: 300,
      status: "published" as const,
      createdAt: new Date("2024-01-11"),
      updatedAt: new Date("2024-01-11"),
      publishedAt: new Date("2024-01-11"),
    },
  ];

  if (!isSupabaseConfigured()) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 bg-gray-900 min-h-screen">
        <div className="bg-amber-900 border border-amber-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-amber-200 mb-2">
            Database Not Configured
          </h2>
          <p className="text-amber-300 mb-4">
            Supabase is not properly configured. To see real quests, you need to:
          </p>
          <ol className="list-decimal list-inside text-amber-300 space-y-1 mb-4">
            <li>Set your VITE_SUPABASE_URL</li>
            <li>Set your VITE_SUPABASE_ANON_KEY</li>
            <li>Run database migrations</li>
          </ol>
          <p className="text-amber-300 text-sm">
            For now, you're seeing demo data to preview the interface.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-900 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">
            {user ? "🎯 Available Quests" : "🎯 Browse Quests"}
          </h1>
          <p className="text-gray-300 mt-1">
            {user
              ? "Complete quests from verified projects and earn valuable rewards!"
              : "See what quests are available - join to start your adventure!"}
          </p>
        </div>
        <div className="flex gap-3">
          {!user && <Button onClick={() => navigate("/auth/signup")}>Join Community</Button>}
          {user && (
            <Button 
              onClick={() => navigate("/community/referrals")}
              variant="outline"
              className="text-purple-400 border-purple-500/50 hover:bg-purple-500/10"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Refer Friends
            </Button>
          )}
          {!user && (
            <Button 
              onClick={() => navigate("/auth/signup")}
              variant="outline"
              className="text-purple-400 border-purple-500/50 hover:bg-purple-500/10"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Earn by Referring
            </Button>
          )}
        </div>
      </div>

     

      {!user && (
        <div className="bg-gradient-to-r from-blue-900/30 to-emerald-900/30 border border-blue-700 rounded-lg p-6 mb-8">
          <div className="flex items-center gap-3 mb-3">
            <Lock className="h-6 w-6 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">Start Earning in 5 Minutes</h3>
          </div>
          <p className="text-gray-300 mb-4">
            Join our beta community. Complete tasks, earn points, convert to cash or rewards!
          </p>
          <div className="flex gap-3">
            <Button onClick={() => navigate("/auth/signup")}>Join the Community</Button>
            <Button variant="outline" onClick={() => navigate("/rewards")} className="text-white font-semibold">
              View Rewards
            </Button>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 mb-8">
          <h3 className="text-red-300 font-medium mb-2">Error Loading Quests</h3>
          <p className="text-red-200 text-sm">{error}</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search quests..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "new" | "reward")}
          className="px-4 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="new">Newest First</option>
          <option value="reward">Highest Reward</option>
        </select>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="bg-gray-800 rounded-xl p-6 shadow-md animate-pulse border border-gray-700"
            >
              <div className="h-4 bg-gray-700 rounded w-3/4 mb-3"></div>
              <div className="h-3 bg-gray-700 rounded w-full mb-2"></div>
              <div className="h-3 bg-gray-700 rounded w-2/3 mb-4"></div>
              <div className="h-8 bg-gray-700 rounded w-full"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {campaigns.map((campaign, index) => (
            <div
              key={campaign.id}
              className="group cursor-pointer transform transition-all duration-300 hover:scale-[1.02]"
              onClick={() => handleViewDetails(campaign.id)}
            >
              <div className="bg-gradient-to-r from-gray-800/60 to-gray-900/60 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 hover:border-emerald-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10">
                <div className="flex items-center gap-4">
                  {/* Quest Rank/Number */}
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-black text-lg group-hover:scale-110 transition-transform duration-300">
                      #{index + 1}
                    </div>
                  </div>

                  {/* Quest Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-white mb-1 group-hover:text-emerald-400 transition-colors line-clamp-1">
                          🎯 {campaign.title}
                        </h3>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm text-emerald-300 font-medium">
                            by {getStartupNameForDemo(campaign.startupId)}
                          </span>
                          <span className="text-xs text-gray-400">•</span>
                          <a 
                            href={`/startup/${campaign.startupId}`}
                            onClick={(e) => e.stopPropagation()}
                            className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                          >
                            View Project →
                          </a>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${
                          campaign.budgetPoints <= 1000 ? 'bg-green-400' :
                          campaign.budgetPoints <= 3000 ? 'bg-yellow-400' : 'bg-red-400'
                        } animate-pulse`}></div>
                        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                          {campaign.budgetPoints <= 1000 ? 'Easy' :
                           campaign.budgetPoints <= 3000 ? 'Medium' : 'Hard'}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-gray-300 text-sm mb-3 line-clamp-2">
                      {campaign.summary}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        <div className="flex items-center gap-1">
                          <Award className="h-4 w-4 text-yellow-400" />
                          <span className="font-bold text-yellow-400">{campaign.budgetPoints.toLocaleString()} pts</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4 text-blue-400" />
                          <span>{campaign.createdAt.toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-emerald-400 group-hover:animate-pulse">
                          START QUEST →
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hover Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-cyan-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function getStartupNameForDemo(startupId: string): string {
  const startupNames = {
    "startup-1": "WriteAI",
    "startup-2": "SocialBoost",
    "startup-3": "MobileFirst",
    "startup-4": "ContentHub",
    "startup-5": "FeedbackPro",
  };

  return startupNames[startupId as keyof typeof startupNames] || "Verified Startup";
}