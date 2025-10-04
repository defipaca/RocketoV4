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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex-1"></div>
            <div className="flex-1 text-center">
              <h1 className="text-4xl font-bold text-white mb-4">
                <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  Community Dashboard
                </span>
              </h1>
              <p className="text-gray-300 text-lg leading-relaxed">
                Welcome to Rocketo! Discover quests, explore projects, and earn
                rewards.
              </p>
            </div>
            <div className="flex-1 flex justify-end">
              <button
                onClick={() => navigate("/community/referrals")}
                className="px-6 py-3 rounded-xl font-semibold transition-all duration-200"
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
                <Share2 className="h-4 w-4 mr-2 inline" />
                Refer Friends
              </button>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div
            className="cursor-pointer group"
            onClick={() => {
              navigate("/browse");
            }}
          >
            <div
              className="rounded-2xl p-6 border backdrop-blur-sm transition-all duration-300 group-hover:scale-105"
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
                className="h-12 w-12 mx-auto mb-4 transition-transform group-hover:scale-110"
                style={{ color: "#00ff88" }}
              />
              <h3 className="text-xl font-bold text-white mb-2 text-center">
                Explore Quests
              </h3>
              <p className="text-gray-400 mb-4 text-center text-sm">
                Discover and join quests to earn rewards
              </p>
              <div
                className="flex items-center justify-center transition-colors"
                style={{ color: "#00ff88" }}
              >
                <span className="mr-2 text-sm font-semibold">
                  Start Exploring
                </span>
                <ArrowRight className="h-4 w-4" />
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
              className="rounded-2xl p-6 border backdrop-blur-sm transition-all duration-300 group-hover:scale-105"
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
                className="h-12 w-12 mx-auto mb-4 transition-transform group-hover:scale-110"
                style={{ color: "#00ffaa" }}
              />
              <h3 className="text-xl font-bold text-white mb-2 text-center">
                Discover Projects
              </h3>
              <p className="text-gray-400 mb-4 text-center text-sm">
                Explore verified startups and their missions
              </p>
              <div
                className="flex items-center justify-center transition-colors"
                style={{ color: "#00ffaa" }}
              >
                <span className="mr-2 text-sm font-semibold">
                  View Projects
                </span>
                <ArrowRight className="h-4 w-4" />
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
              className="rounded-2xl p-6 border backdrop-blur-sm transition-all duration-300 group-hover:scale-105"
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
                className="h-12 w-12 mx-auto mb-4 transition-transform group-hover:scale-110"
                style={{ color: "#00ff55" }}
              />
              <h3 className="text-xl font-bold text-white mb-2 text-center">
                Rewards & Points
              </h3>
              <p className="text-gray-400 mb-4 text-center text-sm">
                Check your earnings and available rewards
              </p>
              <div
                className="flex items-center justify-center transition-colors"
                style={{ color: "#00ff55" }}
              >
                <span className="mr-2 text-sm font-semibold">View Rewards</span>
                <ArrowRight className="h-4 w-4" />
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
              className="rounded-2xl p-6 border backdrop-blur-sm transition-all duration-300 group-hover:scale-105"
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
                className="h-12 w-12 mx-auto mb-4 transition-transform group-hover:scale-110"
                style={{ color: "#00ff88" }}
              />
              <h3 className="text-xl font-bold text-white mb-2 text-center">
                Refer Friends
              </h3>
              <p className="text-gray-400 mb-4 text-center text-sm">
                Earn 500 points for each successful referral
              </p>
              <div
                className="flex items-center justify-center transition-colors"
                style={{ color: "#00ff88" }}
              >
                <span className="mr-2 text-sm font-semibold">
                  Start Referring
                </span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Quests */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Recent Quests
            </h2>
            <button
              onClick={() => {
                navigate("/browse");
              }}
              className="px-6 py-2 rounded-xl font-semibold text-gray-300 border transition-all duration-200"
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
              View All Quests
              <ArrowRight className="h-4 w-4 ml-2 inline" />
            </button>
          </div>

          {campaigns.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {campaigns.slice(0, 3).map((campaign) => (
                <div
                  key={campaign.id}
                  className="cursor-pointer group"
                  onClick={() => {
                    navigate(`/community/quest/${campaign.id}`);
                  }}
                >
                  <div
                    className="rounded-2xl p-6 border backdrop-blur-sm transition-all duration-300 group-hover:scale-105"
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
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-2">
                        {campaign.title}
                      </h3>
                      <div
                        className="flex items-center gap-1"
                        style={{ color: "#00ff88" }}
                      >
                        <Trophy className="h-4 w-4" />
                        <span className="font-bold">
                          {campaign.budgetPoints}
                        </span>
                      </div>
                    </div>
                    <div className="text-gray-400 text-sm mb-4 line-clamp-3">
                      <MarkdownText className="text-gray-400 text-sm">
                        {campaign.summary}
                      </MarkdownText>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Star className="h-3 w-3" />
                        <span>Active Quest</span>
                      </div>
                      <div
                        className="text-sm font-semibold group-hover:text-emerald-300 transition-colors"
                        style={{ color: "#00ff88" }}
                      >
                        Join Quest →
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <Trophy className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-semibold text-white mb-2">
                  No Quests Available
                </h3>
                <p className="text-gray-400">Check back soon for new quests!</p>
              </div>
            </div>
          )}
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <div
            className="rounded-2xl p-8 border backdrop-blur-sm"
            style={{
              backgroundColor: "rgba(17, 17, 17, 0.8)",
              borderColor: "rgba(0, 255, 136, 0.2)",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
            }}
          >
            <Sparkles
              className="h-16 w-16 mx-auto mb-4"
              style={{ color: "#00ff88" }}
            />
            <h3 className="text-2xl font-bold text-white mb-4">
              Ready to Start Your Journey?
            </h3>
            <p className="text-gray-300 mb-6 max-w-2xl mx-auto leading-relaxed">
              Join thousands of community members who are already earning
              rewards while helping innovative startups grow.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => {
                  navigate("/browse");
                }}
                className="px-8 py-3 rounded-xl font-semibold transition-all duration-200 inline-flex items-center justify-center"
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
                <Search className="h-4 w-4 mr-2" />
                Explore Quests
              </button>
              <button
                onClick={() => {
                  navigate("/rewards");
                }}
                className="px-8 py-3 rounded-xl font-semibold text-gray-300 border transition-all duration-200 inline-flex items-center justify-center"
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
                <Award className="h-4 w-4 mr-2" />
                View Rewards
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
