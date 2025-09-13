import {
  campaignsService,
  profilesService,
} from "@rocketo/data";
import type { Campaign, StartupProfile } from "@rocketo/domain";
import { Button, MarkdownText } from "@rocketo/ui";
import { Search, TrendingUp, Trophy, Star, Filter, Gamepad2, Crown, Users, Building } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function BrowseQuestsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [projects, setProjects] = useState<StartupProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"new" | "reward" | "trending">("trending");
  const [filterBy, setFilterBy] = useState<"all" | "easy" | "medium" | "hard">("all");
  const [viewMode, setViewMode] = useState<"quests" | "projects">("quests");

  useEffect(() => {
    // Always load both campaigns and projects
    loadData();
    loadProjects();
  }, [searchQuery, sortBy, filterBy, viewMode]);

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
      } else {
        // Only show demo data if no real campaigns exist (for beta experience)
        console.log("No real campaigns found, showing demo data for beta experience");
        setCampaigns(getDemoCampaigns());
      }
    } catch (err) {
      console.error("Failed to load campaigns:", err);
      // Fallback to demo data only if there's an error
      setCampaigns(getDemoCampaigns());
    } finally {
      setLoading(false);
    }
  };

  const loadProjects = async () => {
    try {
      const data = await profilesService.listStartups({ limit: 20 });
      setProjects(data || []);
    } catch (err) {
      console.error("Failed to load projects:", err);
      setProjects([]);
    }
  };

  // Demo data for beta experience
  const getDemoCampaigns = (): Campaign[] => {
    return [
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
        title: "🎮 GameFi Quest — Test & Earn",
        summary: "Be among the first to test our new GameFi platform! Complete in-game challenges and provide feedback to earn exclusive rewards.",
        status: "published",
        budgetPoints: 2500,
        totalParticipants: 23,
        createdAt: new Date(),
        updatedAt: new Date(),
        startupId: "demo-startup-gamefi",
        detailsMd: `Join our exclusive GameFi beta testing program! We're looking for passionate gamers to help us refine our platform.

## What you'll do:
- Download and test our GameFi app
- Complete 5 in-game challenges
- Provide detailed feedback
- Share your experience on social media

Rewards include exclusive NFTs and early access to premium features!`,
      },
      {
        id: "demo-3",
        title: "📱 DeFi Wallet — Security Audit",
        summary: "Help us make our DeFi wallet more secure! Test security features and report any vulnerabilities you find.",
        status: "published",
        budgetPoints: 5000,
        totalParticipants: 12,
        createdAt: new Date(),
        updatedAt: new Date(),
        startupId: "demo-startup-defi",
        detailsMd: `We're building the most secure DeFi wallet in the space, and we need your help to test it!

## What you'll do:
- Test wallet security features
- Try to find vulnerabilities (ethically)
- Report bugs and issues
- Provide user experience feedback

High rewards for finding critical security issues!`,
      },
    ];
  };

  const getDifficultyColor = (points: number) => {
    if (points <= 500) return "text-green-400 bg-green-400/10";
    if (points <= 1500) return "text-yellow-400 bg-yellow-400/10";
    return "text-red-400 bg-red-400/10";
  };

  const getDifficultyLabel = (points: number) => {
    if (points <= 500) return "Easy";
    if (points <= 1500) return "Medium";
    return "Hard";
  };

  const filteredCampaigns = campaigns.filter((campaign) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      if (
        !campaign.title.toLowerCase().includes(query) &&
        !campaign.summary.toLowerCase().includes(query)
      ) {
        return false;
      }
    }

    if (filterBy !== "all") {
      const points = campaign.budgetPoints;
      if (filterBy === "easy" && points > 500) return false;
      if (filterBy === "medium" && (points <= 500 || points > 1500)) return false;
      if (filterBy === "hard" && points <= 1500) return false;
    }

    return true;
  });

  const handleQuestClick = (questId: string) => {
    // Always use the same route regardless of authentication status
    navigate(`/quest/${questId}`);
  };

  const getProjectName = (startupId: string): string => {
    console.log("🔍 getProjectName called with startupId:", startupId);
    console.log("🔍 Available projects:", projects.map(p => ({ id: p.id, name: p.name })));
    
    const project = projects.find(p => p.id === startupId);
    console.log("🔍 Found project:", project);
    
    if (project) {
      return project.name;
    }
    
    // Fallback to demo project names
    const demoProjects: Record<string, string> = {
      "demo-startup-acme": "Acme",
      "demo-startup-gamefi": "GameFi Platform",
      "demo-startup-defi": "DeFi Wallet",
    };
    
    return demoProjects[startupId] || "Unknown Project";
  };

  const getProjectLogo = (startupId: string): string | undefined => {
    const project = projects.find(p => p.id === startupId);
    return project?.logoUrl;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-cyan-500/10 to-emerald-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            🎯 Explore Quests
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Discover exciting opportunities to earn rewards while helping innovative projects grow
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search quests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-600/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent backdrop-blur-sm"
              />
            </div>

            {/* View Mode Toggle */}
            <div className="flex bg-gray-800/50 rounded-lg p-1 backdrop-blur-sm">
              <button
                onClick={() => setViewMode("quests")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  viewMode === "quests"
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                <Gamepad2 className="h-4 w-4 inline mr-2" />
                Quests
              </button>
              <button
                onClick={() => setViewMode("projects")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  viewMode === "projects"
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                <Building className="h-4 w-4 inline mr-2" />
                Projects
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            {/* Sort By */}
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-gray-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "new" | "reward" | "trending")}
                className="bg-gray-800/50 border border-gray-600/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="trending">Trending</option>
                <option value="new">Newest</option>
                <option value="reward">Highest Reward</option>
              </select>
            </div>

            {/* Filter By Difficulty */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value as "all" | "easy" | "medium" | "hard")}
                className="bg-gray-800/50 border border-gray-600/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="all">All Difficulties</option>
                <option value="easy">Easy (≤500 pts)</option>
                <option value="medium">Medium (501-1500 pts)</option>
                <option value="hard">Hard (1500+ pts)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-400">
            {viewMode === "quests" 
              ? `Found ${filteredCampaigns.length} quest${filteredCampaigns.length !== 1 ? 's' : ''}`
              : `Found ${projects.length} project${projects.length !== 1 ? 's' : ''}`
            }
          </p>
        </div>

        {/* Content */}
        {viewMode === "quests" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCampaigns.map((campaign) => (
              <div
                key={campaign.id}
                onClick={() => handleQuestClick(campaign.id)}
                className="group cursor-pointer"
              >
                <div className="bg-gradient-to-br from-gray-800/40 to-gray-700/40 backdrop-blur-sm border border-gray-600/30 rounded-xl p-6 hover:border-emerald-500/50 transition-all group-hover:scale-105 group-hover:shadow-2xl group-hover:shadow-emerald-500/10">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {getProjectLogo(campaign.startupId) ? (
                        <img
                          src={getProjectLogo(campaign.startupId)}
                          alt={getProjectName(campaign.startupId)}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <Building className="h-4 w-4 text-white" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold text-white text-sm">
                          {getProjectName(campaign.startupId)}
                        </h3>
                        <p className="text-xs text-gray-400">Quest</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-emerald-400">
                      <Trophy className="h-4 w-4" />
                      <span className="font-bold">{campaign.budgetPoints}</span>
                    </div>
                  </div>

                  {/* Title */}
                  <h2 className="text-lg font-bold text-white mb-3 group-hover:text-emerald-400 transition-colors line-clamp-2">
                    {campaign.title}
                  </h2>

                  {/* Summary */}
                  <div className="text-gray-400 text-sm mb-4 line-clamp-3">
                    <MarkdownText className="text-gray-400 text-sm">{campaign.summary}</MarkdownText>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Users className="h-3 w-3" />
                        <span>{campaign.totalParticipants}</span>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(campaign.budgetPoints)}`}>
                        {getDifficultyLabel(campaign.budgetPoints)}
                      </span>
                    </div>
                    <div className="text-emerald-400 text-sm font-semibold group-hover:text-emerald-300">
                      Join Quest →
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div
                key={project.id}
                className="bg-gradient-to-br from-gray-800/40 to-gray-700/40 backdrop-blur-sm border border-gray-600/30 rounded-xl p-6 hover:border-blue-500/50 transition-all hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/10"
              >
                {/* Header */}
                <div className="flex items-center gap-3 mb-4">
                  {project.logoUrl ? (
                    <img
                      src={project.logoUrl}
                      alt={project.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <Building className="h-6 w-6 text-white" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-white text-lg">
                      {project.name}
                    </h3>
                    <p className="text-sm text-gray-400">Project</p>
                  </div>
                </div>

                {/* Description */}
                <div className="text-gray-400 text-sm mb-4 line-clamp-3">
                  {project.description}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Crown className="h-3 w-3" />
                    <span className="capitalize">{project.status}</span>
                  </div>
                  {project.website && (
                    <a
                      href={project.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 text-sm font-semibold hover:text-blue-300"
                    >
                      Visit Site →
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {viewMode === "quests" && filteredCampaigns.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">No quests found</h3>
            <p className="text-gray-400 mb-6">
              Try adjusting your search or filters to find more quests.
            </p>
            <Button
              onClick={() => {
                setSearchQuery("");
                setFilterBy("all");
                setSortBy("trending");
              }}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Clear Filters
            </Button>
          </div>
        )}

        {viewMode === "projects" && projects.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">No projects found</h3>
            <p className="text-gray-400">
              Check back later for new projects to explore.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}