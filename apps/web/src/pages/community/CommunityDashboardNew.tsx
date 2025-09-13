import {
  campaignsService,
  metricsService,
} from "@rocketo/data";
import type { Campaign, SiteStats } from "@rocketo/domain";
import { Button, Card, CardContent, MarkdownText } from "@rocketo/ui";
import { 
  Search, 
  Award, 
  Star, 
  ArrowRight,
  Trophy,
  Building,
  Sparkles
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function CommunityDashboardNew() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [stats, setStats] = useState<SiteStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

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
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading community dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            🎯 Community Dashboard
          </h1>
          <p className="text-gray-400 text-lg">
            Welcome to the Rocketo community! Discover quests, explore projects, and earn rewards.
          </p>
        </div>


        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div 
            className="cursor-pointer group"
            onClick={() => {
              console.log("🔍 Explore Quests button clicked, navigating to /browse");
              navigate("/browse");
            }}
          >
            <Card className="bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border-emerald-500/30 hover:border-emerald-400/50 transition-all group-hover:scale-105">
            <CardContent className="p-6 text-center">
              <Search className="h-12 w-12 text-emerald-400 mx-auto mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold text-white mb-2">Explore Quests</h3>
              <p className="text-gray-400 mb-4">Discover and join quests to earn rewards</p>
              <div className="flex items-center justify-center text-emerald-400 group-hover:text-emerald-300">
                <span className="mr-2">Start Exploring</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </CardContent>
            </Card>
          </div>

          <div 
            className="cursor-pointer group"
            onClick={() => {
              console.log("🏢 Discover Projects button clicked, navigating to /browse");
              navigate("/browse");
            }}
          >
            <Card className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/30 hover:border-blue-400/50 transition-all group-hover:scale-105">
            <CardContent className="p-6 text-center">
              <Building className="h-12 w-12 text-blue-400 mx-auto mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold text-white mb-2">Discover Projects</h3>
              <p className="text-gray-400 mb-4">Explore verified startups and their missions</p>
              <div className="flex items-center justify-center text-blue-400 group-hover:text-blue-300">
                <span className="mr-2">View Projects</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </CardContent>
            </Card>
          </div>

          <div 
            className="cursor-pointer group"
            onClick={() => {
              console.log("🏆 Rewards button clicked, navigating to /rewards");
              navigate("/rewards");
            }}
          >
            <Card className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30 hover:border-purple-400/50 transition-all group-hover:scale-105">
            <CardContent className="p-6 text-center">
              <Award className="h-12 w-12 text-purple-400 mx-auto mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold text-white mb-2">Rewards & Points</h3>
              <p className="text-gray-400 mb-4">Check your earnings and available rewards</p>
              <div className="flex items-center justify-center text-purple-400 group-hover:text-purple-300">
                <span className="mr-2">View Rewards</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Quests */}
        {campaigns.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">🔥 Recent Quests</h2>
              <Button 
                onClick={() => {
                  console.log("📋 View All Quests button clicked, navigating to /browse");
                  navigate("/browse");
                }}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                View All Quests
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {campaigns.slice(0, 3).map((campaign) => (
                <div 
                  key={campaign.id}
                  className="cursor-pointer group"
                  onClick={() => {
                    console.log(`🎯 Quest card clicked: ${campaign.title}, navigating to /quest/${campaign.id}`);
                    navigate(`/quest/${campaign.id}`);
                  }}
                >
                  <Card className="bg-gradient-to-br from-gray-800/40 to-gray-700/40 backdrop-blur-sm border border-gray-600/30 hover:border-emerald-500/50 transition-all group-hover:scale-105">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-2">
                        {campaign.title}
                      </h3>
                      <div className="flex items-center gap-1 text-emerald-400">
                        <Trophy className="h-4 w-4" />
                        <span className="font-bold">{campaign.budgetPoints}</span>
                      </div>
                    </div>
                    <div className="text-gray-400 text-sm mb-4 line-clamp-3">
                      <MarkdownText className="text-gray-400 text-sm">{campaign.summary}</MarkdownText>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Star className="h-3 w-3" />
                        <span>Active Quest</span>
                      </div>
                      <div className="text-emerald-400 text-sm font-semibold group-hover:text-emerald-300">
                        Join Quest →
                      </div>
                    </div>
                  </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Call to Action */}
        <div className="text-center">
          <Card className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/30">
            <CardContent className="p-8">
              <Sparkles className="h-16 w-16 text-blue-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-4">Ready to Start Your Journey?</h3>
              <p className="text-gray-400 mb-6 max-w-2xl mx-auto">
                Join thousands of community members who are already earning rewards while helping innovative startups grow.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  onClick={() => {
                    console.log("🚀 Explore Quests CTA button clicked, navigating to /browse");
                    navigate("/browse");
                  }}
                  className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white font-semibold"
                >
                  <Search className="h-4 w-4 mr-2" />
                  Explore Quests
                </Button>
                <Button 
                  onClick={() => {
                    console.log("💎 View Rewards CTA button clicked, navigating to /rewards");
                    navigate("/rewards");
                  }}
                  variant="outline"
                  className="border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  <Award className="h-4 w-4 mr-2" />
                  View Rewards
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}