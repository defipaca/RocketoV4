import {
  campaignsService,
  isSupabaseConfigured,
} from "@rocketo/data";
import type { Campaign } from "@rocketo/domain";
import { Button } from "@rocketo/ui";
import { 
  Search, 
  Filter, 
  Award, 
  Calendar, 
  TrendingUp,
  Users,
  Star,
  ArrowRight,
  Sparkles
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function CommunityDashboardClean() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"new" | "reward">("new");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [searchQuery, sortBy]);

  const loadData = async () => {
    try {
      if (!isSupabaseConfigured()) {
        setCampaigns(getDemoCampaigns());
        setError(null);
        setLoading(false);
        return;
      }

      const campaignList = await campaignsService.listPublished({
        q: searchQuery || undefined,
        sort: sortBy,
        limit: 20,
      });
      setCampaigns(campaignList);
      setError(null);
    } catch (error) {
      console.error("Failed to load data:", error);
      setError(error instanceof Error ? error.message : "Failed to load data");
      setCampaigns(getDemoCampaigns());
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
      summary: "Help us test our revolutionary AI writing tool and provide feedback on the user experience.",
      detailsMd: "We're launching a new AI writing assistant and need your help to test it! Complete simple tasks like creating content, testing features, and providing feedback.",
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
      summary: "Share our product launch on social media and help us reach 10K followers milestone!",
      detailsMd: "Join our social media campaign! Share posts, engage with content, and help us build our community across platforms.",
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
      summary: "Be among the first to test our mobile app and help us identify bugs before launch.",
      detailsMd: "We're preparing to launch our mobile app and need beta testers! Download the app, test key features, and report any issues you find.",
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
      summary: "Create engaging content about our platform and win bonus rewards for the best submissions!",
      detailsMd: "Show off your creativity! Create blog posts, videos, or social content about our platform. The best submissions win bonus rewards.",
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
      summary: "Share your thoughts on our latest features and help shape the future of our product.",
      detailsMd: "Your opinion matters! Complete our comprehensive user survey and help us understand what features you want to see next.",
      budgetPoints: 300,
      status: "published" as const,
      createdAt: new Date("2024-01-11"),
      updatedAt: new Date("2024-01-11"),
      publishedAt: new Date("2024-01-11"),
    },
  ];

  if (!isSupabaseConfigured()) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 bg-gray-900 min-h-screen">
        <div className="bg-amber-900/20 border border-amber-700/50 rounded-xl p-6">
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
    <div className="max-w-6xl mx-auto px-4 py-8 bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            {user ? "🎯 Available Quests" : "🎯 Browse Quests"}
          </h1>
          <p className="text-gray-300">
            {user
              ? "Complete quests from verified projects and earn valuable rewards!"
              : "See what quests are available - join to start your adventure!"}
          </p>
        </div>
        {!user && (
          <Button 
            onClick={() => navigate("/auth/signup")}
            className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-6 py-3 rounded-lg font-semibold"
          >
            Join Community
          </Button>
        )}
      </div>

      {/* Join CTA for non-users */}
      {!user && (
        <div className="bg-gradient-to-r from-blue-900/30 to-emerald-900/30 border border-blue-700/50 rounded-xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-3">
            <Sparkles className="h-6 w-6 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">Start Earning in 5 Minutes</h3>
          </div>
          <p className="text-gray-300 mb-4">
            Join our beta community. Complete tasks, earn points, convert to cash or rewards!
          </p>
          <div className="flex gap-3">
            <Button 
              onClick={() => navigate("/auth/signup")}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-6 py-3 rounded-lg font-semibold"
            >
              Join the Community
            </Button>
            <Button 
              variant="outline" 
              onClick={() => navigate("/rewards")}
              className="border border-gray-600 hover:border-emerald-500 text-white hover:text-emerald-400 px-6 py-3 rounded-lg font-semibold"
            >
              View Rewards
            </Button>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/20 border border-red-700/50 rounded-xl p-4 mb-8">
          <h3 className="text-red-300 font-medium mb-2">Error Loading Quests</h3>
          <p className="text-red-200 text-sm">{error}</p>
        </div>
      )}

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search quests..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 placeholder-gray-400"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "new" | "reward")}
            className="pl-10 pr-4 py-3 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 appearance-none"
          >
            <option value="new">Newest First</option>
            <option value="reward">Highest Reward</option>
          </select>
        </div>
      </div>

      {/* Quest Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="bg-gray-800/50 rounded-xl p-6 border border-gray-700/50 animate-pulse"
            >
              <div className="h-4 bg-gray-700 rounded w-3/4 mb-3"></div>
              <div className="h-3 bg-gray-700 rounded w-full mb-2"></div>
              <div className="h-3 bg-gray-700 rounded w-2/3 mb-4"></div>
              <div className="h-8 bg-gray-700 rounded w-full"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign) => (
            <div
              key={campaign.id}
              className="group cursor-pointer transform transition-all duration-300 hover:scale-[1.02]"
              onClick={() => handleViewDetails(campaign.id)}
            >
              <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl p-6 border border-gray-700/50 hover:border-emerald-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/10 h-full flex flex-col">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center">
                      <Star className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white text-sm">
                        {getStartupNameForDemo(campaign.startupId)}
                      </h3>
                      <p className="text-xs text-gray-400">Verified</p>
                    </div>
                  </div>
                  <div className="bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded-full text-xs font-semibold">
                    {campaign.budgetPoints} pts
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h4 className="font-semibold text-white mb-2 line-clamp-2 group-hover:text-emerald-400 transition-colors">
                    {campaign.title}
                  </h4>
                  
                  <p className="text-gray-300 text-sm mb-4 line-clamp-3">
                    {campaign.summary}
                  </p>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-700/50">
                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <div className="flex items-center gap-1">
                      <Award className="h-3 w-3 text-yellow-400" />
                      <span className="font-semibold text-yellow-400">{campaign.budgetPoints.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-blue-400" />
                      <span>{campaign.createdAt.toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="text-emerald-400 group-hover:text-emerald-300 transition-colors">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && campaigns.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">No Quests Found</h3>
          <p className="text-gray-400 mb-4">
            {searchQuery ? "Try adjusting your search terms" : "Check back later for new quests"}
          </p>
          {searchQuery && (
            <Button
              onClick={() => setSearchQuery("")}
              variant="outline"
              className="border border-gray-600 hover:border-emerald-500 text-white hover:text-emerald-400"
            >
              Clear Search
            </Button>
          )}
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
