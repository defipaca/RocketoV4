import {
  campaignsService,
  isSupabaseConfigured,
} from "@rocketo/data";
import type { Campaign } from "@rocketo/domain";
import { Button, CampaignCard } from "@rocketo/ui";
import { Search, TrendingUp, Zap, Trophy, Star, Filter, Gamepad2, Target, Crown } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function BrowseQuestsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"new" | "reward" | "trending">("trending");
  const [filterBy, setFilterBy] = useState<"all" | "easy" | "medium" | "hard">("all");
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

      setLoading(true);
      const data = await campaignsService.getActiveCampaigns({
        limit: 50,
        search: searchQuery || undefined,
        sortBy: sortBy === "new" ? "created_at" : "total_budget_points",
        sortOrder: sortBy === "new" ? "desc" : "desc",
      });
      setCampaigns(data);
      setError(null);
    } catch (err) {
      console.error("Failed to load campaigns:", err);
      setError("Failed to load quests. Please try again later.");
      setCampaigns(getDemoCampaigns());
    } finally {
      setLoading(false);
    }
  };

  const getDemoCampaigns = (): Campaign[] => [
    {
      id: "demo-1",
      title: "🚀 Try Our New AI Writing Tool",
      summary: "Test our revolutionary AI writing assistant and provide feedback",
      status: "active",
      budgetPoints: 2500,
      totalParticipants: 47,
      createdAt: new Date(),
      updatedAt: new Date(),
      startupId: "demo-startup",
    },
    {
      id: "demo-2", 
      title: "📱 Beta Test Mobile Finance App",
      summary: "Help us improve our personal finance tracking app",
      status: "active",
      budgetPoints: 1500,
      totalParticipants: 23,
      createdAt: new Date(),
      updatedAt: new Date(),
      startupId: "demo-startup-2",
    },
    {
      id: "demo-3",
      title: "🎮 Gaming Community Feedback",
      summary: "Share your thoughts on our new multiplayer features",
      status: "active", 
      budgetPoints: 5000,
      totalParticipants: 89,
      createdAt: new Date(),
      updatedAt: new Date(),
      startupId: "demo-startup-3",
    }
  ];

  const filteredCampaigns = campaigns.filter(campaign => {
    if (filterBy === "all") return true;
    
    const points = campaign.budgetPoints;
    if (filterBy === "easy") return points <= 1000;
    if (filterBy === "medium") return points > 1000 && points <= 3000;
    if (filterBy === "hard") return points > 3000;
    
    return true;
  });

  const handleQuestClick = (questId: string) => {
    if (user) {
      navigate(`/community/quest/${questId}`);
    } else {
      navigate(`/browse/quest/${questId}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      {/* Gamified Hero Section */}
      <section className="relative overflow-hidden py-12 lg:py-20">
        {/* Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800/80 backdrop-blur-sm rounded-full border border-gray-700 mb-6">
              <Gamepad2 className="h-4 w-4 text-emerald-400 animate-pulse" />
              <span className="text-sm font-medium text-gray-300">Quest Hub</span>
            </div>
            
            <h1 className="text-4xl lg:text-6xl font-black text-white mb-4 leading-tight">
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Explore Quests
              </span>
              <div className="absolute -top-4 -right-4 text-2xl animate-bounce">🎮</div>
            </h1>
            
            <p className="text-lg lg:text-xl text-gray-300 max-w-2xl mx-auto mb-8">
              Discover amazing startups, complete quests, and earn points that convert to real cash!
              <br />
              <span className="text-emerald-400 font-bold">Earn points that convert to rewards! 💎</span>
            </p>

            {!user && (
              <div className="bg-gradient-to-r from-emerald-900/30 to-cyan-900/30 rounded-xl p-6 border border-emerald-500/30 mb-8 max-w-lg mx-auto">
                <div className="flex items-center gap-3 mb-3">
                  <Crown className="h-6 w-6 text-emerald-400" />
                  <h3 className="text-lg font-semibold text-white">Start Your Quest Journey</h3>
                </div>
                <p className="text-gray-300 text-sm mb-4">
                Join our beta community and start earning points redeemable for rewards through quests!
                </p>
                <Button 
                  onClick={() => navigate("/auth/signup")}
                  className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400"
                >
                  🚀 Start Earning Now
                </Button>
              </div>
            )}
          </div>

          {/* Simple Quest Stats */}
<div className="flex justify-center mb-8">
  <div className="bg-gradient-to-r from-emerald-900/40 to-cyan-900/40 rounded-xl p-6 border border-emerald-500/30 text-center">
    <div className="text-4xl font-black text-emerald-400 mb-2">
      {filteredCampaigns.length}
    </div>
    <div className="text-emerald-300 font-medium text-lg">Active Quests</div>
    <div className="text-xs text-gray-400 mt-1">Ready to complete</div>
  </div>
</div>
        </div>
      </section>

      {/* Gamified Filters */}
      <section className="px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gray-800/40 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 mb-8">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="🔍 Search for quests..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-700/50 border border-gray-600 text-white rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 placeholder-gray-400 transition-all"
                />
              </div>

              {/* Difficulty Filter */}
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  value={filterBy}
                  onChange={(e) => setFilterBy(e.target.value as any)}
                  className="pl-10 pr-8 py-3 bg-gray-700/50 border border-gray-600 text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none cursor-pointer"
                >
                  <option value="all">All Difficulty</option>
                  <option value="easy">🟢 Easy (≤1000 pts)</option>
                  <option value="medium">🟡 Medium (1001-3000 pts)</option>
                  <option value="hard">🔴 Hard (3000+ pts)</option>
                </select>
              </div>

              {/* Sort */}
              <div className="relative">
                <TrendingUp className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="pl-10 pr-8 py-3 bg-gray-700/50 border border-gray-600 text-white rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 appearance-none cursor-pointer"
                >
                  <option value="trending">🔥 Trending</option>
                  <option value="reward">💎 Highest Reward</option>
                  <option value="new">⚡ Newest</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quest Grid */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400 mx-auto mb-4"></div>
              <p className="text-gray-400">Loading epic quests...</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCampaigns.map((campaign, index) => (
                <div
                  key={campaign.id}
                  className="group cursor-pointer transform transition-all duration-300 hover:scale-105"
                  onClick={() => handleQuestClick(campaign.id)}
                >
                  <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/60 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 hover:border-emerald-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10">
                    {/* Quest Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${
                          campaign.budgetPoints <= 1000 ? 'bg-green-400' :
                          campaign.budgetPoints <= 3000 ? 'bg-yellow-400' : 'bg-red-400'
                        } animate-pulse`}></div>
                        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                          {campaign.budgetPoints <= 1000 ? 'Easy Quest' :
                           campaign.budgetPoints <= 3000 ? 'Medium Quest' : 'Hard Quest'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-400" />
                        <span className="text-sm font-bold text-yellow-400">
                          {campaign.budgetPoints}
                        </span>
                      </div>
                    </div>

                    {/* Quest Title */}
                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-emerald-400 transition-colors line-clamp-2">
                      {campaign.title}
                    </h3>

                    {/* Quest Description */}
                    <p className="text-gray-300 text-sm mb-4 line-clamp-2">
                      {campaign.summary}
                    </p>

                    {/* Quest Stats */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-700/50">
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        <div className="flex items-center gap-1">
                          <Target className="h-4 w-4" />
                          <span>{campaign.totalParticipants} completed</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-emerald-400">
                          {campaign.budgetPoints} pts
                        </div>
                        <div className="text-xs text-gray-400">
                          ≈ ${(campaign.budgetPoints / 100).toFixed(2)}
                        </div>
                      </div>
                    </div>
{/* Coming Soon Features */}
<section className="px-4 sm:px-6 lg:px-8 py-12">
  <div className="max-w-7xl mx-auto">
    <h2 className="text-2xl font-bold text-white text-center mb-8">
      �� Coming Soon
    </h2>
    <div className="grid md:grid-cols-2 gap-6">
      {/* Referral System */}
      <div className="bg-gradient-to-r from-purple-900/30 to-pink-900/30 rounded-xl p-6 border border-purple-500/30">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">👥</span>
          <h3 className="text-lg font-semibold text-white">Referral System</h3>
        </div>
        <p className="text-gray-300 text-sm mb-4">
          Invite friends and earn bonus points when they complete their first quest!
        </p>
        <div className="text-xs text-purple-300 bg-purple-900/30 px-2 py-1 rounded-full inline-block">
          Coming Soon
        </div>
      </div>

      {/* Achievement Goals */}
      <div className="bg-gradient-to-r from-blue-900/30 to-cyan-900/30 rounded-xl p-6 border border-blue-500/30">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">🏆</span>
          <h3 className="text-lg font-semibold text-white">Achievement Goals</h3>
        </div>
        <p className="text-gray-300 text-sm mb-4">
          Set personal goals and unlock special rewards for completing quest milestones!
        </p>
        <div className="text-xs text-blue-300 bg-blue-900/30 px-2 py-1 rounded-full inline-block">
          Coming Soon
        </div>
      </div>
    </div>
  </div>
</section>
                    {/* Hover Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {filteredCampaigns.length === 0 && !loading && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-xl font-bold text-white mb-2">No quests found</h3>
              <p className="text-gray-400 mb-6">Try adjusting your search or filters</p>
              <Button onClick={() => {
                setSearchQuery("");
                setFilterBy("all");
              }} className="bg-gradient-to-r from-blue-500 to-purple-500">
                Reset Filters
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

