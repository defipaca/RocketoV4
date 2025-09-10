import {
  campaignsService,
  isSupabaseConfigured,
} from "@rocketo/data";
import type { Campaign } from "@rocketo/domain";
import { Button, CampaignCard } from "@rocketo/ui";
import { Lock, Search, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function CommunityDashboard() {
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
      navigate(`/community/quest/${campaignId}`);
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
      budgetCashCents: 0,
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
      budgetCashCents: 0,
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
      budgetCashCents: 0,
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
      budgetCashCents: 0,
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
      budgetCashCents: 0,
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
    <div className="max-w-full mx-auto px-24 py-8 bg-gray-900 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">
            {user ? "Quest Feed" : "Browse Quests"}
          </h1>
          <p className="text-gray-300 mt-1">
            {user
              ? "Discover quests from verified startups and earn rewards"
              : "See what quests are available - join to start earning!"}
          </p>
        </div>
        {!user && <Button onClick={() => navigate("/auth/signup")}>Join to Participate</Button>}
      </div>

      {!user && (
        <div className="bg-gradient-to-r from-blue-900/30 to-emerald-900/30 border border-blue-700 rounded-lg p-6 mb-8">
          <div className="flex items-center gap-3 mb-3">
            <Lock className="h-6 w-6 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">Ready to Start Earning?</h3>
          </div>
          <p className="text-gray-300 mb-4">
            Join thousands of community members completing quests and earning real rewards.
          </p>
          <div className="flex gap-3">
            <Button onClick={() => navigate("/auth/signup")}>Join the Community</Button>
            <Button variant="outline" onClick={() => navigate("/rewards")}>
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
      ) : campaigns.length === 0 && !error ? (
        <div className="text-center py-12">
          <TrendingUp className="h-16 w-16 text-gray-400 mx-auto mb-6" />
          <h3 className="text-xl font-semibold text-white mb-2">No quests found</h3>
          <p className="text-gray-300">
            {searchQuery ? "Try adjusting your search terms" : "Check back soon for new quests!"}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onViewDetails={handleViewDetails}
              showStartupName={true}
              startupName={getStartupNameForDemo(campaign.startupId)}
            />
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