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
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"new" | "reward" | "trending">("trending");
  const [filterBy, setFilterBy] = useState<"all" | "easy" | "medium" | "hard">("all");
  const [viewMode, setViewMode] = useState<"quests" | "projects">("quests");

  useEffect(() => {
    // Load data based on current view mode
    if (viewMode === "quests") {
      loadData();
    } else {
      loadProjects();
    }
  }, [searchQuery, sortBy, filterBy, viewMode]);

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
      console.log("🔍 loadProjects() called");
      setProjectsLoading(true);
      // Load real verified startups from database
      console.log("🔍 Calling profilesService.listVerifiedStartups()...");
      const realProjects = await profilesService.listVerifiedStartups();
      console.log("📊 Loaded real projects:", realProjects.length, realProjects);
      
      // If no real projects, fallback to demo data
      let filteredData = realProjects.length > 0 ? realProjects : getDemoProjects();
      console.log("📊 Using projects:", filteredData.length, filteredData.map(p => p.name));
      
      // Apply search filter
      if (searchQuery) {
        filteredData = filteredData.filter((project: StartupProfile) => 
          project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          project.description?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      
      setProjects(filteredData);
    } catch (error) {
      console.error("Failed to load projects:", error);
      // Fallback to demo data
      setProjects(getDemoProjects());
    } finally {
      setProjectsLoading(false);
    }
  };

  const getDemoProjects = (): StartupProfile[] => [
    {
      id: "demo-startup-1",
      name: "Acme",
      description: "Revolutionary productivity app that helps teams collaborate seamlessly across all platforms",
      website: "https://acme.com",
      logoUrl: "https://via.placeholder.com/100x100/3B82F6/FFFFFF?text=A",
      status: "verified",
      ownerUserId: "demo-user-1",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "demo-startup-2",
      name: "FinanceFlow",
      description: "AI-powered personal finance management platform that helps users save money and invest wisely",
      website: "https://financeflow.app",
      logoUrl: "https://via.placeholder.com/100x100/10B981/FFFFFF?text=F",
      status: "verified",
      ownerUserId: "demo-user-2",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "demo-startup-3",
      name: "GameForge",
      description: "Next-generation multiplayer gaming platform with cutting-edge technology and immersive experiences",
      website: "https://gameforge.io",
      logoUrl: "https://via.placeholder.com/100x100/8B5CF6/FFFFFF?text=G",
      status: "verified",
      ownerUserId: "demo-user-3",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "demo-startup-4",
      name: "DesignStudio",
      description: "Creative design platform that empowers designers to create amazing user interfaces and experiences",
      website: "https://designstudio.co",
      logoUrl: "https://via.placeholder.com/100x100/F59E0B/FFFFFF?text=D",
      status: "verified",
      ownerUserId: "demo-user-4",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "demo-startup-5",
      name: "MarketInsight",
      description: "Advanced market research platform that provides real-time insights and analytics for businesses",
      website: "https://marketinsight.ai",
      logoUrl: "https://via.placeholder.com/100x100/EF4444/FFFFFF?text=M",
      status: "verified",
      ownerUserId: "demo-user-5",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "demo-startup-6",
      name: "ContentCraft",
      description: "AI-powered content creation platform that helps creators produce engaging and viral content",
      website: "https://contentcraft.io",
      logoUrl: "https://via.placeholder.com/100x100/06B6D4/FFFFFF?text=C",
      status: "verified",
      ownerUserId: "demo-user-6",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  // TODO: Remove demo data when real campaigns are available
  // This is temporary for beta experience only
  const getDemoCampaigns = (): Campaign[] => [
    {
      id: "demo-1",
      title: "🚀 Acme Launch — Follow & Join",
      summary: "Help us launch Acme by following our social accounts and joining our community! Complete these simple social tasks to earn points and rewards.",
      status: "published",
      budgetPoints: 1000,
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
    navigate(`/community/project/${questId}`);
  };

  const getProjectName = (startupId: string): string => {
    console.log("🔍 getProjectName called with startupId:", startupId);
    console.log("🔍 Available projects:", projects.map(p => ({ id: p.id, name: p.name })));
    
    // First check if we have real project data
    const realProject = projects.find(p => p.id === startupId);
    if (realProject) {
      console.log("✅ Found real project:", realProject.name);
      return realProject.name;
    }
    
    // Fallback to demo data mapping
    const demoMapping: Record<string, string> = {
      "demo-startup-acme": "Acme",
      "demo-startup-2": "FinanceFlow", 
      "demo-startup-3": "GameForge",
      "demo-startup-4": "DesignStudio",
      "demo-startup-5": "MarketInsight",
      "demo-startup-6": "ContentCraft"
    };
    
    return demoMapping[startupId] || "Unknown Project";
  };

  const getProjectDescription = (startupId: string): string => {
    console.log("🔍 getProjectDescription called with startupId:", startupId);
    
    // First check if we have real project data
    const realProject = projects.find(p => p.id === startupId);
    if (realProject && realProject.description) {
      console.log("✅ Found real project description:", realProject.description);
      return realProject.description;
    }
    
    // Fallback to demo data mapping
    const demoMapping: Record<string, string> = {
      "demo-startup-acme": "Revolutionary productivity app",
      "demo-startup-2": "AI-powered finance platform",
      "demo-startup-3": "Next-gen gaming platform", 
      "demo-startup-4": "Creative design platform",
      "demo-startup-5": "Market research platform",
      "demo-startup-6": "AI content creation platform"
    };
    
    return demoMapping[startupId] || "Amazing project";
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
                {viewMode === "quests" ? "Explore Quests" : "Discover Projects"}
              </span>
            </h1>
            
            <p className="text-lg lg:text-xl text-gray-300 max-w-2xl mx-auto mb-8">
              {viewMode === "quests" 
                ? "Discover amazing projects, complete quests, and earn points that can be redeemed for rewards!"
                : "Explore amazing projects, learn about their missions, and support the projects you believe in!"
              }
              <br />
              <span className="text-emerald-400 font-bold">
                {viewMode === "quests" 
                  ? "💎 Complete quests and earn rewards"
                  : "🚀 Find your next favorite project to support"
                }
              </span>
            </p>

            {/* View Mode Toggle */}
            <div className="flex items-center justify-center mb-8">
              <div className="bg-gray-800/60 backdrop-blur-sm rounded-2xl p-2 border border-gray-700">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setViewMode("quests")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                      viewMode === "quests"
                        ? "bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-lg"
                        : "text-gray-400 hover:text-white hover:bg-gray-700/50"
                    }`}
                  >
                    <Gamepad2 className="h-4 w-4" />
                    <span className="font-semibold">Quests</span>
                  </button>
                  <button
                    onClick={() => setViewMode("projects")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                      viewMode === "projects"
                        ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg"
                        : "text-gray-400 hover:text-white hover:bg-gray-700/50"
                    }`}
                  >
                    <Building className="h-4 w-4" />
                    <span className="font-semibold">Projects</span>
                  </button>
                </div>
              </div>
            </div>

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

      {/* Filters Section - Only show for quests */}
      {viewMode === "quests" && (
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
          </div>
        </section>
      )}

      {/* Content View */}
      <section className="px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-7xl mx-auto">
          {(loading || projectsLoading) ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400 mx-auto mb-4"></div>
              <p className="text-gray-400">
                {viewMode === "quests" ? "Loading epic quests..." : "Discovering amazing projects..."}
              </p>
            </div>
          ) : viewMode === "quests" ? (
            <div className="space-y-3">
              {filteredCampaigns.map((campaign, index) => {
                console.log("🔍 Rendering campaign:", campaign.id, "with startupId:", campaign.startupId);
                return (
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
                        
                        {/* Enhanced Project Info */}
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                            <Building className="h-4 w-4 text-white" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-300 flex items-center gap-2">
                              <Trophy className="h-4 w-4 text-yellow-400" />
                              by <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/community/project/${campaign.startupId}`);
                                }}
                                className="text-blue-400 hover:text-blue-300 underline hover:no-underline transition-colors"
                              >
                                {getProjectName(campaign.startupId)}
                              </button>
                            </p>
                            <p className="text-xs text-gray-400">
                              {getProjectDescription(campaign.startupId)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="text-gray-300 mb-4 leading-relaxed">
                          <MarkdownText className="text-gray-300">{campaign.summary}</MarkdownText>
                        </div>
                        
                        {/* Gaming Stats Row */}
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-2 text-emerald-400">
                            <Trophy className="h-4 w-4" />
                            <span className="font-bold">{campaign.budgetPoints.toLocaleString()} points</span>
                          </div>
                          <div className="flex items-center gap-2 text-cyan-400">
                            <Users className="h-4 w-4" />
                            <span className="font-bold">Open</span>
                          </div>
                          <div className="flex items-center gap-2 text-purple-400">
                            <Star className="h-4 w-4" />
                            <span className="font-bold">Active</span>
                          </div>
                          <div className="text-orange-400 font-bold text-sm">
                            ⏱️ Ongoing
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
                );
              })}
            </div>
          ) : (
            /* Projects Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="group cursor-pointer bg-gradient-to-br from-gray-800/40 to-gray-700/40 backdrop-blur-sm border border-gray-600/30 hover:border-blue-500/50 hover:scale-105 transition-all duration-500 shadow-lg hover:shadow-2xl hover:shadow-blue-500/25 rounded-2xl p-6"
                  onClick={() => navigate(`/community/project/${project.id}`)}
                >
                  {/* Project Header */}
                  <div className="flex items-start gap-4 mb-4">
                    {project.logoUrl ? (
                      <img 
                        src={project.logoUrl} 
                        alt={project.name}
                        className="w-16 h-16 rounded-xl border-2 border-gray-600 group-hover:border-blue-400 transition-colors"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                        <Building className="h-8 w-8 text-white" />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
                          {project.name}
                        </h3>
                        <span className="px-2 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold border border-emerald-500/50">
                          ✅ Verified
                        </span>
                      </div>
                      {project.website && (
                        <a
                          href={project.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-blue-400 hover:text-blue-300 transition-colors text-sm flex items-center gap-1"
                        >
                          <span>Visit Website</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Project Description */}
                  <p className="text-gray-300 mb-4 line-clamp-3">
                    {project.description || "No description available."}
                  </p>

                  {/* Project Stats */}
                  <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4" />
                        <span>Verified Project</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Trophy className="h-4 w-4" />
                        <span>Active Project</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <Button
                    onClick={() => navigate(`/community/project/${project.id}`)}
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white font-semibold"
                  >
                    <Building className="h-4 w-4 mr-2" />
                    Explore Project
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Empty States */}
          {viewMode === "quests" && filteredCampaigns.length === 0 && !loading && (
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

          {viewMode === "projects" && projects.length === 0 && !projectsLoading && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🏢</div>
              <h3 className="text-xl font-bold text-white mb-2">No projects found</h3>
              <p className="text-gray-400 mb-6">No projects match your search criteria. Try adjusting your filters!</p>
              <Button onClick={() => {
                setSearchQuery("");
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