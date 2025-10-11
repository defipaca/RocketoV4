/** @format */

import { campaignsService } from "@rocketo/data";
import type { Campaign } from "@rocketo/domain";
import { MarkdownText } from "@rocketo/ui";
import {
  ArrowRight,
  Award,
  Building,
  Search,
  Share2,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function CommunityDashboardNew() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);

      const campaignList = await campaignsService.listPublished({ limit: 6 });

      setCampaigns(campaignList);
    } catch (error) {
      console.error("❌ CommunityDashboard: Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Show loading if auth is still loading
  if (authLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        <div className="text-center">
          <div
            className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4"
            style={{ borderColor: "#00ff88" }}
          ></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Show error if no user
  if (!user) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Not Signed In</h1>
          <p className="text-gray-400 mb-6">
            Please sign in to view the community dashboard.
          </p>
          <button
            onClick={() => navigate("/auth/signin")}
            className="px-8 py-3 rounded-xl font-semibold transition-all duration-200"
            style={{
              background: "linear-gradient(135deg, #00ff88, #00ffaa)",
              color: "#000",
              boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
            }}
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        <div className="text-center">
          <div
            className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4"
            style={{ borderColor: "#00ff88" }}
          ></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{ backgroundColor: "#0B0B0B" }}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #00ff88, #00ffaa, #00ff55)",
            opacity: 0.08,
          }}
        ></div>
        <div
          className="absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #00ff88, #00ffaa, #00ff55)",
            opacity: 0.06,
            animationDelay: "1s",
          }}
        ></div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-6 sm:py-8 relative z-10">
        {/* Header */}
        <div className="mb-8 sm:mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 gap-4 sm:gap-0">
            <div className="flex-1 sm:hidden"></div>
            <div className="flex-1 text-center sm:text-center">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3 sm:mb-4">
                <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  Community Dashboard
                </span>
              </h1>
              <p className="text-gray-300 text-sm sm:text-base lg:text-lg leading-relaxed px-2 sm:px-0">
                Welcome to Rocketo! Discover quests, explore projects, and earn
                rewards.
              </p>
            </div>
            <div className="flex-1 flex justify-center sm:justify-end">
              <button
                onClick={() => navigate("/community/referrals")}
                className="px-4 py-2.5 sm:px-6 sm:py-3 rounded-lg sm:rounded-xl font-semibold transition-all duration-200 text-sm sm:text-base w-full sm:w-auto"
                style={{
                  background: "linear-gradient(135deg, #00ff88, #00ffaa)",
                  color: "#000",
                  boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 4px 20px rgba(0, 255, 136, 0.5)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 2px 10px rgba(0, 255, 136, 0.3)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <Share2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 inline" />
                <span className="hidden xs:inline">Refer Friends</span>
                <span className="xs:hidden">Refer</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8 sm:mb-12">
          <div
            className="cursor-pointer group"
            onClick={() => {
              navigate("/browse");
            }}
          >
            <div
              className="rounded-xl sm:rounded-2xl p-4 sm:p-6 border backdrop-blur-sm transition-all duration-300 group-hover:scale-105 touch-manipulation"
              style={{
                backgroundColor: "rgba(17, 17, 17, 0.8)",
                borderColor: "rgba(0, 255, 136, 0.2)",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
                e.currentTarget.style.boxShadow =
                  "0 8px 24px rgba(0, 255, 136, 0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.2)";
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(0, 0, 0, 0.3)";
              }}
            >
              <Search
                className="h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12 mx-auto mb-3 sm:mb-4 transition-transform group-hover:scale-110"
                style={{ color: "#00ff88" }}
              />
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2 text-center">
                Explore Quests
              </h3>
              <p className="text-gray-400 mb-3 sm:mb-4 text-center text-xs sm:text-sm">
                Discover and join quests to earn rewards
              </p>
              <div
                className="flex items-center justify-center transition-colors"
                style={{ color: "#00ff88" }}
              >
                <span className="mr-1 sm:mr-2 text-xs sm:text-sm font-semibold">
                  <span className="hidden sm:inline">Start Exploring</span>
                  <span className="sm:hidden">Explore</span>
                </span>
                <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
              </div>
            </div>
          </div>

          <div
            className="cursor-pointer group"
            onClick={() => {
              navigate("/browse");
            }}
          >
            <div
              className="rounded-xl sm:rounded-2xl p-4 sm:p-6 border backdrop-blur-sm transition-all duration-300 group-hover:scale-105 touch-manipulation"
              style={{
                backgroundColor: "rgba(17, 17, 17, 0.8)",
                borderColor: "rgba(0, 255, 170, 0.2)",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 170, 0.5)";
                e.currentTarget.style.boxShadow =
                  "0 8px 24px rgba(0, 255, 170, 0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 170, 0.2)";
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(0, 0, 0, 0.3)";
              }}
            >
              <Building
                className="h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12 mx-auto mb-3 sm:mb-4 transition-transform group-hover:scale-110"
                style={{ color: "#00ffaa" }}
              />
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2 text-center">
                Discover Projects
              </h3>
              <p className="text-gray-400 mb-3 sm:mb-4 text-center text-xs sm:text-sm">
                Explore verified startups and their missions
              </p>
              <div
                className="flex items-center justify-center transition-colors"
                style={{ color: "#00ffaa" }}
              >
                <span className="mr-1 sm:mr-2 text-xs sm:text-sm font-semibold">
                  <span className="hidden sm:inline">View Projects</span>
                  <span className="sm:hidden">Projects</span>
                </span>
                <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
              </div>
            </div>
          </div>

          <div
            className="cursor-pointer group"
            onClick={() => {
              navigate("/rewards");
            }}
          >
            <div
              className="rounded-xl sm:rounded-2xl p-4 sm:p-6 border backdrop-blur-sm transition-all duration-300 group-hover:scale-105 touch-manipulation"
              style={{
                backgroundColor: "rgba(17, 17, 17, 0.8)",
                borderColor: "rgba(0, 255, 85, 0.2)",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 85, 0.5)";
                e.currentTarget.style.boxShadow =
                  "0 8px 24px rgba(0, 255, 85, 0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 85, 0.2)";
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(0, 0, 0, 0.3)";
              }}
            >
              <Award
                className="h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12 mx-auto mb-3 sm:mb-4 transition-transform group-hover:scale-110"
                style={{ color: "#00ff55" }}
              />
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2 text-center">
                Rewards & Points
              </h3>
              <p className="text-gray-400 mb-3 sm:mb-4 text-center text-xs sm:text-sm">
                Check your earnings and available rewards
              </p>
              <div
                className="flex items-center justify-center transition-colors"
                style={{ color: "#00ff55" }}
              >
                <span className="mr-1 sm:mr-2 text-xs sm:text-sm font-semibold">
                  <span className="hidden sm:inline">View Rewards</span>
                  <span className="sm:hidden">Rewards</span>
                </span>
                <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
              </div>
            </div>
          </div>

          <div
            className="cursor-pointer group"
            onClick={() => {
              navigate("/community/referrals");
            }}
          >
            <div
              className="rounded-xl sm:rounded-2xl p-4 sm:p-6 border backdrop-blur-sm transition-all duration-300 group-hover:scale-105 touch-manipulation"
              style={{
                backgroundColor: "rgba(17, 17, 17, 0.8)",
                borderColor: "rgba(0, 255, 136, 0.2)",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
                e.currentTarget.style.boxShadow =
                  "0 8px 24px rgba(0, 255, 136, 0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.2)";
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(0, 0, 0, 0.3)";
              }}
            >
              <Share2
                className="h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12 mx-auto mb-3 sm:mb-4 transition-transform group-hover:scale-110"
                style={{ color: "#00ff88" }}
              />
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2 text-center">
                Refer Friends
              </h3>
              <p className="text-gray-400 mb-3 sm:mb-4 text-center text-xs sm:text-sm">
                Earn 500 points for each successful referral
              </p>
              <div
                className="flex items-center justify-center transition-colors"
                style={{ color: "#00ff88" }}
              >
                <span className="mr-1 sm:mr-2 text-xs sm:text-sm font-semibold">
                  <span className="hidden sm:inline">Start Referring</span>
                  <span className="sm:hidden">Refer</span>
                </span>
                <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Quests */}
        <div className="mb-8 sm:mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 gap-3 sm:gap-0">
            <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Recent Quests
            </h2>
            <button
              onClick={() => {
                navigate("/browse");
              }}
              className="px-4 py-2 sm:px-6 sm:py-2 rounded-lg sm:rounded-xl font-semibold text-gray-300 border transition-all duration-200 text-sm sm:text-base w-full sm:w-auto"
              style={{
                backgroundColor: "rgba(17, 17, 17, 0.8)",
                borderColor: "rgba(60, 60, 60, 0.5)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
                e.currentTarget.style.color = "#00ff88";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(60, 60, 60, 0.5)";
                e.currentTarget.style.color = "#d1d5db";
              }}
            >
              <span className="hidden sm:inline">View All Quests</span>
              <span className="sm:hidden">View All</span>
              <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1 sm:ml-2 inline" />
            </button>
          </div>

          {campaigns.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {campaigns.slice(0, 3).map((campaign) => (
                <div
                  key={campaign.id}
                  className="cursor-pointer group"
                  onClick={() => {
                    navigate(`/community/quest/${campaign.id}`);
                  }}
                >
                  <div
                    className="rounded-xl sm:rounded-2xl p-4 sm:p-6 border backdrop-blur-sm transition-all duration-300 group-hover:scale-105 touch-manipulation"
                    style={{
                      backgroundColor: "rgba(17, 17, 17, 0.8)",
                      borderColor: "rgba(60, 60, 60, 0.3)",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor =
                        "rgba(0, 255, 136, 0.5)";
                      e.currentTarget.style.boxShadow =
                        "0 8px 24px rgba(0, 255, 136, 0.2)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor =
                        "rgba(60, 60, 60, 0.3)";
                      e.currentTarget.style.boxShadow =
                        "0 4px 12px rgba(0, 0, 0, 0.3)";
                    }}
                  >
                    <div className="flex items-start justify-between mb-3 sm:mb-4 gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-2 flex-1 min-w-0">
                        {campaign.title}
                      </h3>
                      <div
                        className="flex items-center gap-1 flex-shrink-0"
                        style={{ color: "#00ff88" }}
                      >
                        <Trophy className="h-3 w-3 sm:h-4 sm:w-4" />
                        <span className="font-bold text-sm sm:text-base">
                          {campaign.budgetPoints}
                        </span>
                      </div>
                    </div>
                    <div className="text-gray-400 text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-3">
                      <MarkdownText className="text-gray-400 text-xs sm:text-sm">
                        {campaign.summary}
                      </MarkdownText>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-gray-500">
                        <Star className="h-3 w-3" />
                        <span className="hidden sm:inline">Active Quest</span>
                        <span className="sm:hidden">Active</span>
                      </div>
                      <div
                        className="text-xs sm:text-sm font-semibold group-hover:text-emerald-300 transition-colors"
                        style={{ color: "#00ff88" }}
                      >
                        <span className="hidden sm:inline">Join Quest →</span>
                        <span className="sm:hidden">Join →</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 sm:py-12">
              <div className="text-gray-400 mb-3 sm:mb-4">
                <Trophy className="h-12 w-12 sm:h-16 sm:w-16 mx-auto mb-3 sm:mb-4 opacity-50" />
                <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
                  No Quests Available
                </h3>
                <p className="text-gray-400 text-sm sm:text-base">
                  Check back soon for new quests!
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <div
            className="rounded-xl sm:rounded-2xl p-6 sm:p-8 border backdrop-blur-sm"
            style={{
              backgroundColor: "rgba(17, 17, 17, 0.8)",
              borderColor: "rgba(0, 255, 136, 0.2)",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
            }}
          >
            <Sparkles
              className="h-12 w-12 sm:h-16 sm:w-16 mx-auto mb-3 sm:mb-4"
              style={{ color: "#00ff88" }}
            />
            <h3 className="text-xl sm:text-2xl font-bold text-white mb-3 sm:mb-4">
              Ready to Start Your Journey?
            </h3>
            <p className="text-gray-300 mb-4 sm:mb-6 max-w-2xl mx-auto leading-relaxed text-sm sm:text-base px-2 sm:px-0">
              Join thousands of community members who are already earning
              rewards while helping innovative startups grow.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <button
                onClick={() => {
                  navigate("/browse");
                }}
                className="px-6 py-2.5 sm:px-8 sm:py-3 rounded-lg sm:rounded-xl font-semibold transition-all duration-200 inline-flex items-center justify-center text-sm sm:text-base"
                style={{
                  background: "linear-gradient(135deg, #00ff88, #00ffaa)",
                  color: "#000",
                  boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 4px 20px rgba(0, 255, 136, 0.5)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 2px 10px rgba(0, 255, 136, 0.3)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <Search className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                Explore Quests
              </button>
              <button
                onClick={() => {
                  navigate("/rewards");
                }}
                className="px-6 py-2.5 sm:px-8 sm:py-3 rounded-lg sm:rounded-xl font-semibold text-gray-300 border transition-all duration-200 inline-flex items-center justify-center text-sm sm:text-base"
                style={{
                  backgroundColor: "rgba(17, 17, 17, 0.8)",
                  borderColor: "rgba(60, 60, 60, 0.5)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
                  e.currentTarget.style.color = "#00ff88";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(60, 60, 60, 0.5)";
                  e.currentTarget.style.color = "#d1d5db";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <Award className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                View Rewards
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
