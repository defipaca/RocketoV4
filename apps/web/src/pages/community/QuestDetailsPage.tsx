import { features } from "@rocketo/config";
import {
  campaignsService,
  profilesService,
  submissionsService,
  useAnalytics,
} from "@rocketo/data";
import type {
  Campaign,
  StartupProfile,
  Submission,
  Task,
} from "@rocketo/domain";
import {
  Card,
  CardContent,
  MarkdownText,
  ProofUploader,
  TaskItem,
} from "@rocketo/ui";
import {
  Activity,
  ArrowLeft,
  Award,
  BarChart3,
  Building,
  CheckCircle,
  Clock,
  Coins,
  Edit,
  FileText,
  Globe,
  Rocket,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { SEOConfigs, SEOHead } from "../../components/SEOHead";
import { useAuth } from "../../contexts/AuthContext";

export function QuestDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { trackConversion, trackUserJourney } = useAnalytics();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [startup, setStartup] = useState<StartupProfile | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [submissions, setSubmissions] = useState<Record<string, Submission>>(
    {}
  );
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [allSubmissions, setAllSubmissions] = useState<Submission[]>([]);
  const [submissionStats, setSubmissionStats] = useState({
    totalSubmissions: 0,
    approvedSubmissions: 0,
    pendingSubmissions: 0,
    rejectedSubmissions: 0,
    totalParticipants: 0,
    totalPointsDistributed: 0,
  });

  useEffect(() => {
    if (id) {
      loadQuestDetails();
    }
  }, [id, user]);

  // Auto-refresh quest stats every 60 seconds to keep counters live (reduced frequency)
  useEffect(() => {
    if (!id || !tasks.length) return;

    const interval = setInterval(() => {
      refreshQuestStats();
    }, 60000); // 60 seconds

    return () => clearInterval(interval);
  }, [id, tasks.length]);

  const refreshQuestStats = async () => {
    if (!id || !tasks.length) return;

    try {
      const taskIds = tasks.map((task) => task.id);
      const completionCounts = await campaignsService.getTaskCompletionCounts(
        taskIds
      );

      // Update tasks with new completion counts
      const updatedTasks = tasks.map((task) => {
        const completedCount = completionCounts[task.id] || 0;
        const remainingSlots = Math.max(
          0,
          task.maxCompletions - completedCount
        );

        return {
          ...task,
          completionCount: completedCount,
          remainingSlots: remainingSlots,
        };
      });

      setTasks(updatedTasks);
    } catch (error) {
      console.error("Failed to refresh quest stats:", error);
      // Don't throw error, just log it to avoid breaking the UI
    }
  };

  const loadQuestDetails = async () => {
    if (!id) return;

    try {
      const [campaignData, tasksData] = await Promise.all([
        campaignsService.getCampaign(id),
        campaignsService.getCampaignTasks(id),
      ]);

      // If we have real campaign data, use it
      if (campaignData) {
        setCampaign(campaignData);

        // Get completion counts for all tasks
        const taskIds = tasksData?.map((task) => task.id) || [];
        const completionCounts = await campaignsService.getTaskCompletionCounts(
          taskIds
        );

        // Add completion counts to tasks
        const tasksWithCounts = (tasksData || []).map((task) => ({
          ...task,
          completionCount: completionCounts[task.id] || 0,
          remainingSlots: Math.max(
            0,
            task.maxCompletions - (completionCounts[task.id] || 0)
          ),
        }));

        setTasks(tasksWithCounts);

        // Load startup profile information
        try {
          const startupProfile = await profilesService.getStartup(
            campaignData.startupId
          );
          setStartup(startupProfile);
        } catch (error) {
          console.warn("Failed to load startup profile:", error);
          setStartup(null);
        }

        // Load user submissions regardless of owner status
        if (user && tasksData && tasksData.length > 0) {
          const taskIds = tasksData.map((task) => task.id);

          // For regular users, load only their own submissions
          const userSubmissions = await submissionsService.listSubmissions({
            userId: user.id,
          });

          const submissionMap: Record<string, Submission> = {};
          userSubmissions.forEach((sub) => {
            // Only include submissions for tasks in this quest
            if (taskIds.includes(sub.taskId)) {
              submissionMap[sub.taskId] = sub;
            }
          });
          setSubmissions(submissionMap);
        }

        // Check if user is the owner of this campaign (after startup is loaded)
        if (user && campaignData && startup) {
          const ownerCheck = startup.ownerUserId === user.id;
          setIsOwner(ownerCheck);

          // If owner, also load all submissions for admin view
          if (ownerCheck && tasksData && tasksData.length > 0) {
            const taskIds = tasksData.map((task) => task.id);
            await loadAllSubmissionsForQuest(taskIds, tasksData);
          }
        }
      }
    } catch (error) {
      console.error("Failed to load quest details:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadAllSubmissionsForQuest = async (
    taskIds: string[],
    tasksData: Task[]
  ) => {
    try {
      const allSubmissions: Submission[] = [];
      const uniqueParticipants = new Set<string>();
      let totalPointsDistributed = 0;

      // Load submissions for each task
      for (const taskId of taskIds) {
        const taskSubmissions = await submissionsService.listSubmissions({
          taskId: taskId,
          limit: 1000,
        });

        allSubmissions.push(...taskSubmissions);

        // Count unique participants and calculate points
        taskSubmissions.forEach((sub) => {
          uniqueParticipants.add(sub.userId);
          if (sub.status === "approved") {
            const task = tasksData.find((t) => t.id === taskId);
            if (task) {
              totalPointsDistributed += task.rewardPoints;
            }
          }
        });
      }

      setAllSubmissions(allSubmissions);

      // Calculate statistics
      const stats = {
        totalSubmissions: allSubmissions.length,
        approvedSubmissions: allSubmissions.filter(
          (s) => s.status === "approved"
        ).length,
        pendingSubmissions: allSubmissions.filter((s) => s.status === "pending")
          .length,
        rejectedSubmissions: allSubmissions.filter(
          (s) => s.status === "rejected"
        ).length,
        totalParticipants: uniqueParticipants.size,
        totalPointsDistributed,
      };

      setSubmissionStats(stats);
    } catch (error) {
      console.error("❌ Failed to load all submissions for quest:", error);
    }
  };

  const handleSubmitProof = async (proof: {
    url?: string;
    text?: string;
    email?: string;
  }) => {
    if (!selectedTask || !user) return;

    try {
      const submission = await submissionsService.submitProof(
        selectedTask.id,
        proof
      );
      setSubmissions((prev) => ({ ...prev, [selectedTask.id]: submission }));
      setSelectedTask(null);

      // Refresh quest stats to show updated remaining slots
      await refreshQuestStats();

      // Track quest submission analytics
      trackConversion("quest_submission", selectedTask.rewardPoints, {
        quest_id: id,
        task_id: selectedTask.id,
        task_title: selectedTask.title,
        reward_points: selectedTask.rewardPoints,
        submission_method: "proof_upload",
      });

      trackUserJourney("quest_submission_created", {
        quest_id: id,
        task_id: selectedTask.id,
        task_title: selectedTask.title,
        reward_points: selectedTask.rewardPoints,
      });
    } catch (error: any) {
      console.error("Failed to submit proof:", error);
      alert(error.message);
    }
  };
  const handleQuickVerify = async (taskId: string) => {
    if (!user) return;

    try {
      // Submit with quick verification (auto-approved in beta)
      const submission = await submissionsService.submitProof(taskId, {
        text: "Quick verification - task completed via beta mode",
        email: campaign?.collectEmails ? undefined : undefined, // Quick verify doesn't collect email
      });

      // Force auto-approve for quick verify in beta
      if (submission.status !== "approved") {
        const approvedSubmission = await submissionsService.reviewSubmission(
          submission.id,
          "approve",
          "Auto-approved via quick verify"
        );
        setSubmissions((prev) => ({ ...prev, [taskId]: approvedSubmission }));
      } else {
        setSubmissions((prev) => ({ ...prev, [taskId]: submission }));
      }

      // Refresh quest stats to update slot counts immediately
      await refreshQuestStats();

      // Track quest completion analytics
      const task = tasks.find((t) => t.id === taskId);
      if (task) {
        trackConversion("quest_completion", task.rewardPoints, {
          quest_id: id,
          task_id: taskId,
          task_title: task.title,
          reward_points: task.rewardPoints,
          completion_method: "quick_verify",
        });

        trackUserJourney("quest_task_completed", {
          quest_id: id,
          task_id: taskId,
          task_title: task.title,
          reward_points: task.rewardPoints,
        });
      }

      // Show success notification
      const notification = document.createElement("div");
      notification.className =
        "fixed top-4 right-4 bg-emerald-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 max-w-md";
      notification.innerHTML = `
        <div class="flex items-center gap-2">
          <span class="text-lg">🎉</span>
          <span>Task completed! +${
            tasks.find((t) => t.id === taskId)?.rewardPoints || 0
          } points earned!</span>
        </div>
      `;
      document.body.appendChild(notification);

      // Remove notification after 3 seconds
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 3000);
    } catch (error: any) {
      console.error("❌ Failed to quick verify:", error);

      // Provide more helpful error messages
      let errorMessage = "Failed to quick verify: " + error.message;

      if (error.message.includes("credit_points_safe")) {
        errorMessage =
          "Quick verify failed due to database function issue. The app is using fallback methods - please try again.";
      } else if (error.message.includes("already submitted")) {
        errorMessage = "You have already completed this task!";
      } else if (error.message.includes("rate limit")) {
        errorMessage = "Please wait a moment before trying again.";
      } else if (
        error.message.includes("network") ||
        error.message.includes("fetch")
      ) {
        errorMessage =
          "Network error. Please check your connection and try again.";
      } else if (error.message.includes("unauthorized")) {
        errorMessage = "Please sign in again to continue.";
      }

      // Use a more user-friendly notification instead of alert
      const notification = document.createElement("div");
      notification.className =
        "fixed top-4 right-4 bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 max-w-md";
      notification.innerHTML = `
        <div class="flex items-center gap-2">
          <span class="text-lg">⚠️</span>
          <span>${errorMessage}</span>
        </div>
      `;
      document.body.appendChild(notification);

      // Remove notification after 5 seconds
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 5000);
    }
  };

  const handleEditQuest = () => {
    if (campaign) {
      navigate(`/startup/campaigns/${campaign.id}/edit`);
    }
  };

  const getCompletionStats = () => {
    const totalTasks = tasks.length;

    // Only count approved submissions for tasks in THIS quest
    const completedTasks = tasks.filter((task) => {
      const submission = submissions[task.id];
      return submission && submission.status === "approved";
    }).length;

    const totalPoints = tasks.reduce((sum, task) => sum + task.rewardPoints, 0);

    // Only count points from approved submissions for tasks in THIS quest
    const earnedPoints = tasks.reduce((sum, task) => {
      const submission = submissions[task.id];
      if (submission && submission.status === "approved") {
        return sum + task.rewardPoints;
      }
      return sum;
    }, 0);

    return { totalTasks, completedTasks, totalPoints, earnedPoints };
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center transition-all duration-500"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        <div
          className="animate-spin h-8 w-8 border-4 border-transparent rounded-full"
          style={{
            borderTopColor: "#83EFAA",
            borderRightColor: "#83EFAA",
            borderBottomColor: "#83EFAA",
          }}
        ></div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div
        className="max-w-4xl mx-auto px-4 py-12 text-center min-h-screen transition-all duration-500"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        <h1 className="text-2xl font-bold text-white mb-4">Quest Not Found</h1>
        <button
          onClick={() => navigate("/community")}
          className="px-6 py-3 font-semibold text-white transition-all duration-200 rounded-lg"
          style={{
            background:
              "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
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
          Back to Quest Feed
        </button>
      </div>
    );
  }

  const stats = getCompletionStats();

  return (
    <>
      <SEOHead {...SEOConfigs.quest(campaign.title, id || "")} />
      <div
        className="w-full mx-auto px-3 sm:px-4 lg:px-8 py-6 sm:py-8 min-h-screen transition-all duration-500"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute rounded-full -top-20 -right-20 w-40 h-40 sm:-top-40 sm:-right-40 sm:w-80 sm:h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.15,
            }}
          ></div>
          <div
            className="absolute rounded-full -top-20 -left-20 w-40 h-40 sm:-top-40 sm:-left-40 sm:w-80 sm:h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.12,
              animationDelay: "1s",
            }}
          ></div>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-1 sm:px-2 lg:px-0">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 lg:mb-8 gap-3 sm:gap-4">
            <button
              onClick={() => navigate(user ? "/community" : "/browse")}
              className="inline-flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 text-gray-300 hover:text-white transition-all duration-300 rounded-lg hover:bg-gray-800/50 text-sm sm:text-base"
            >
              <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4 transition-transform duration-300 group-hover:-translate-x-1" />
              <span className="hidden xs:inline">
                Back to {user ? "Campaigns" : "Browse"}
              </span>
              <span className="xs:hidden">Back</span>
            </button>

            {isOwner && (
              <button
                onClick={handleEditQuest}
                className="inline-flex items-center gap-1 sm:gap-2 px-4 py-2 sm:px-6 sm:py-3 font-bold text-white transition-all duration-300 transform hover:scale-105 rounded-lg text-sm sm:text-base"
                style={{
                  background:
                    "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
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
                <Edit className="h-3 w-3 sm:h-4 sm:w-4 transition-transform duration-300 group-hover:rotate-12" />
                <span className="hidden sm:inline">Edit Campaign</span>
                <span className="sm:hidden">Edit</span>
              </button>
            )}
          </div>

          {!user && (
            <div
              className="border rounded-lg p-4 sm:p-6 mb-6 sm:mb-8 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(135deg, rgba(0, 255, 136, 0.08), rgba(0, 255, 170, 0.06))",
                borderColor: "rgba(0, 255, 136, 0.3)",
                boxShadow: "0 4px 16px rgba(0, 255, 136, 0.15)",
              }}
            >
              <div className="flex flex-col gap-3 sm:gap-4">
                {/* Title and Description Section */}
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
                    Want to Complete This Quest?
                  </h3>
                  <p className="text-gray-300 leading-relaxed text-sm sm:text-base">
                    Join our community to participate in this quest and earn{" "}
                    <span
                      className="font-semibold"
                      style={{ color: "#83EFAA" }}
                    >
                      {tasks.reduce((sum, task) => sum + task.rewardPoints, 0)}{" "}
                      points total
                    </span>{" "}
                    by completing {tasks.length} tasks!
                  </p>
                </div>

                {/* Action Buttons - Now positioned below text */}
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                  <button
                    onClick={() => navigate("/auth/signup")}
                    className="px-4 py-2.5 sm:px-6 sm:py-3 font-semibold text-black transition-all duration-200 rounded-lg text-sm sm:text-base"
                    style={{
                      background:
                        "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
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
                    Join Now
                  </button>
                  <button
                    onClick={() => navigate("/rewards")}
                    className="px-4 py-2.5 sm:px-6 sm:py-3 font-semibold text-white transition-all duration-200 border rounded-lg text-sm sm:text-base"
                    style={{
                      backgroundColor: "rgba(11, 11, 11, 0.8)",
                      borderColor: "#83EFAA",
                      boxShadow: "0 2px 10px rgba(0, 255, 136, 0.2)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "rgba(0, 255, 136, 0.08)";
                      e.currentTarget.style.boxShadow =
                        "0 4px 20px rgba(0, 255, 136, 0.35)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "rgba(11, 11, 11, 0.8)";
                      e.currentTarget.style.boxShadow =
                        "0 2px 10px rgba(0, 255, 136, 0.2)";
                    }}
                  >
                    View Rewards
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Streamlined Quest Header */}
          <Card className="mb-3 sm:mb-4 lg:mb-6 bg-gray-800/60 backdrop-blur-md border-gray-700/50 shadow-lg">
            <CardContent className="p-3 sm:p-4 lg:p-6">
              <div className="flex items-start gap-2 sm:gap-3 lg:gap-4">
                <div
                  className="w-10 h-10 sm:w-12 sm:h-12 lg:w-16 lg:h-16 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg flex-shrink-0"
                  style={{
                    background:
                      "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
                    boxShadow: "0 4px 16px rgba(0, 255, 136, 0.3)",
                  }}
                >
                  <Trophy className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-black" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col gap-2 sm:gap-3 mb-2 sm:mb-3">
                    <h1 className="text-lg sm:text-xl lg:text-3xl font-bold text-white break-words leading-tight">
                      {campaign.title}
                    </h1>
                    {startup && (
                      <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 bg-emerald-900/30 border border-emerald-500/30 rounded-full self-start">
                        <Building className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-300 font-medium text-xs sm:text-sm truncate">
                          {startup.name}
                        </span>
                        {startup.status === "verified" && (
                          <span className="text-xs bg-emerald-600 text-white px-1 sm:px-1.5 py-0.5 rounded-full flex-shrink-0">
                            ✓
                          </span>
                        )}
                      </div>
                    )}
                    
                    {/* Action buttons */}
                    {startup && (
                      <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                        <button
                          onClick={() => navigate(`/community/project/${startup.id}`)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-gray-700/50 hover:bg-gray-600/50 border border-gray-600/50 hover:border-gray-500/50 rounded-lg transition-colors duration-200 text-xs sm:text-sm text-gray-300 hover:text-white"
                        >
                          <Building className="h-3 w-3" />
                          <span>View Profile</span>
                        </button>
                        {startup.website && (
                          <a
                            href={startup.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 px-3 py-1.5 bg-blue-700/50 hover:bg-blue-600/50 border border-blue-600/50 hover:border-blue-500/50 rounded-lg transition-colors duration-200 text-xs sm:text-sm text-blue-300 hover:text-white"
                          >
                            <Globe className="h-3 w-3" />
                            <span>Visit Website</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="text-sm sm:text-base lg:text-lg text-gray-300 mb-3 sm:mb-4 leading-relaxed">
                    <MarkdownText className="text-sm sm:text-base lg:text-lg text-gray-300 break-words leading-relaxed prose prose-invert max-w-none">
                      {campaign.summary}
                    </MarkdownText>
                  </div>

                  {/* Compact Stats */}
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 lg:gap-6 text-xs sm:text-sm">
                    <div
                      className="flex flex-col xs:flex-row xs:items-center gap-0.5 xs:gap-2"
                      style={{ color: "#83EFAA" }}
                    >
                      <div className="flex items-center gap-1 sm:gap-2">
                        <Coins className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className="font-semibold">
                          {campaign.budgetPoints.toLocaleString()} pts
                        </span>
                      </div>
                      <span
                        className="text-xs hidden xs:inline"
                        style={{ color: "#83EFAA" }}
                      >
                        total budget
                      </span>
                    </div>
                    <div
                      className="flex items-center gap-1 sm:gap-2"
                      style={{ color: "#83EFAA" }}
                    >
                      <Target className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span className="font-semibold">
                        {tasks.length} tasks
                      </span>
                    </div>
                    <div
                      className="flex items-center gap-1 sm:gap-2"
                      style={{ color: "#83EFAA" }}
                    >
                      <Rocket className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span className="font-semibold">LIVE</span>
                    </div>
                    {startup?.website && (
                      <a
                        href={startup.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors text-xs sm:text-sm"
                      >
                        <span className="hidden sm:inline">Visit Website</span>
                        <span className="sm:hidden">Website</span>
                        <span>→</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Project Owner Dashboard - Live Submission Stats */}
          {user && isOwner && (
            <Card className="mb-6 sm:mb-8 bg-gray-800/60 backdrop-blur-md border-gray-700/50 shadow-lg hover:shadow-emerald-500/25 transition-all duration-300">
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 gap-3 sm:gap-0">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{
                        background:
                          "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
                        boxShadow: "0 4px 16px rgba(0, 255, 136, 0.3)",
                      }}
                    >
                      <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-black" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold text-white">
                        Quest Analytics
                      </h3>
                      <p
                        className="text-xs sm:text-sm"
                        style={{ color: "#83EFAA" }}
                      >
                        Live submission statistics
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      navigate(`/startup/campaigns/${id}/submissions`)
                    }
                    className="px-4 py-2 sm:px-6 sm:py-3 font-semibold text-white transition-all duration-200 rounded-lg text-sm sm:text-base w-full sm:w-auto"
                    style={{
                      background:
                        "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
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
                    <span className="hidden sm:inline">
                      View All Submissions
                    </span>
                    <span className="sm:hidden">View Submissions</span>
                  </button>
                </div>

                {/* Live Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <div
                    className="text-center p-3 sm:p-4 rounded-lg border"
                    style={{
                      backgroundColor: "rgba(0, 255, 136, 0.1)",
                      borderColor: "rgba(0, 255, 136, 0.3)",
                    }}
                  >
                    <div className="flex justify-center mb-1 sm:mb-2">
                      <FileText
                        className="w-5 h-5 sm:w-6 sm:h-6"
                        style={{ color: "#83EFAA" }}
                      />
                    </div>
                    <div
                      className="text-lg sm:text-2xl font-bold"
                      style={{ color: "#83EFAA" }}
                    >
                      {submissionStats.totalSubmissions}
                    </div>
                    <div className="text-xs" style={{ color: "#83EFAA" }}>
                      <span className="hidden sm:inline">
                        Total Submissions
                      </span>
                      <span className="sm:hidden">Total</span>
                    </div>
                  </div>

                  <div
                    className="text-center p-3 sm:p-4 rounded-lg border"
                    style={{
                      backgroundColor: "rgba(0, 255, 170, 0.1)",
                      borderColor: "rgba(0, 255, 170, 0.3)",
                    }}
                  >
                    <div className="flex justify-center mb-1 sm:mb-2">
                      <CheckCircle
                        className="w-5 h-5 sm:w-6 sm:h-6"
                        style={{ color: "#83EFAA" }}
                      />
                    </div>
                    <div
                      className="text-lg sm:text-2xl font-bold"
                      style={{ color: "#83EFAA" }}
                    >
                      {submissionStats.approvedSubmissions}
                    </div>
                    <div className="text-xs" style={{ color: "#83EFAA" }}>
                      Approved
                    </div>
                  </div>

                  <div
                    className="text-center p-3 sm:p-4 rounded-lg border"
                    style={{
                      backgroundColor: "rgba(0, 255, 85, 0.1)",
                      borderColor: "rgba(0, 255, 85, 0.3)",
                    }}
                  >
                    <div className="flex justify-center mb-1 sm:mb-2">
                      <Clock
                        className="w-5 h-5 sm:w-6 sm:h-6"
                        style={{ color: "#83EFAA" }}
                      />
                    </div>
                    <div
                      className="text-lg sm:text-2xl font-bold"
                      style={{ color: "#83EFAA" }}
                    >
                      {submissionStats.pendingSubmissions}
                    </div>
                    <div className="text-xs" style={{ color: "#83EFAA" }}>
                      <span className="hidden sm:inline">Pending Review</span>
                      <span className="sm:hidden">Pending</span>
                    </div>
                  </div>

                  <div
                    className="text-center p-3 sm:p-4 rounded-lg border"
                    style={{
                      backgroundColor: "rgba(0, 255, 136, 0.08)",
                      borderColor: "rgba(0, 255, 136, 0.2)",
                    }}
                  >
                    <div className="flex justify-center mb-1 sm:mb-2">
                      <Users
                        className="w-5 h-5 sm:w-6 sm:h-6"
                        style={{ color: "#83EFAA" }}
                      />
                    </div>
                    <div
                      className="text-lg sm:text-2xl font-bold"
                      style={{ color: "#83EFAA" }}
                    >
                      {submissionStats.totalParticipants}
                    </div>
                    <div className="text-xs" style={{ color: "#83EFAA" }}>
                      Participants
                    </div>
                  </div>
                </div>

                {/* Additional Stats */}
                <div className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="p-3 sm:p-4 bg-gray-800/50 rounded-lg border border-gray-600/30">
                    <div className="flex items-center justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm text-gray-400">
                          Points Distributed
                        </div>
                        <div
                          className="text-lg sm:text-xl font-bold"
                          style={{ color: "#83EFAA" }}
                        >
                          {submissionStats.totalPointsDistributed.toLocaleString()}
                        </div>
                      </div>
                      <Coins
                        className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0"
                        style={{ color: "#83EFAA" }}
                      />
                    </div>
                  </div>

                  <div className="p-3 sm:p-4 bg-gray-800/50 rounded-lg border border-gray-600/30">
                    <div className="flex items-center justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm text-gray-400">
                          Approval Rate
                        </div>
                        <div
                          className="text-lg sm:text-xl font-bold"
                          style={{ color: "#83EFAA" }}
                        >
                          {submissionStats.totalSubmissions > 0
                            ? Math.round(
                                (submissionStats.approvedSubmissions /
                                  submissionStats.totalSubmissions) *
                                  100
                              )
                            : 0}
                          %
                        </div>
                      </div>
                      <TrendingUp
                        className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0"
                        style={{ color: "#83EFAA" }}
                      />
                    </div>
                  </div>
                </div>

                {/* Recent Submissions Preview */}
                {allSubmissions.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-lg font-semibold text-white mb-4">
                      Recent Submissions
                    </h4>
                    <div className="space-y-2">
                      {allSubmissions.slice(0, 3).map((submission) => {
                        const task = tasks.find(
                          (t) => t.id === submission.taskId
                        );
                        return (
                          <div
                            key={submission.id}
                            className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-600/30"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-gradient-to-r from-secondary-600 to-primary-600 rounded-full flex items-center justify-center">
                                <span className="text-white text-sm font-bold">
                                  {submission.userId.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div>
                                <div className="text-white font-medium">
                                  {task?.title || "Unknown Task"}
                                </div>
                                <div className="text-gray-400 text-sm">
                                  User {submission.userId.slice(-6)} •{" "}
                                  {submission.createdAt.toLocaleDateString()}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-bold ${
                                  submission.status === "approved"
                                    ? "bg-green-500/20 text-green-300 border border-green-500/50"
                                    : submission.status === "rejected"
                                    ? "bg-red-500/20 text-red-300 border border-red-500/50"
                                    : "bg-yellow-500/20 text-yellow-300 border border-yellow-500/50"
                                }`}
                              >
                                {submission.status}
                              </span>
                              <span className="text-emerald-400 font-medium">
                                {task?.rewardPoints || 0} pts
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {allSubmissions.length > 3 && (
                      <div className="text-center mt-4">
                        <button
                          onClick={() =>
                            navigate(`/startup/campaigns/${id}/submissions`)
                          }
                          className="px-6 py-3 font-semibold text-white transition-all duration-200 border rounded-lg"
                          style={{
                            backgroundColor: "rgba(11, 11, 11, 0.8)",
                            borderColor: "#83EFAA",
                            boxShadow: "0 2px 10px rgba(0, 255, 136, 0.2)",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor =
                              "rgba(0, 255, 136, 0.08)";
                            e.currentTarget.style.boxShadow =
                              "0 4px 20px rgba(0, 255, 136, 0.35)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor =
                              "rgba(11, 11, 11, 0.8)";
                            e.currentTarget.style.boxShadow =
                              "0 2px 10px rgba(0, 255, 136, 0.2)";
                          }}
                        >
                          View All {allSubmissions.length} Submissions
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Compact Progress Tracker */}
          {user && !isOwner && (
            <Card className="mb-3 sm:mb-4 lg:mb-6 bg-gray-800/60 backdrop-blur-md border-gray-700/50 shadow-lg">
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center justify-between mb-2 sm:mb-3 gap-2">
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    <div
                      className="w-7 h-7 sm:w-8 sm:h-8 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{
                        background:
                          "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
                        boxShadow: "0 4px 16px rgba(0, 255, 136, 0.3)",
                      }}
                    >
                      <Activity className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-black" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm sm:text-base lg:text-lg font-bold text-white">
                        Your Progress
                      </h3>
                      <p
                        className="text-xs sm:text-sm"
                        style={{ color: "#83EFAA" }}
                      >
                        {stats.completedTasks}/{stats.totalTasks} tasks
                        completed
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div
                      className="text-lg sm:text-2xl font-bold"
                      style={{ color: "#83EFAA" }}
                    >
                      {stats.totalTasks > 0
                        ? Math.round(
                            (stats.completedTasks / stats.totalTasks) * 100
                          )
                        : 0}
                      %
                    </div>
                    <div className="text-xs" style={{ color: "#83EFAA" }}>
                      Complete
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-2 sm:mb-3">
                  <div className="bg-gray-700 rounded-full h-1.5 sm:h-2 overflow-hidden">
                    <div
                      className="h-1.5 sm:h-2 rounded-full transition-all duration-500 ease-out"
                      style={{
                        background:
                          "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
                        width: `${
                          stats.totalTasks > 0
                            ? (stats.completedTasks / stats.totalTasks) * 100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* Compact Stats */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-0 text-xs sm:text-sm">
                  <div
                    className="flex items-center gap-1 sm:gap-2"
                    style={{ color: "#83EFAA" }}
                  >
                    <Coins className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="font-semibold">
                      +{stats.earnedPoints} points earned
                    </span>
                  </div>
                  {stats.completedTasks === stats.totalTasks &&
                    stats.totalTasks > 0 && (
                      <div
                        className="font-medium text-xs sm:text-sm"
                        style={{ color: "#83EFAA" }}
                      >
                        <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1" />
                        Quest Complete!
                      </div>
                    )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Epic Missions */}
          <div className="mb-3 sm:mb-4 lg:mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 sm:mb-3 lg:mb-4 gap-2">
              <div className="flex items-center gap-2 sm:gap-3">
                <div
                  className="w-7 h-7 sm:w-8 sm:h-8 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{
                    background:
                      "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
                    boxShadow: "0 4px 16px rgba(0, 255, 136, 0.3)",
                  }}
                >
                  <Target className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-black" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg lg:text-2xl font-bold text-white">
                    Epic Missions
                  </h2>
                  <p
                    className="text-xs sm:text-sm"
                    style={{ color: "#83EFAA" }}
                  >
                    Complete all tasks to finish this quest
                  </p>
                </div>
              </div>
              {features.betaFrictionless && user && !isOwner && (
                <div
                  className="text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border font-medium self-start sm:self-auto"
                  style={{
                    color: "#83EFAA",
                    backgroundColor: "rgba(0, 255, 136, 0.1)",
                    borderColor: "rgba(0, 255, 136, 0.3)",
                  }}
                >
                  <Zap className="w-3 h-3 inline mr-1" />
                  BETA MODE
                </div>
              )}
            </div>

            {tasks.length === 0 ? (
              <Card className="bg-gray-800/60 backdrop-blur-md border-gray-700/50">
                <CardContent className="p-6 sm:p-8 text-center">
                  <div className="text-gray-400 mb-3 sm:mb-4">
                    <Award
                      className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4"
                      style={{ color: "#83EFAA" }}
                    />
                    <h3 className="text-base sm:text-lg font-semibold text-white mb-2">
                      No Tasks Yet
                    </h3>
                    <p className="text-sm sm:text-base">
                      This quest doesn't have any tasks yet. Check back later!
                    </p>
                  </div>
                  {isOwner && (
                    <button
                      onClick={handleEditQuest}
                      className="mt-3 sm:mt-4 px-4 py-2 sm:px-6 sm:py-3 font-semibold text-white transition-all duration-200 rounded-lg text-sm sm:text-base"
                      style={{
                        background:
                          "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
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
                      Add Tasks
                    </button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2 sm:space-y-3 lg:space-y-4">
                {tasks.map((task, index) => (
                  <div key={task.id} className="relative">
                    {/* Mission Number Badge */}
                    <div
                      className="absolute -left-0.5 sm:-left-1 top-1.5 sm:top-2 lg:top-3 w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 rounded-full flex items-center justify-center text-black font-bold text-xs sm:text-sm z-10 shadow-lg border-2 border-gray-900"
                      style={{
                        background:
                          "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
                        boxShadow: "0 4px 16px rgba(0, 255, 136, 0.3)",
                      }}
                    >
                      {index + 1}
                    </div>
                    <div className="ml-2.5 sm:ml-3 lg:ml-4">
                      <TaskItem
                        task={task}
                        submission={submissions[task.id]}
                        onSubmitProof={(taskId) => {
                          const task = tasks.find((t) => t.id === taskId);
                          setSelectedTask(task || null);
                        }}
                        quickVerifyEnabled={
                          features.betaFrictionless && !isOwner
                        }
                        onQuickVerify={handleQuickVerify}
                        showSignupPrompt={!user}
                        onSignUp={() => navigate("/auth/signup")}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quest Completion Status */}
          {user && !isOwner && stats.totalTasks > 0 && (
            <Card
              className={`${
                stats.completedTasks >= stats.totalTasks
                  ? "bg-gray-800/60 backdrop-blur-md border-gray-700/50"
                  : "bg-gray-800/60 backdrop-blur-md border-gray-700/50"
              }`}
            >
              <CardContent className="p-3 sm:p-4 lg:p-6 text-center">
                {stats.completedTasks >= stats.totalTasks ? (
                  <>
                    <div className="mb-2 sm:mb-3">
                      <Sparkles
                        className="w-10 h-10 sm:w-12 sm:h-12 mx-auto"
                        style={{ color: "#83EFAA" }}
                      />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                      Quest Complete!
                    </h3>
                    <p
                      className="text-base sm:text-lg mb-3 sm:mb-4"
                      style={{ color: "#83EFAA" }}
                    >
                      <strong>+{stats.earnedPoints} points</strong> earned!
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center">
                      <button
                        onClick={() => navigate("/community")}
                        className="px-4 py-2.5 sm:px-6 sm:py-3 font-semibold text-white transition-all duration-200 rounded-lg text-sm sm:text-base"
                        style={{
                          background:
                            "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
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
                        Find More Quests
                      </button>
                      <button
                        onClick={() => navigate("/rewards")}
                        className="px-4 py-2.5 sm:px-6 sm:py-3 font-semibold text-white transition-all duration-200 border rounded-lg text-sm sm:text-base"
                        style={{
                          backgroundColor: "rgba(11, 11, 11, 0.8)",
                          borderColor: "#83EFAA",
                          boxShadow: "0 2px 10px rgba(0, 255, 136, 0.2)",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "rgba(0, 255, 136, 0.08)";
                          e.currentTarget.style.boxShadow =
                            "0 4px 20px rgba(0, 255, 136, 0.35)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "rgba(11, 11, 11, 0.8)";
                          e.currentTarget.style.boxShadow =
                            "0 2px 10px rgba(0, 255, 136, 0.2)";
                        }}
                      >
                        View Wallet
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <h3 className="text-sm sm:text-base lg:text-lg font-semibold text-white mb-2 flex items-center justify-center gap-1 sm:gap-2">
                      Keep Going!{" "}
                      <Rocket
                        className="w-4 h-4 sm:w-5 sm:h-5"
                        style={{ color: "#83EFAA" }}
                      />
                    </h3>
                    <p className="text-gray-300 mb-3 sm:mb-4 text-xs sm:text-sm lg:text-base">
                      {stats.totalTasks - stats.completedTasks} more tasks to
                      earn {stats.totalPoints - stats.earnedPoints} points
                    </p>
                    <button
                      onClick={() => {
                        const incompleteTask = tasks.find(
                          (task) =>
                            !submissions[task.id] ||
                            submissions[task.id].status !== "approved"
                        );
                        if (incompleteTask) {
                          document
                            .getElementById(`task-${incompleteTask.id}`)
                            ?.scrollIntoView({ behavior: "smooth" });
                        }
                      }}
                      className="px-4 py-2.5 sm:px-6 sm:py-3 font-semibold text-gray-800 transition-all duration-200 rounded-lg text-sm sm:text-base"
                      style={{
                        background:
                          "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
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
                      Continue Quest
                    </button>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {selectedTask && (
            <ProofUploader
              isOpen={!!selectedTask}
              onClose={() => setSelectedTask(null)}
              onSubmit={handleSubmitProof}
              proofType={selectedTask.proofType}
              taskTitle={selectedTask.title}
              collectEmail={campaign?.collectEmails || false}
              emailPurpose={campaign?.emailCollectionPurpose}
            />
          )}
        </div>
      </div>
    </>
  );
}
