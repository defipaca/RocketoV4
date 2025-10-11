import { campaignsService, profilesService } from "@rocketo/data";
import type { Campaign, StartupProfile } from "@rocketo/domain";
import { MarkdownText } from "@rocketo/ui";
import {
  Building,
  CheckCircle,
  Crown,
  Gamepad2,
  Rocket,
  Search,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Users,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SEOConfigs, SEOHead } from "../../components/SEOHead";
import { useAuth } from "../../contexts/AuthContext";

export function BrowseQuestsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [projects, setProjects] = useState<StartupProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"new" | "reward" | "trending">(
    "trending"
  );
  // Removed difficulty filter as it's redundant (not calculated from real data)
  const [industryFilter, setIndustryFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"quests" | "projects">("quests");
  const [questTab, setQuestTab] = useState<"active" | "completed">("active");
  const [questStats, setQuestStats] = useState<
    Record<
      string,
      {
        totalSlots: number;
        availableSlots: number;
        completedSlots: number;
        isQuestFull: boolean;
      }
    >
  >({});

  useEffect(() => {
    // Load data based on current view mode
    if (viewMode === "quests") {
      loadData();
    } else {
      loadProjects();
    }
  }, [searchQuery, sortBy, industryFilter, viewMode]);

  // Load projects on initial mount to prevent blank space when toggling
  useEffect(() => {
    if (projects.length === 0) {
      loadProjects();
    }
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Always try to load real data first
      const data = await campaignsService.listPublished({
        limit: 50,
        q: searchQuery || undefined,
        sort: sortBy === "new" ? "new" : sortBy === "reward" ? "reward" : "new",
      });

      setCampaigns(data || []);

      // Load quest statistics for each campaign
      if (data && data.length > 0) {
        await loadQuestStatistics(data);
      }
    } catch (err) {
      console.error("Failed to load campaigns:", err);
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  };

  const loadQuestStatistics = async (campaigns: Campaign[]) => {
    try {
      const statsPromises = campaigns.map(async (campaign) => {
        try {
          const stats = await campaignsService.getQuestStatistics(campaign.id);
          return { campaignId: campaign.id, stats };
        } catch (error) {
          console.error(
            `Failed to get stats for campaign ${campaign.id}:`,
            error
          );
          return {
            campaignId: campaign.id,
            stats: {
              totalSlots: 0,
              availableSlots: 0,
              completedSlots: 0,
              isQuestFull: true,
            },
          };
        }
      });

      const results = await Promise.all(statsPromises);
      const statsMap: Record<string, any> = {};

      results.forEach(({ campaignId, stats }) => {
        statsMap[campaignId] = stats;
      });

      setQuestStats(statsMap);
    } catch (error) {
      console.error("Failed to load quest statistics:", error);
    }
  };

  const loadProjects = async () => {
    try {
      setProjectsLoading(true);
      // Load real verified startups from database
      const realProjects = await profilesService.listVerifiedStartups();

      // Use only real projects - no demo data fallback
      let filteredData = realProjects;

      // Apply search filter
      if (searchQuery) {
        filteredData = filteredData.filter(
          (project: StartupProfile) =>
            project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            project.description
              ?.toLowerCase()
              .includes(searchQuery.toLowerCase())
        );
      }

      // Apply industry filter
      if (industryFilter !== "all") {
        filteredData = filteredData.filter(
          (project: StartupProfile) => project.industry === industryFilter
        );
      }

      setProjects(filteredData);
    } catch (error) {
      console.error("Failed to load projects:", error);
      setProjects([]);
    } finally {
      setProjectsLoading(false);
    }
  };

  // Filter campaigns based on quest tab (active vs completed)
  const filteredCampaigns = campaigns.filter((campaign) => {
    const stats = questStats[campaign.id];
    if (!stats) return true; // Show all if stats not loaded yet

    if (questTab === "active") {
      return !stats.isQuestFull; // Show only active quests
    } else {
      return stats.isQuestFull; // Show only completed quests
    }
  });

  const handleQuestClick = (questId: string) => {
    if (user) {
      navigate(`/community/quest/${questId}`);
    } else {
      navigate(`/browse/quest/${questId}`);
    }
  };

  const getProjectName = (startupId: string): string => {
    const project = projects.find((p) => p.id === startupId);
    return project?.name || "Unknown Project";
  };

  const getProjectDescription = (startupId: string): string => {
    const project = projects.find((p) => p.id === startupId);
    return project?.description || "Amazing project";
  };

  return (
    <>
      <SEOHead {...SEOConfigs.browse} />
      <div
        className="min-h-screen transition-all duration-500"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        {/* Hero Section */}
        <section className="relative py-8 overflow-hidden sm:py-12 lg:py-20">
          {/* Animated Background */}
          <div className="absolute inset-0 overflow-hidden">
            <div
              className="absolute rounded-full -top-20 -right-20 w-40 h-40 sm:-top-40 sm:-right-40 sm:w-80 sm:h-80 blur-3xl animate-cosmic-float"
              style={{
                background: "linear-gradient(90deg, #00ff88, #00ffaa, #00ff55)",
                opacity: 0.15,
              }}
            ></div>
            <div
              className="absolute rounded-full -top-20 -left-20 w-40 h-40 sm:-top-40 sm:-left-40 sm:w-80 sm:h-80 blur-3xl animate-cosmic-float"
              style={{
                background: "linear-gradient(90deg, #00ff88, #00ffaa, #00ff55)",
                opacity: 0.12,
                animationDelay: "1s",
              }}
            ></div>
          </div>

          <div className="relative px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-3 py-2 mb-4 sm:px-4 sm:py-2 sm:mb-6 transition-all duration-300 border rounded-full bg-gray-800/60 backdrop-blur-sm border-gray-700/50 hover:border-gray-600/60">
                <Gamepad2 className="h-3 w-3 sm:h-4 sm:w-4 text-emerald-400" />
                <span className="text-xs sm:text-sm font-medium text-gray-300">
                  Quest Hub
                </span>
              </div>

              <h1 className="mb-4 text-3xl font-bold leading-tight text-white sm:mb-6 sm:text-4xl lg:text-5xl xl:text-6xl">
                <span className="relative text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
                  {viewMode === "quests"
                    ? "Explore Quests"
                    : "Discover Projects"}
                </span>
              </h1>

              <p className="max-w-3xl px-2 mx-auto mb-3 text-base leading-relaxed text-gray-300 sm:px-4 sm:mb-4 sm:text-lg lg:text-xl xl:text-2xl">
                {viewMode === "quests"
                  ? "Discover amazing projects, complete quests, and earn points that can be redeemed for rewards!"
                  : "Explore amazing projects, learn about their missions, and support the projects you believe in!"}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 px-2 mb-6 text-xs font-medium text-gray-400 sm:gap-3 sm:px-4 sm:mb-8 sm:text-sm lg:text-base">
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-emerald-400"></div>
                  <span className="text-xs sm:text-sm">Discover Projects</span>
                </div>
                <div className="w-0.5 h-0.5 sm:w-1 sm:h-1 bg-gray-600 rounded-full"></div>
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-cyan-400"></div>
                  <span className="text-xs sm:text-sm">Earn Rewards</span>
                </div>
                <div className="w-0.5 h-0.5 sm:w-1 sm:h-1 bg-gray-600 rounded-full"></div>
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-blue-400"></div>
                  <span className="text-xs sm:text-sm">Grow Together</span>
                </div>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center justify-center mb-6 sm:mb-8">
                <div className="bg-gray-800/60 backdrop-blur-sm rounded-xl sm:rounded-2xl p-1 sm:p-2 border border-gray-700/50">
                  <div className="flex items-center gap-1 sm:gap-2">
                    <button
                      onClick={() => setViewMode("quests")}
                      className={`flex items-center gap-1 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl transition-all duration-300 text-sm sm:text-base ${
                        viewMode === "quests"
                          ? "bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-lg"
                          : "text-gray-400 hover:text-white hover:bg-gray-700/50"
                      }`}
                    >
                      <Gamepad2 className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="font-semibold">Quests</span>
                    </button>
                    <button
                      onClick={() => setViewMode("projects")}
                      className={`flex items-center gap-1 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl transition-all duration-300 text-sm sm:text-base ${
                        viewMode === "projects"
                          ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg"
                          : "text-gray-400 hover:text-white hover:bg-gray-700/50"
                      }`}
                    >
                      <Building className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="font-semibold">Projects</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Quest Status Tabs (only show when in quests view) */}
              {viewMode === "quests" && (
                <div className="flex items-center justify-center mb-4 sm:mb-6">
                  <div className="bg-gray-800/40 backdrop-blur-sm rounded-lg sm:rounded-xl p-1 border border-gray-700/50">
                    <div className="flex items-center gap-0.5 sm:gap-1">
                      <button
                        onClick={() => setQuestTab("active")}
                        className={`flex items-center gap-1 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-md sm:rounded-lg transition-all duration-300 text-xs sm:text-sm ${
                          questTab === "active"
                            ? "bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-lg"
                            : "text-gray-400 hover:text-white hover:bg-gray-700/50"
                        }`}
                      >
                        <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                        <span className="font-semibold hidden xs:inline">
                          Active Quests
                        </span>
                        <span className="font-semibold xs:hidden">Active</span>
                      </button>
                      <button
                        onClick={() => setQuestTab("completed")}
                        className={`flex items-center gap-1 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-md sm:rounded-lg transition-all duration-300 text-xs sm:text-sm ${
                          questTab === "completed"
                            ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg"
                            : "text-gray-400 hover:text-white hover:bg-gray-700/50"
                        }`}
                      >
                        <XCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                        <span className="font-semibold">Completed</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {!user && (
                <div className="bg-gradient-to-r from-emerald-900/30 to-cyan-900/30 rounded-lg sm:rounded-xl p-4 sm:p-6 border border-emerald-500/30 mb-6 sm:mb-8 max-w-sm sm:max-w-lg mx-auto">
                  <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                    <Crown className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-400" />
                    <h3 className="text-base sm:text-lg font-semibold text-white">
                      Start Your Quest Journey
                    </h3>
                  </div>
                  <p className="text-gray-300 text-xs sm:text-sm mb-3 sm:mb-4">
                    Join our beta community and start earning points that can
                    potentially be redeemed for cash and rewards!
                  </p>
                  <button
                    onClick={() => navigate("/auth/signup")}
                    className="relative w-full px-6 sm:px-10 py-3 sm:py-4 overflow-hidden font-semibold text-black transition-all duration-200 group rounded-lg sm:rounded-xl hover:shadow-lg text-sm sm:text-base"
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
                    <div className="flex items-center justify-center gap-1 sm:gap-2">
                      <Rocket className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      <span>Start Earning Now</span>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Filters Section */}
        <section className="px-3 sm:px-4 lg:px-8 pb-6 sm:pb-8">
          <div className="max-w-7xl mx-auto">
            <div className="bg-gray-800/40 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gray-700/50 mb-6 sm:mb-8">
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                {/* Search */}
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder={
                      viewMode === "quests"
                        ? "Search for quests..."
                        : "Search for projects..."
                    }
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 sm:pl-10 pr-4 py-3 sm:py-3 bg-gray-700/50 border border-gray-600 text-white rounded-lg sm:rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 placeholder-gray-400 transition-all text-sm sm:text-base touch-manipulation min-h-[44px] sm:min-h-[48px]"
                  />
                </div>

                {/* Quest-specific filters */}
                {viewMode === "quests" && (
                  <>
                    {/* Sort */}
                    <div className="relative w-full sm:w-auto sm:min-w-[200px]">
                      <TrendingUp className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="w-full pl-9 sm:pl-10 pr-8 py-3 bg-gray-700/50 border border-gray-600 text-white rounded-lg sm:rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 appearance-none cursor-pointer text-sm sm:text-base touch-manipulation min-h-[44px] sm:min-h-[48px]"
                      >
                        <option value="trending">Trending</option>
                        <option value="reward">Highest Reward</option>
                        <option value="new">Newest</option>
                      </select>
                    </div>
                  </>
                )}

                {/* Project-specific filters */}
                {viewMode === "projects" && (
                  <>
                    {/* Industry Filter */}
                    <div className="relative w-full sm:w-auto sm:min-w-[200px]">
                      <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                      <select
                        value={industryFilter}
                        onChange={(e) => setIndustryFilter(e.target.value)}
                        className="w-full pl-9 sm:pl-10 pr-8 py-3 bg-gray-700/50 border border-gray-600 text-white rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none cursor-pointer text-sm sm:text-base touch-manipulation min-h-[44px] sm:min-h-[48px]"
                      >
                        <option value="all">All Industries</option>
                        <option value="Technology">Technology</option>
                        <option value="Fintech">Fintech</option>
                        <option value="Healthcare">Healthcare</option>
                        <option value="Education">Education</option>
                        <option value="E-commerce">E-commerce</option>
                        <option value="SaaS">SaaS</option>
                        <option value="AI/ML">AI/ML</option>
                        <option value="Blockchain/Crypto">
                          Blockchain/Crypto
                        </option>
                        <option value="Gaming">Gaming</option>
                        <option value="Social Media">Social Media</option>
                        <option value="Real Estate">Real Estate</option>
                        <option value="Food & Beverage">Food & Beverage</option>
                        <option value="Fashion">Fashion</option>
                        <option value="Travel">Travel</option>
                        <option value="Transportation">Transportation</option>
                        <option value="Energy">Energy</option>
                        <option value="Manufacturing">Manufacturing</option>
                        <option value="Media & Entertainment">
                          Media & Entertainment
                        </option>
                        <option value="Non-profit">Non-profit</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Content View */}
        <section className="px-3 sm:px-4 lg:px-8 pb-6 sm:pb-8">
          <div className="max-w-7xl mx-auto">
            {loading || projectsLoading ? (
              <div className="text-center py-8 sm:py-12">
                <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-emerald-400 mx-auto mb-3 sm:mb-4"></div>
                <p className="text-gray-400 text-sm sm:text-base">
                  {viewMode === "quests"
                    ? "Loading quests..."
                    : "Discovering amazing projects..."}
                </p>
              </div>
            ) : viewMode === "quests" ? (
              <div className="space-y-3 sm:space-y-4">
                {filteredCampaigns.map((campaign, index) => {
                  const stats = questStats[campaign.id];
                  const isQuestFull = stats?.isQuestFull || false;
                  const availableSlots = stats?.availableSlots || 0;
                  const totalSlots = stats?.totalSlots || 0;

                  return (
                    <div
                      key={campaign.id}
                      className="group cursor-pointer transform transition-all duration-300 hover:scale-[1.01] sm:hover:scale-[1.02]"
                      onClick={() => handleQuestClick(campaign.id)}
                    >
                      <div
                        className={`relative bg-gradient-to-r ${
                          isQuestFull
                            ? "from-red-900/40 to-orange-900/40 border-red-500/50 opacity-75 grayscale-[0.3]"
                            : index === 0
                            ? "from-yellow-900/40 to-orange-900/40 border-yellow-500/50"
                            : index === 1
                            ? "from-gray-700/40 to-gray-600/40 border-gray-400/50"
                            : index === 2
                            ? "from-orange-900/40 to-red-900/40 border-orange-500/50"
                            : "from-gray-800/40 to-gray-700/40 border-gray-600/30"
                        } backdrop-blur-sm rounded-xl sm:rounded-2xl border p-3 sm:p-4 lg:p-6 hover:scale-[1.01] sm:hover:scale-[1.02] transition-all duration-500 shadow-lg hover:shadow-2xl touch-manipulation`}
                      >
                        {/* Quest Status Badge */}
                        {isQuestFull ? (
                          <div className="absolute -left-3 -top-3 sm:-left-4 sm:-top-4 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-black text-sm sm:text-lg shadow-lg bg-gradient-to-r from-red-500 to-orange-500 text-white">
                            <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6" />
                          </div>
                        ) : (
                          <div
                            className={`absolute -left-3 -top-3 sm:-left-4 sm:-top-4 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-black text-sm sm:text-lg shadow-lg ${
                              index === 0
                                ? "bg-gradient-to-r from-yellow-500 to-orange-500 text-white animate-pulse"
                                : index === 1
                                ? "bg-gradient-to-r from-gray-400 to-gray-500 text-white"
                                : index === 2
                                ? "bg-gradient-to-r from-orange-500 to-red-500 text-white"
                                : "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                            }`}
                          >
                            {index < 3 ? (
                              <Trophy className="h-5 w-5 sm:h-6 sm:w-6" />
                            ) : (
                              <span className="text-xs sm:text-sm">
                                #{index + 1}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Quest Completed Overlay */}
                        {isQuestFull && (
                          <div className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10">
                            <div className="bg-red-600/90 text-white px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs font-bold flex items-center gap-1">
                              <XCircle className="h-3 w-3" />
                              <span className="hidden xs:inline">
                                Quest Full
                              </span>
                              <span className="xs:hidden">Full</span>
                            </div>
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
                          <div className="flex-1 ml-5 sm:ml-6 lg:ml-8">
                            <div className="flex flex-col gap-2 sm:gap-4 mb-3">
                              <div className="flex flex-col xs:flex-row xs:items-center gap-2 xs:gap-4">
                                <h3 className="text-base sm:text-lg lg:text-xl font-bold text-white group-hover:text-cyan-400 transition-colors duration-300 leading-tight">
                                  <Target className="h-4 w-4 sm:h-5 sm:w-5 inline mr-1 sm:mr-2" />
                                  {campaign.title}
                                </h3>
                                <div
                                  className={`px-2 sm:px-3 py-1 rounded-full text-xs font-bold self-start ${
                                    campaign.budgetPoints <= 1000
                                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50"
                                      : campaign.budgetPoints <= 3000
                                      ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/50"
                                      : "bg-red-500/20 text-red-300 border border-red-500/50"
                                  }`}
                                >
                                  {campaign.budgetPoints <= 1000
                                    ? "EASY"
                                    : campaign.budgetPoints <= 3000
                                    ? "MEDIUM"
                                    : "HARD"}
                                </div>
                              </div>
                            </div>

                            {/* Enhanced Project Info */}
                            <div className="flex items-start gap-2 sm:gap-3 mb-3">
                              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                                <Building className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs sm:text-sm text-gray-300 flex items-center gap-1 sm:gap-2 mb-1">
                                  <Trophy className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-400 flex-shrink-0" />
                                  <span className="text-gray-400">by</span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(
                                        `/community/project/${campaign.startupId}`
                                      );
                                    }}
                                    className="text-blue-400 hover:text-blue-300 underline hover:no-underline transition-colors truncate text-xs sm:text-sm"
                                  >
                                    {getProjectName(campaign.startupId)}
                                  </button>
                                </p>
                                <p className="text-xs text-gray-400 line-clamp-2">
                                  {getProjectDescription(campaign.startupId)}
                                </p>
                              </div>
                            </div>

                            <div className="text-gray-300 mb-3 sm:mb-4 leading-relaxed text-sm sm:text-base">
                              <MarkdownText className="text-gray-300 text-sm sm:text-base">
                                {campaign.summary}
                              </MarkdownText>
                            </div>

                            {/* Gaming Stats Row */}
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 lg:gap-6">
                              <div className="flex items-center gap-1 sm:gap-2 text-emerald-400">
                                <Trophy className="h-3 w-3 sm:h-4 sm:w-4" />
                                <span className="font-bold text-xs sm:text-sm">
                                  {campaign.budgetPoints.toLocaleString()}{" "}
                                  <span className="hidden sm:inline">
                                    points
                                  </span>
                                  <span className="sm:hidden">pts</span>
                                </span>
                                <span className="text-xs text-emerald-300 hidden sm:inline">
                                  total budget
                                </span>
                              </div>
                              <div
                                className={`flex items-center gap-1 sm:gap-2 ${
                                  isQuestFull ? "text-red-400" : "text-cyan-400"
                                }`}
                              >
                                <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                                <span className="font-bold text-xs sm:text-sm">
                                  {isQuestFull
                                    ? `Full (${totalSlots}/${totalSlots})`
                                    : `${availableSlots} Left`}
                                </span>
                              </div>
                              <div
                                className={`flex items-center gap-1 sm:gap-2 ${
                                  isQuestFull
                                    ? "text-red-400"
                                    : "text-purple-400"
                                }`}
                              >
                                <Star className="h-3 w-3 sm:h-4 sm:w-4" />
                                <span className="font-bold text-xs sm:text-sm">
                                  {isQuestFull ? "Completed" : "Active"}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Action Button */}
                          <div className="ml-5 sm:ml-6 flex-shrink-0">
                            <button
                              className={`${
                                isQuestFull
                                  ? "bg-gradient-to-r from-gray-500 to-gray-600 text-gray-300 cursor-not-allowed"
                                  : "bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-white shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 transform hover:scale-105 sm:hover:scale-110"
                              } px-4 py-2 sm:px-6 sm:py-3 font-bold rounded-lg sm:rounded-xl flex items-center gap-1 sm:gap-2 text-sm sm:text-base w-full sm:w-auto justify-center`}
                              disabled={isQuestFull}
                            >
                              {isQuestFull ? (
                                <>
                                  <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                                  <span className="hidden sm:inline">
                                    Quest Completed
                                  </span>
                                  <span className="sm:hidden">Completed</span>
                                </>
                              ) : (
                                <>
                                  <Rocket className="h-3 w-3 sm:h-4 sm:w-4" />
                                  <span className="hidden sm:inline">
                                    {user ? "Join Quest" : "View Details"}
                                  </span>
                                  <span className="sm:hidden">
                                    {user ? "Join" : "View"}
                                  </span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Trending Indicator for Top 3 (only for active quests) */}
                        {index < 3 && !isQuestFull && (
                          <div className="absolute top-1 right-1 sm:top-2 sm:right-2">
                            <div className="bg-red-500/20 text-red-300 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-xs font-bold border border-red-500/50 animate-pulse flex items-center gap-0.5 sm:gap-1">
                              <TrendingUp className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                              <span className="hidden xs:inline">TRENDING</span>
                              <span className="xs:hidden">HOT</span>
                            </div>
                          </div>
                        )}

                        {/* Hover Effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-cyan-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Projects Grid */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="group cursor-pointer bg-gradient-to-br from-gray-800/40 to-gray-700/40 backdrop-blur-sm border border-gray-600/30 hover:border-blue-500/50 hover:scale-105 transition-all duration-500 shadow-lg hover:shadow-2xl hover:shadow-blue-500/25 rounded-xl sm:rounded-2xl p-4 sm:p-6"
                    onClick={() => navigate(`/community/project/${project.id}`)}
                  >
                    {/* Project Header */}
                    <div className="flex items-start gap-3 sm:gap-4 mb-3 sm:mb-4">
                      {project.logoUrl ? (
                        <img
                          src={project.logoUrl}
                          alt={project.name}
                          className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg sm:rounded-xl border-2 border-gray-600 group-hover:border-blue-400 transition-colors flex-shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
                          <Building className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col xs:flex-row xs:items-center gap-1 xs:gap-2 mb-2">
                          <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-blue-400 transition-colors truncate">
                            {project.name}
                          </h3>
                          <span className="px-2 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold border border-emerald-500/50 flex items-center gap-1 self-start">
                            <CheckCircle className="h-3 w-3" />
                            <span className="hidden xs:inline">Verified</span>
                            <span className="xs:hidden">✓</span>
                          </span>
                        </div>
                        {project.website && (
                          <a
                            href={project.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-blue-400 hover:text-blue-300 transition-colors text-xs sm:text-sm flex items-center gap-1"
                          >
                            <span>Visit Website</span>
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Project Description */}
                    <p className="text-gray-300 mb-3 sm:mb-4 line-clamp-3 text-sm sm:text-base">
                      {project.description || "No description available."}
                    </p>

                    {/* Project Stats */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 text-xs sm:text-sm text-gray-400 mb-3 sm:mb-4">
                      <div className="flex items-center gap-3 sm:gap-4">
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span className="hidden sm:inline">
                            Verified Project
                          </span>
                          <span className="sm:hidden">Verified</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Trophy className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span className="hidden sm:inline">
                            Active Project
                          </span>
                          <span className="sm:hidden">Active</span>
                        </div>
                      </div>
                      {project.industry && (
                        <div className="px-2 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-bold border border-blue-500/50 self-start">
                          {project.industry}
                        </div>
                      )}
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={() =>
                        navigate(`/community/project/${project.id}`)
                      }
                      className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white font-semibold px-4 py-2.5 sm:py-3 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm sm:text-base"
                    >
                      <Building className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="hidden sm:inline">Explore Project</span>
                      <span className="sm:hidden">Explore</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Empty States */}
            {viewMode === "quests" &&
              filteredCampaigns.length === 0 &&
              !loading && (
                <div className="text-center py-8 sm:py-12">
                  <div className="text-4xl sm:text-6xl mb-3 sm:mb-4">
                    {questTab === "active" ? (
                      <Target className="h-12 w-12 sm:h-16 sm:w-16 mx-auto text-gray-400" />
                    ) : (
                      <CheckCircle className="h-12 w-12 sm:h-16 sm:w-16 mx-auto text-gray-400" />
                    )}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
                    {questTab === "active"
                      ? "No active quests available"
                      : "No completed quests yet"}
                  </h3>
                  <p className="text-gray-400 mb-4 sm:mb-6 text-sm sm:text-base px-4">
                    {questTab === "active"
                      ? "No active quests are currently available. Check back later for new opportunities!"
                      : "No quests have been completed yet. Complete some quests to see them here!"}
                  </p>
                  {campaigns.length === 0 && (
                    <p className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4 px-4">
                      Showing demo data for beta experience. Real quests will
                      appear here when available.
                    </p>
                  )}
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center px-4">
                    <button
                      onClick={() => {
                        setSearchQuery("");
                      }}
                      className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold px-4 py-2 rounded-lg transition-all duration-300 text-sm sm:text-base"
                    >
                      Reset Filters
                    </button>
                    {questTab === "completed" && (
                      <button
                        onClick={() => setQuestTab("active")}
                        className="bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold px-4 py-2 rounded-lg transition-all duration-300 text-sm sm:text-base"
                      >
                        View Active Quests
                      </button>
                    )}
                  </div>
                </div>
              )}

            {viewMode === "projects" &&
              projects.length === 0 &&
              !projectsLoading && (
                <div className="text-center py-8 sm:py-12">
                  <div className="text-4xl sm:text-6xl mb-3 sm:mb-4">
                    <Building className="h-12 w-12 sm:h-16 sm:w-16 mx-auto text-gray-400" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
                    No projects found
                  </h3>
                  <p className="text-gray-400 mb-4 sm:mb-6 text-sm sm:text-base px-4">
                    No projects match your search criteria. Try adjusting your
                    filters!
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery("");
                    }}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold px-4 py-2 rounded-lg transition-all duration-300 text-sm sm:text-base"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
          </div>
        </section>
      </div>
    </>
  );
}

// Removed demo projects - using real data only
