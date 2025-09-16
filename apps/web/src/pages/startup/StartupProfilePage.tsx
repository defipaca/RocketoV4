import { campaignsService, profilesService } from "@rocketo/data";
import type { Campaign, StartupProfile } from "@rocketo/domain";
import { Button, Card, CardContent } from "@rocketo/ui";
import { ArrowLeft, Building, ExternalLink, Award, Calendar, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function StartupProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [startup, setStartup] = useState<StartupProfile | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadStartupData();
    }
  }, [id]);

  const loadStartupData = async () => {
    if (!id) return;

    try {
      const [startupData, campaignsData] = await Promise.all([
        profilesService.getStartup(id),
        campaignsService.listByStartup(id),
      ]);

      setStartup(startupData);
      setCampaigns(campaignsData || []);
    } catch (error) {
      console.error("Failed to load startup data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewQuest = (campaignId: string) => {
    if (user) {
      navigate(`/community/project/${campaignId}`);
    } else {
      navigate(`/browse/quest/${campaignId}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!startup) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center bg-gray-900 min-h-screen">
        <h1 className="text-2xl font-bold text-white mb-4">
          Startup Not Found
        </h1>
        <Button onClick={() => navigate(user ? "/community" : "/browse")}>
          Back to {user ? "Campaigns" : "Browse"}
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gradient-to-br from-gray-900 via-gray-800 to-black min-h-screen">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-cyan-500/10 to-emerald-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate(user ? "/community" : "/browse")}
            className="text-gray-300 hover:text-white group transition-all duration-300"
          >
            <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
            Back to {user ? "Campaigns" : "Browse"}
          </Button>
        </div>

        {/* Startup Profile Header */}
        <Card className="mb-8 bg-gradient-to-br from-gray-800/80 to-emerald-900/20 border-emerald-500/30 shadow-lg hover:shadow-emerald-500/25 transition-all duration-300">
          <CardContent className="p-8">
            <div className="flex items-start gap-6">
              <div className="w-24 h-24 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                {startup.logoUrl ? (
                  <img 
                    src={startup.logoUrl} 
                    alt={`${startup.name} logo`}
                    className="w-16 h-16 rounded-xl object-cover"
                  />
                ) : (
                  <Building className="h-12 w-12 text-white" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-black text-white">
                    {startup.name}
                  </h1>
                  {startup.status === "verified" && (
                    <span className="text-sm bg-emerald-600 text-white px-3 py-1 rounded-full font-medium">
                      ✓ Verified Startup
                    </span>
                  )}
                </div>
                
                {startup.description && (
                  <p className="text-xl text-gray-300 mb-4 leading-relaxed">
                    {startup.description}
                  </p>
                )}

                <div className="flex items-center gap-4">
                  {startup.website && (
                    <a
                      href={startup.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Visit Website
                    </a>
                  )}
                  <div className="text-sm text-gray-400">
                    Joined {startup.createdAt.toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Campaigns Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <span className="text-2xl">🎯</span>
            </div>
            <div>
              <h2 className="text-3xl font-black text-white">Active Quests</h2>
              <p className="text-purple-300 text-sm">Complete quests from {startup.name} and earn rewards!</p>
            </div>
          </div>

          {campaigns.length === 0 ? (
            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-8 text-center">
                <div className="text-gray-400 mb-4">
                  <Award className="h-12 w-12 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">No Active Quests</h3>
                  <p>This startup doesn't have any active quests at the moment. Check back later!</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {campaigns.map((campaign, index) => (
                <div
                  key={campaign.id}
                  className="group cursor-pointer transform transition-all duration-300 hover:scale-[1.02]"
                  onClick={() => handleViewQuest(campaign.id)}
                >
                  <div className="bg-gradient-to-r from-gray-800/60 to-gray-900/60 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 hover:border-purple-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/10">
                    <div className="flex items-center gap-4">
                      {/* Quest Number */}
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white font-black text-lg group-hover:scale-110 transition-transform duration-300">
                          #{index + 1}
                        </div>
                      </div>

                      {/* Quest Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-purple-400 transition-colors line-clamp-1">
                              🎯 {campaign.title}
                            </h3>
                            <p className="text-gray-300 text-sm mb-3 line-clamp-2">
                              {campaign.summary}
                            </p>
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
                            <div className="text-sm font-bold text-purple-400 group-hover:animate-pulse">
                              VIEW QUEST →
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Hover Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Call to Action */}
        {!user && (
          <Card className="bg-gradient-to-r from-blue-900/20 to-emerald-900/20 border-blue-700">
            <CardContent className="p-6 text-center">
              <h3 className="text-lg font-semibold text-white mb-2">
                Want to Complete These Quests?
              </h3>
              <p className="text-gray-300 mb-4">
                Join our community to participate in quests from {startup.name} and earn valuable rewards!
              </p>
              <div className="flex gap-3 justify-center">
                <Button onClick={() => navigate("/auth/signup")}>Join Community</Button>
                <Button variant="outline" onClick={() => navigate("/rewards")} className="text-white font-semibold">
                  View Rewards
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

