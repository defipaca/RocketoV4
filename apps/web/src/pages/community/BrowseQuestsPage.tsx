import {
  campaignsService,
  isSupabaseConfigured,
} from "@rocketo/data";
import type { Campaign } from "@rocketo/domain";
import { Button } from "@rocketo/ui";
import { Search, TrendingUp, Zap, Trophy, Star, Filter, Gamepad2, Target, Crown, Users, Clock } from "lucide-react";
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
  }, [searchQuery, sortBy, filterBy]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Always try to load real data first
      const data = await campaignsService.listPublished({
        limit: 50,
        q: searchQuery || undefined,
        sort: sortBy === "new" ? "new" : sortBy === "reward" ? "reward" : "new",
      });
      
      // If we have real campaigns, use them
      if (data && data.length > 0) {
        setCampaigns(data);
        setError(null);
      } else {
        // Only show demo data if no real campaigns exist (for beta experience)
        console.log("No real campaigns found, showing demo data for beta experience");
        setCampaigns(getDemoCampaigns());
        setError(null);
      }
    } catch (err) {
      console.error("Failed to load campaigns:", err);
      setError("Failed to load quests. Please try again later.");
      // Fallback to demo data only if there's an error
      setCampaigns(getDemoCampaigns());
    } finally {
      setLoading(false);
    }
  };

  // TODO: Remove demo data when real campaigns are available
  // This is temporary for beta experience only
  const getDemoCampaigns = (): Campaign[] => [
    {
      id: "demo-1",
      title: "🚀 Acme Launch — Follow & Join",
      summary: "Help us launch Acme by following our social accounts and joining our community! Complete these simple social tasks to earn points and rewards.",
      status: "published",
      budgetPoints: 1000,
      totalParticipants: 47,
      createdAt: new Date(),
      updatedAt: new Date(),
      startupId: "demo-startup-acme",
      detailsMd: `We're launching Acme and need your help to build our community across all platforms. Complete these simple social tasks to earn points and rewards!

## What you'll do:
- Follow our Twitter account
- Retweet our launch announcement  
- Follow us on Instagram
- Join our Discord community
- Star our GitHub repository

All tasks are API-verified where possible for instant rewards!`,
    },
    {
      id: "demo-2", 
      title: "📱 Beta Test Mobile Finance App",
      summary: "Help us improve our personal finance tracking app by testing key features and providing detailed feedback.",
      status: "published",
      budgetPoints: 1500,
      totalParticipants: 23,
      createdAt: new Date(),
      updatedAt: new Date(),
      startupId: "demo-startup-2",
      detailsMd: `Test our revolutionary personal finance app and help us improve the user experience. Your feedback is crucial for our launch!

## What you'll do:
- Download and test the app
- Complete key user flows
- Provide detailed feedback
- Report any bugs you find

Earn points for each completed task and bonus points for detailed feedback!`,
    },
    {
      id: "demo-3",
      title: "🎮 Gaming Community Feedback",
      summary: "Share your thoughts on our new multiplayer features and help shape the future of our gaming platform.",
      status: "published", 
      budgetPoints: 5000,
      totalParticipants: 89,
      createdAt: new Date(),
      updatedAt: new Date(),
      startupId: "demo-startup-3",
      detailsMd: `We're building the next generation of multiplayer gaming and need your input! Help us create amazing experiences.

## What you'll do:
- Play our beta multiplayer modes
- Test new features and mechanics
- Provide gameplay feedback
- Participate in community discussions

High-value rewards for detailed feedback and bug reports!`,
    },
    {
      id: "demo-4",
      title: "💡 Product Design Challenge",
      summary: "Participate in our design thinking workshop and help us create the next generation of user interfaces.",
      status: "published",
      budgetPoints: 3200,
      totalParticipants: 156,
      createdAt: new Date(),
      updatedAt: new Date(),
      startupId: "demo-startup-4",
      detailsMd: `Join our design thinking workshop and help shape the future of user interfaces. Your creativity matters!

## What you'll do:
- Participate in design workshops
- Create mockups and prototypes
- Provide design feedback
- Collaborate with our team

Creative contributions earn bonus points!`,
    },
    {
      id: "demo-5",
      title: "🔍 Market Research Survey",
      summary: "Complete our comprehensive market research survey and help us understand our target audience better.",
      status: "published",
      budgetPoints: 800,
      totalParticipants: 234,
      createdAt: new Date(),
      updatedAt: new Date(),
      startupId: "demo-startup-5",
      detailsMd: `Help us understand our market better by completing our comprehensive research survey. Your insights are valuable!

## What you'll do:
- Complete detailed survey questions
- Share your preferences and opinions
- Provide demographic information
- Help us understand user behavior

Quick and easy way to earn points!`,
    },
    {
      id: "demo-6",
      title: "🎨 Creative Content Contest",
      summary: "Show off your creativity! Create engaging content about our platform and win bonus rewards.",
      status: "published",
      budgetPoints: 4000,
      totalParticipants: 67,
      createdAt: new Date(),
      updatedAt: new Date(),
      startupId: "demo-startup-6",
      detailsMd: `Unleash your creativity and create amazing content about our platform! The best submissions win bonus rewards.

## What you'll do:
- Create social media content
- Design graphics and visuals
- Write blog posts or articles
- Produce video content

Top submissions earn bonus points and recognition!`,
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

  const handleSignUpPrompt = () => {
    navigate("/auth/signup");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-12 lg:py-16">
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
            </h1>
            
            <p className="text-lg lg:text-xl text-gray-300 max-w-2xl mx-auto mb-8">
              Discover amazing startups, complete quests, and earn points that can be redeemed for rewards!
              <br />
              <span className="text-emerald-400 font-bold">💎 Points can potentially be redeemed for cash & rewards (post-beta)</span>
            </p>

            {!user && (
              <div className="bg-gradient-to-r from-emerald-900/30 to-cyan-900/30 rounded-xl p-6 border border-emerald-500/30 mb-8 max-w-lg mx-auto">
                <div className="flex items-center gap-3 mb-3">
                  <Crown className="h-6 w-6 text-emerald-400" />
                  <h3 className="text-lg font-semibold text-white">Start Your Quest Journey</h3>
                </div>
                <p className="text-gray-300 text-sm mb-4">
                  Join our beta community and start earning points that can potentially be redeemed for cash and rewards!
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

        </div>
      </section>

      {/* Filters Section */}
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

          {/* Arcade List View - Similar to Landing Page */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400 mx-auto mb-4"></div>
              <p className="text-gray-400">Loading epic quests...</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredCampaigns.map((campaign, index) => (
                <div
                  key={campaign.id}
                  className="group cursor-pointer transform transition-all duration-300 hover:scale-[1.02]"
                  onClick={() => handleQuestClick(campaign.id)}
                >
                  <div className={`relative bg-gradient-to-r ${
                    index === 0 ? 'from-yellow-900/40 to-orange-900/40 border-yellow-500/50' :
                    index === 1 ? 'from-gray-700/40 to-gray-600/40 border-gray-400/50' :
                    index === 2 ? 'from-orange-900/40 to-red-900/40 border-orange-500/50' :
                    'from-gray-800/40 to-gray-700/40 border-gray-600/30'
                  } backdrop-blur-sm rounded-2xl border p-6 hover:scale-[1.02] transition-all duration-500 shadow-lg hover:shadow-2xl`}>
                    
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
                            🎯 {campaign.title}
                          </h3>
                          <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                            campaign.budgetPoints <= 1000 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50' :
                            campaign.budgetPoints <= 3000 ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/50' :
                            'bg-red-500/20 text-red-300 border border-red-500/50'
                          }`}>
                            {campaign.budgetPoints <= 1000 ? '🟢 EASY' : campaign.budgetPoints <= 3000 ? '🟡 MEDIUM' : '🔴 HARD'}
                          </div>
                        </div>
                        
                        <p className="text-gray-300 mb-4 leading-relaxed">{campaign.summary}</p>
                        
                        {/* Gaming Stats Row */}
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-2 text-emerald-400">
                            <Trophy className="h-4 w-4" />
                            <span className="font-bold">{campaign.budgetPoints.toLocaleString()} XP</span>
                          </div>
                          <div className="flex items-center gap-2 text-cyan-400">
                            <Users className="h-4 w-4" />
                            <span className="font-bold">{campaign.totalParticipants || Math.floor(Math.random() * 100) + 10} slots</span>
                          </div>
                          <div className="flex items-center gap-2 text-purple-400">
                            <Star className="h-4 w-4" />
                            <span className="font-bold">{Math.floor(Math.random() * 5) + 1} missions</span>
                          </div>
                          <div className="text-orange-400 font-bold text-sm">
                            ⏱️ {Math.floor(Math.random() * 7) + 1} days left
                          </div>
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="ml-6">
                        <div className="bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-white shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 transform hover:scale-110 px-6 py-3 font-bold rounded-xl">
                          <span className="flex items-center gap-2">
                            🚀 {user ? 'Join Quest' : 'View Details'}
                          </span>
                        </div>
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

                    {/* Hover Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-cyan-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {filteredCampaigns.length === 0 && !loading && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-xl font-bold text-white mb-2">No quests available</h3>
              <p className="text-gray-400 mb-6">No quests are currently available. Check back later for new opportunities!</p>
              {campaigns.length === 0 && (
                <p className="text-sm text-gray-500 mb-4">
                  Showing demo data for beta experience. Real quests will appear here when available.
                </p>
              )}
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