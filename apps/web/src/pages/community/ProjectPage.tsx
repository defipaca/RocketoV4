import {
  campaignsService,
  feedbackService,
  profilesService,
} from "@rocketo/data";
import type {
  Campaign,
  FeedbackStats,
  ProjectFeedback,
  StartupProfile,
} from "@rocketo/domain";
import {
  Card,
  CardContent,
  MarkdownText,
  useNotificationContext,
} from "@rocketo/ui";
import {
  ArrowLeft,
  Building,
  Calendar,
  CheckCircle,
  ExternalLink,
  Gamepad2,
  Globe,
  Star,
  Target,
  Trophy,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

export function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showError, showSuccess } = useNotificationContext();
  const [project, setProject] = useState<StartupProfile | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [projectRating, setProjectRating] = useState(0);
  const [userFeedback, setUserFeedback] = useState("");
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedbackList, setFeedbackList] = useState<ProjectFeedback[]>([]);
  const [feedbackStats, setFeedbackStats] = useState<FeedbackStats | null>(
    null
  );
  const [userExistingFeedback] = useState<ProjectFeedback | null>(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  useEffect(() => {
    if (id) {
      loadProjectData();
    }
  }, [id]);

  const loadProjectData = async () => {
    try {
      setLoading(true);

      // Load project details
      const projectData = await profilesService.getStartup(id!);

      if (projectData) {
        setProject(projectData);

        // Load campaigns for this project
        const campaignData = await campaignsService.listByStartup(
          projectData.id
        );
        setCampaigns(campaignData);

        // Load feedback data
        await loadFeedbackData(projectData.id);
      } else {
        setProject(null);
        setCampaigns([]);
      }
    } catch (error) {
      console.error("❌ Failed to load project data:", error);
      // Show empty state instead of demo data
      setProject(null);
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  };

  const loadFeedbackData = async (projectId: string) => {
    try {
      setFeedbackLoading(true);

      // Load feedback list and stats
      const [feedbackData, statsData] = await Promise.all([
        feedbackService.getFeedbackByProject(projectId),
        feedbackService.getFeedbackStats(projectId),
      ]);

      setFeedbackList(feedbackData);
      setFeedbackStats(statsData);

      // Check if current user has existing feedback (you'd need to get current user ID)
      // For now, we'll skip this since we don't have auth context here
      // const currentUserId = user?.id;
      // if (currentUserId) {
      //   const existingFeedback = await feedbackService.getUserFeedbackForProject(projectId, currentUserId);
      //   setUserExistingFeedback(existingFeedback);
      // }
    } catch (error) {
      console.error("Failed to load feedback data:", error);
      // Set empty data on error
      setFeedbackList([]);
      setFeedbackStats({
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      });
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleSubmitFeedback = async () => {
    if (projectRating === 0 || !userFeedback.trim()) {
      showError(
        "Validation Error",
        "Please provide both a rating and feedback."
      );
      return;
    }

    if (!id) {
      showError("Project Error", "Project ID not found.");
      return;
    }

    try {
      setFeedbackLoading(true);

      // For now, we'll use a placeholder user ID since we don't have auth context
      // In a real implementation, you'd get this from the auth context
      const userId = "demo-user-" + Date.now(); // Placeholder

      if (userExistingFeedback) {
        // Update existing feedback
        await feedbackService.updateFeedback(userExistingFeedback.id, {
          rating: projectRating,
          feedbackText: userFeedback,
        });
      } else {
        // Create new feedback
        await feedbackService.createFeedback({
          projectId: id,
          userId: userId,
          rating: projectRating,
          feedbackText: userFeedback,
        });
      }

      // Reload feedback data
      await loadFeedbackData(id);

      showSuccess(
        "Feedback Submitted",
        "Thank you for your feedback! It has been submitted."
      );
      setUserFeedback("");
      setProjectRating(0);
      setShowFeedbackForm(false);
    } catch (error) {
      console.error("Failed to submit feedback:", error);
      showError(
        "Submission Failed",
        "Failed to submit feedback. Please try again."
      );
    } finally {
      setFeedbackLoading(false);
    }
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        <div className="text-center">
          <div
            className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4"
            style={{ borderColor: "#83EFAA" }}
          ></div>
          <p className="text-gray-400">Loading project details...</p>
          <p className="text-gray-500 text-sm mt-2">Project ID: {id}</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-800/60 flex items-center justify-center">
            <Building className="h-8 w-8 text-gray-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Project Not Found
          </h1>
          <p className="text-gray-400 mb-6">
            The project you're looking for doesn't exist.
          </p>
          <p className="text-gray-500 text-sm mb-4">Project ID: {id}</p>
          <button
            onClick={() => navigate("/browse")}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-all duration-300 border rounded-lg"
            style={{
              backgroundColor: "rgba(0, 255, 136, 0.05)",
              borderColor: "rgba(0, 255, 136, 0.2)",
              color: "#83EFAA",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(0, 255, 136, 0.1)";
              e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.4)";
              e.currentTarget.style.boxShadow =
                "0 4px 12px rgba(0, 255, 136, 0.15)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(0, 255, 136, 0.05)";
              e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.2)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#0B0B0B" }}>
      {/* Header */}
      <div className="bg-gray-800/40 backdrop-blur-sm border-b border-gray-700">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => navigate("/browse")}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all duration-300 border rounded-lg bg-gray-800/60 backdrop-blur-sm border-gray-700/50 text-gray-300 hover:bg-gray-700/60 hover:border-gray-600/60"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Projects
            </button>
          </div>

          {/* Project Header */}
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            <div className="flex-shrink-0">
              {project.logoUrl ? (
                <img
                  src={project.logoUrl}
                  alt={project.name}
                  className="w-32 h-32 rounded-2xl border-2 border-gray-600 shadow-lg"
                />
              ) : (
                <div className="w-32 h-32 bg-gradient-to-r from-secondary-600 to-primary-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Building className="h-16 w-16 text-white" />
                </div>
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <h1 className="text-4xl font-bold text-white">
                  {project.name}
                </h1>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-sm font-bold border border-emerald-500/50">
                  <CheckCircle className="h-3 w-3" />
                  Verified
                </span>
              </div>

              <p className="text-lg text-gray-300 mb-6 leading-relaxed">
                {project.description}
              </p>

              <div className="flex flex-wrap gap-4">
                {project.website && (
                  <a
                    href={project.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-300 rounded-xl border border-blue-500/50 hover:bg-blue-500/30 transition-colors"
                  >
                    <Globe className="h-4 w-4" />
                    <span>Visit Website</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}

                <div className="flex items-center gap-2 px-4 py-2 bg-gray-700/50 text-gray-300 rounded-xl">
                  <CheckCircle className="h-4 w-4" />
                  <span>Verified Project</span>
                </div>

                <div className="flex items-center gap-2 px-4 py-2 bg-gray-700/50 text-gray-300 rounded-xl">
                  <Gamepad2 className="h-4 w-4" />
                  <span>{campaigns.length} active quests</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Active Quests */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-6">
            <Gamepad2 className="h-6 w-6 text-emerald-400" />
            <h2 className="text-2xl font-bold text-white">Active Quests</h2>
            <span className="px-2 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-sm font-bold border border-emerald-500/50">
              {campaigns.length}
            </span>
          </div>

          {campaigns.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {campaigns.map((campaign) => (
                <div
                  key={campaign.id}
                  className="group cursor-pointer bg-gradient-to-br from-gray-800/40 to-gray-700/40 backdrop-blur-sm border border-gray-600/30 hover:border-emerald-500/50 hover:scale-105 transition-all duration-500 shadow-lg hover:shadow-2xl hover:shadow-emerald-500/25 rounded-xl"
                  onClick={() => navigate(`/community/quest/${campaign.id}`)}
                >
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl flex items-center justify-center">
                        <Trophy className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                          {campaign.title}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <Calendar className="h-3 w-3" />
                          <span>
                            Published {campaign.createdAt.toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-gray-300 mb-4 line-clamp-3">
                      <MarkdownText className="text-gray-300">
                        {campaign.summary}
                      </MarkdownText>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-emerald-400">
                        <Trophy className="h-4 w-4" />
                        <span className="font-bold">
                          {campaign.budgetPoints.toLocaleString()} points
                        </span>
                      </div>
                      <button
                        onClick={() =>
                          navigate(`/community/quest/${campaign.id}`)
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-all duration-300 border rounded-lg"
                        style={{
                          backgroundColor: "rgba(0, 255, 136, 0.05)",
                          borderColor: "rgba(0, 255, 136, 0.2)",
                          color: "#83EFAA",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "rgba(0, 255, 136, 0.1)";
                          e.currentTarget.style.borderColor =
                            "rgba(0, 255, 136, 0.4)";
                          e.currentTarget.style.boxShadow =
                            "0 4px 12px rgba(0, 255, 136, 0.15)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "rgba(0, 255, 136, 0.05)";
                          e.currentTarget.style.borderColor =
                            "rgba(0, 255, 136, 0.2)";
                          e.currentTarget.style.boxShadow = "none";
                        }}
                      >
                        <Gamepad2 className="h-4 w-4" />
                        Start Quest
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-800/60 flex items-center justify-center">
                  <Target className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  No Active Quests
                </h3>
                <p className="text-gray-400 mb-6">
                  {project.name} doesn't have any active quests at the moment.
                  Check back later for new opportunities!
                </p>
                <button
                  onClick={() => navigate("/browse")}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-all duration-300 border rounded-lg"
                  style={{
                    backgroundColor: "rgba(0, 255, 136, 0.05)",
                    borderColor: "rgba(0, 255, 136, 0.2)",
                    color: "#83EFAA",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor =
                      "rgba(0, 255, 136, 0.1)";
                    e.currentTarget.style.borderColor =
                      "rgba(0, 255, 136, 0.4)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 12px rgba(0, 255, 136, 0.15)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor =
                      "rgba(0, 255, 136, 0.05)";
                    e.currentTarget.style.borderColor =
                      "rgba(0, 255, 136, 0.2)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  Browse Other Projects
                </button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Project Stats */}
        <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700">
          <CardContent className="p-6">
            <h3 className="text-xl font-bold text-white mb-4">
              Project Statistics
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-emerald-400 mb-1">
                  {campaigns.length}
                </div>
                <div className="text-sm text-gray-400">Active Quests</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400 mb-1">
                  {feedbackStats
                    ? feedbackStats.averageRating.toFixed(1)
                    : "0.0"}
                </div>
                <div className="text-sm text-gray-400">
                  Community Rating ({feedbackStats?.totalReviews || 0} reviews)
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-400 mb-1">
                  {campaigns.reduce(
                    (total, campaign) => total + campaign.budgetPoints,
                    0
                  )}
                </div>
                <div className="text-sm text-gray-400">Total Points</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-400 mb-1">
                  {new Date(project.createdAt).toLocaleDateString()}
                </div>
                <div className="text-sm text-gray-400">Joined</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Project Feedback & Rating */}
        <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700 mt-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Star className="h-6 w-6 text-yellow-400" />
                <h3 className="text-xl font-bold text-white">
                  Project Feedback & Rating
                </h3>
              </div>
              <button
                onClick={() => setShowFeedbackForm(!showFeedbackForm)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all duration-300 border rounded-lg bg-gray-800/60 backdrop-blur-sm border-gray-700/50 text-white hover:bg-gray-700/60 hover:border-gray-600/60"
              >
                {showFeedbackForm ? "Cancel" : "Leave Feedback"}
              </button>
            </div>

            {/* Feedback Form */}
            {showFeedbackForm && (
              <div className="bg-gray-700/50 rounded-lg p-6 border border-gray-600/30 mb-6">
                <h4 className="text-lg font-semibold text-white mb-4">
                  Rate & Review {project.name}
                </h4>

                {/* Star Rating */}
                <div className="mb-4">
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Rating
                  </label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setProjectRating(star)}
                        className={`text-2xl transition-colors ${
                          star <= projectRating
                            ? "text-yellow-400"
                            : "text-gray-500 hover:text-yellow-300"
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                  <p className="text-gray-400 text-xs mt-1">
                    {projectRating === 0
                      ? "Click to rate"
                      : projectRating === 1
                      ? "Poor"
                      : projectRating === 2
                      ? "Fair"
                      : projectRating === 3
                      ? "Good"
                      : projectRating === 4
                      ? "Very Good"
                      : "Excellent"}
                  </p>
                </div>

                {/* Feedback Text */}
                <div className="mb-4">
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    Your Feedback
                  </label>
                  <textarea
                    value={userFeedback}
                    onChange={(e) => setUserFeedback(e.target.value)}
                    placeholder="Share your experience with this project..."
                    className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    rows={4}
                  />
                </div>

                {/* Submit Button */}
                <div className="flex gap-3">
                  <button
                    onClick={handleSubmitFeedback}
                    disabled={projectRating === 0 || !userFeedback.trim()}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-all duration-300 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor:
                        projectRating === 0 || !userFeedback.trim()
                          ? "rgba(107, 114, 128, 0.3)"
                          : "rgba(0, 255, 136, 0.1)",
                      borderColor:
                        projectRating === 0 || !userFeedback.trim()
                          ? "rgba(107, 114, 128, 0.3)"
                          : "rgba(0, 255, 136, 0.2)",
                      color:
                        projectRating === 0 || !userFeedback.trim()
                          ? "#9CA3AF"
                          : "#83EFAA",
                    }}
                    onMouseEnter={(e) => {
                      if (!(projectRating === 0 || !userFeedback.trim())) {
                        e.currentTarget.style.backgroundColor =
                          "rgba(0, 255, 136, 0.15)";
                        e.currentTarget.style.borderColor =
                          "rgba(0, 255, 136, 0.4)";
                        e.currentTarget.style.boxShadow =
                          "0 4px 12px rgba(0, 255, 136, 0.15)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!(projectRating === 0 || !userFeedback.trim())) {
                        e.currentTarget.style.backgroundColor =
                          "rgba(0, 255, 136, 0.1)";
                        e.currentTarget.style.borderColor =
                          "rgba(0, 255, 136, 0.2)";
                        e.currentTarget.style.boxShadow = "none";
                      }
                    }}
                  >
                    Submit Feedback
                  </button>
                  <button
                    onClick={() => {
                      setShowFeedbackForm(false);
                      setProjectRating(0);
                      setUserFeedback("");
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all duration-300 border rounded-lg bg-gray-800/60 backdrop-blur-sm border-gray-700/50 text-white hover:bg-gray-700/60 hover:border-gray-600/60"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Real Community Feedback */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-white mb-4">
                Community Reviews ({feedbackStats?.totalReviews || 0})
              </h4>

              {feedbackLoading ? (
                <div className="text-center py-8">
                  <div
                    className="animate-spin h-8 w-8 border-4 border-t-transparent rounded-full mx-auto mb-4"
                    style={{ borderColor: "#83EFAA" }}
                  ></div>
                  <p className="text-gray-400">Loading feedback...</p>
                </div>
              ) : feedbackList.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-400 mb-4">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-800/60 flex items-center justify-center">
                      <Star className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      No Reviews Yet
                    </h3>
                    <p>
                      Be the first to share your experience with this project!
                    </p>
                  </div>
                </div>
              ) : (
                feedbackList.map((feedback) => (
                  <div
                    key={feedback.id}
                    className="bg-gray-700/50 rounded-lg p-4 border border-gray-600/30"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-secondary-600 to-primary-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-bold">
                          {feedback.userId.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-white font-medium">
                          User {feedback.userId.slice(-6)}
                        </p>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span
                              key={star}
                              className={`text-sm ${
                                star <= feedback.rating
                                  ? "text-yellow-400"
                                  : "text-gray-500"
                              }`}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                      <span className="text-gray-400 text-sm ml-auto">
                        {new Date(feedback.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {feedback.feedbackText && (
                      <p className="text-gray-300 text-sm">
                        "{feedback.feedbackText}"
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
