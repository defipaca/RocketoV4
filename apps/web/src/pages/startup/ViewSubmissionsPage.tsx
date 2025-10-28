/** @format */

import {
  campaignsService,
  profilesService,
  submissionsService,
} from "@rocketo/data";
import type {
  Campaign,
  StartupProfile,
  Submission,
  Task,
} from "@rocketo/domain";
import { Badge, useNotificationContext } from "@rocketo/ui";
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle,
  Download,
  ExternalLink,
  Eye,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function ViewSubmissionsPage() {
  const { id: campaignId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showError } = useNotificationContext();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [startup, setStartup] = useState<StartupProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [selectedSubmission, setSelectedSubmission] =
    useState<Submission | null>(null);
  const [showSubmissionModal, setShowSubmissionModal] = useState(false);

  useEffect(() => {
    if (campaignId && user) {
      loadCampaignData();
    }
  }, [campaignId, user]);

  const loadCampaignData = async () => {
    if (!campaignId || !user) return;

    try {
      setLoading(true);
      console.log("🔍 Loading campaign data for:", campaignId);

      // Load campaign details
      const campaignData = await campaignsService.getCampaign(campaignId);
      setCampaign(campaignData);

      // Check if user is the owner of this campaign
      if (campaignData && user) {
        // First, get the startup profile to check ownership
        const startupProfile = await profilesService.getStartup(
          campaignData.startupId
        );
        setStartup(startupProfile);

        console.log("🔍 Debug ownership check:");
        console.log("  - User ID:", user.id);
        console.log("  - User ID type:", typeof user.id);
        console.log("  - Campaign startupId:", campaignData.startupId);
        console.log(
          "  - Campaign startupId type:",
          typeof campaignData.startupId
        );
        console.log("  - Startup profile:", startupProfile);
        console.log("  - Startup ownerUserId:", startupProfile?.ownerUserId);
        console.log(
          "  - Startup ownerUserId type:",
          typeof startupProfile?.ownerUserId
        );
        console.log(
          "  - Are they equal?",
          startupProfile?.ownerUserId === user.id
        );
        console.log(
          "  - String comparison:",
          String(startupProfile?.ownerUserId) === String(user.id)
        );

        // Check if the current user is the owner of the startup that owns this campaign
        // Use both strict equality and string comparison as fallback
        const isOwnerCheck =
          startupProfile &&
          (startupProfile.ownerUserId === user.id ||
            String(startupProfile.ownerUserId) === String(user.id));
        setIsOwner(Boolean(isOwnerCheck));

        console.log("  - Is owner check result:", isOwnerCheck);
        console.log("  - Will redirect?", !isOwnerCheck);

        if (!isOwnerCheck) {
          // User is not the owner, redirect them
          console.warn(
            "User is not the owner of this campaign, redirecting..."
          );
          navigate("/startup");
          return;
        }

        // Load tasks and submissions only if user is owner
        if (isOwnerCheck) {
          // Load tasks for this campaign
          const tasksData = await campaignsService.getCampaignTasks(
            campaignData.id
          );
          setTasks(tasksData);

          // Load all submissions for this campaign
          await loadSubmissions(tasksData);
        }
      }
    } catch (error) {
      console.error("Failed to load campaign data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadSubmissions = async (tasksData: Task[]) => {
    if (!campaignId) return;

    try {
      // Get all submissions for all tasks in this campaign
      const allSubmissions: Submission[] = [];

      for (const task of tasksData) {
        const taskSubmissions = await submissionsService.listSubmissions({
          taskId: task.id,
          limit: 100,
        });
        allSubmissions.push(...taskSubmissions);
      }

      setSubmissions(allSubmissions);
      console.log("📊 Loaded submissions:", allSubmissions.length);
    } catch (error) {
      console.error("Failed to load submissions:", error);
    }
  };

  const handleViewProof = (submission: Submission) => {
    setSelectedSubmission(submission);
    setShowSubmissionModal(true);
  };

  const handleDownloadCSV = () => {
    if (submissions.length === 0) {
      showError("No Data", "No submissions to export");
      return;
    }

    console.log("📊 CSV Export - Total submissions:", submissions.length);
    console.log(
      "📊 CSV Export - Submissions with emails:",
      submissions.filter((s) => s.participantEmail).length
    );
    console.log(
      "📊 CSV Export - Sample data:",
      submissions.slice(0, 3).map((s) => ({
        id: s.id,
        email: s.participantEmail,
        hasEmail: !!s.participantEmail,
      }))
    );

    // Create CSV headers
    const headers = [
      "Submission ID",
      "Task Title",
      "Task Points",
      "User ID",
      "Participant Email",
      "Proof Type",
      "Proof Content",
      "Proof URL",
      "Status",
      "Review Note",
      "Submitted Date",
      "Reviewed Date",
      "Reviewed By",
    ];

    // Create CSV rows
    const rows = filteredSubmissions.map((submission) => {
      const task = tasks.find((t) => t.id === submission.taskId);
      return [
        submission.id,
        task?.title || "Unknown Task",
        task?.rewardPoints || 0,
        submission.userId,
        submission.participantEmail || "",
        submission.proofUrl ? "URL" : "Text",
        submission.proofText || "",
        submission.proofUrl || "",
        submission.status,
        submission.reviewNote || "",
        submission.createdAt.toISOString(),
        submission.reviewedAt?.toISOString() || "",
        submission.reviewedBy || "",
      ];
    });

    // Combine headers and rows
    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    // Create and download file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `quest_submissions_${
        campaign?.title?.replace(/[^a-z0-9]/gi, "_") || "campaign"
      }_${new Date().toISOString().split("T")[0]}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReview = async (
    submissionId: string,
    decision: "approve" | "reject",
    note?: string
  ) => {
    try {
      await submissionsService.reviewSubmission(submissionId, decision, note);
      // Reload submissions
      await loadSubmissions(tasks);
    } catch (error) {
      console.error("Failed to review submission:", error);
      showError("Review Failed", "Failed to review submission");
    }
  };

  // Show loading if auth is still loading
  if (!user) {
    return (
      <div
        className="relative w-full min-h-screen px-4 py-8"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.08,
            }}
          ></div>
          <div
            className="absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.06,
              animationDelay: "1s",
            }}
          ></div>
        </div>

        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="mb-4 text-2xl font-bold text-white">
              Not Authenticated
            </h1>
            <p className="mb-6 text-gray-400">
              Please sign in to view submissions.
            </p>
            <button
              onClick={() => navigate("/auth/signin")}
              className="inline-flex items-center gap-2 px-6 py-3 font-bold transition-all duration-200 rounded-lg"
              style={{
                background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                color: "#000",
                boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 4px 20px rgba(0, 255, 136, 0.5)";
                e.currentTarget.style.transform = "scale(1.05)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 2px 10px rgba(0, 255, 136, 0.3)";
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div
        className="relative w-full min-h-screen px-4 py-8"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.08,
            }}
          ></div>
          <div
            className="absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.06,
              animationDelay: "1s",
            }}
          ></div>
        </div>

        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div
              className="w-12 h-12 mx-auto mb-4 border-4 rounded-full animate-spin border-t-transparent"
              style={{ borderColor: "#83EFAA" }}
            ></div>
            <p className="text-gray-400">Loading submissions...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div
        className="relative w-full min-h-screen px-4 py-8"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.08,
            }}
          ></div>
          <div
            className="absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.06,
              animationDelay: "1s",
            }}
          ></div>
        </div>

        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="mb-4 text-2xl font-bold text-white">
              Campaign Not Found
            </h1>
            <p className="mb-6 text-gray-400">
              The campaign you're looking for doesn't exist.
            </p>
            <button
              onClick={() => navigate("/startup")}
              className="inline-flex items-center gap-2 px-6 py-3 font-bold transition-all duration-200 rounded-lg"
              style={{
                background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                color: "#000",
                boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 4px 20px rgba(0, 255, 136, 0.5)";
                e.currentTarget.style.transform = "scale(1.05)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 2px 10px rgba(0, 255, 136, 0.3)";
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Filter submissions by selected task
  const filteredSubmissions = selectedTask
    ? submissions.filter((sub) => sub.taskId === selectedTask)
    : submissions;

  return (
    <div
      className="relative w-full min-h-screen px-4 py-8"
      style={{ backgroundColor: "#0B0B0B" }}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.08,
          }}
        ></div>
        <div
          className="absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.06,
            animationDelay: "1s",
          }}
        ></div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/startup")}
            className="inline-flex items-center px-4 py-2 mb-4 text-sm font-semibold transition-all duration-200 border rounded-lg group"
            style={{
              color: "#83EFAA",
              borderColor: "rgba(0, 255, 136, 0.3)",
              backgroundColor: "rgba(0, 255, 136, 0.05)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
              e.currentTarget.style.backgroundColor = "rgba(0, 255, 136, 0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.3)";
              e.currentTarget.style.backgroundColor = "rgba(0, 255, 136, 0.05)";
            }}
          >
            <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
            Back to Dashboard
          </button>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-bold text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
                Quest Submissions
              </h1>
              <h2 className="mb-4 text-xl text-gray-300">{campaign.title}</h2>
              {startup && (
                <div className="flex items-center gap-2 text-gray-400">
                  <Users className="w-4 h-4" />
                  <span>{startup.name}</span>
                </div>
              )}
            </div>

            <div className="text-right">
              <div className="text-2xl font-bold" style={{ color: "#83EFAA" }}>
                {submissions.length}
              </div>
              <div className="text-sm text-gray-400">Total Submissions</div>
              {submissions.length > 0 && (
                <button
                  onClick={handleDownloadCSV}
                  className="inline-flex items-center gap-2 px-4 py-2 mt-3 text-sm font-semibold transition-all duration-200 border rounded-lg"
                  style={{
                    color: "#83EFAA",
                    borderColor: "rgba(0, 255, 136, 0.3)",
                    backgroundColor: "rgba(0, 255, 136, 0.05)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(0, 255, 136, 0.5)";
                    e.currentTarget.style.backgroundColor =
                      "rgba(0, 255, 136, 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(0, 255, 136, 0.3)";
                    e.currentTarget.style.backgroundColor =
                      "rgba(0, 255, 136, 0.05)";
                  }}
                >
                  <Download className="w-4 h-4" />
                  Download CSV
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Campaign Stats */}
        <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-4">
          <div
            className="p-6 border rounded-2xl"
            style={{
              backgroundColor: "rgba(0, 255, 136, 0.05)",
              borderColor: "rgba(0, 255, 136, 0.2)",
              backdropFilter: "blur(10px)",
            }}
          >
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8" style={{ color: "#83EFAA" }} />
              <div>
                <div className="text-2xl font-bold text-white">
                  {submissions.length}
                </div>
                <div className="text-sm text-gray-400">Total Submissions</div>
              </div>
            </div>
          </div>

          <div
            className="p-6 border rounded-2xl"
            style={{
              backgroundColor: "rgba(0, 255, 136, 0.05)",
              borderColor: "rgba(0, 255, 136, 0.2)",
              backdropFilter: "blur(10px)",
            }}
          >
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8" style={{ color: "#00aaff" }} />
              <div>
                <div className="text-2xl font-bold text-white">
                  {tasks.length}
                </div>
                <div className="text-sm text-gray-400">Tasks</div>
              </div>
            </div>
          </div>

          <div
            className="p-6 border rounded-2xl"
            style={{
              backgroundColor: "rgba(0, 255, 136, 0.05)",
              borderColor: "rgba(0, 255, 136, 0.2)",
              backdropFilter: "blur(10px)",
            }}
          >
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8" style={{ color: "#83EFAA" }} />
              <div>
                <div className="text-2xl font-bold text-white">
                  {submissions.filter((s) => s.status === "approved").length}
                </div>
                <div className="text-sm text-gray-400">Approved</div>
              </div>
            </div>
          </div>

          <div
            className="p-6 border rounded-2xl"
            style={{
              backgroundColor: "rgba(0, 255, 136, 0.05)",
              borderColor: "rgba(0, 255, 136, 0.2)",
              backdropFilter: "blur(10px)",
            }}
          >
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8" style={{ color: "#aa00ff" }} />
              <div>
                <div className="text-2xl font-bold text-white">
                  {campaign.publishedAt?.toLocaleDateString() || "Draft"}
                </div>
                <div className="text-sm text-gray-400">Published</div>
              </div>
            </div>
          </div>
        </div>

        {/* Task Filter */}
        {tasks.length > 1 && (
          <div
            className="p-6 mb-6 border rounded-2xl"
            style={{
              backgroundColor: "rgba(0, 255, 136, 0.03)",
              borderColor: "rgba(0, 255, 136, 0.2)",
              backdropFilter: "blur(10px)",
            }}
          >
            <h3
              className="mb-4 text-lg font-semibold"
              style={{ color: "#83EFAA" }}
            >
              Filter by Task
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedTask(null)}
                className="px-4 py-2 text-sm font-semibold transition-all duration-200 border rounded-lg"
                style={{
                  color: selectedTask === null ? "#000" : "#83EFAA",
                  borderColor:
                    selectedTask === null
                      ? "transparent"
                      : "rgba(0, 255, 136, 0.3)",
                  background:
                    selectedTask === null
                      ? "linear-gradient(135deg, #83EFAA, #83EFAA)"
                      : "rgba(0, 255, 136, 0.05)",
                }}
                onMouseEnter={(e) => {
                  if (selectedTask !== null) {
                    e.currentTarget.style.borderColor =
                      "rgba(0, 255, 136, 0.5)";
                    e.currentTarget.style.backgroundColor =
                      "rgba(0, 255, 136, 0.1)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedTask !== null) {
                    e.currentTarget.style.borderColor =
                      "rgba(0, 255, 136, 0.3)";
                    e.currentTarget.style.backgroundColor =
                      "rgba(0, 255, 136, 0.05)";
                  }
                }}
              >
                All Tasks ({submissions.length})
              </button>
              {tasks.map((task) => {
                const taskSubmissions = submissions.filter(
                  (s) => s.taskId === task.id
                );
                const isSelected = selectedTask === task.id;
                return (
                  <button
                    key={task.id}
                    onClick={() => setSelectedTask(task.id)}
                    className="px-4 py-2 text-sm font-semibold transition-all duration-200 border rounded-lg"
                    style={{
                      color: isSelected ? "#000" : "#83EFAA",
                      borderColor: isSelected
                        ? "transparent"
                        : "rgba(0, 255, 136, 0.3)",
                      background: isSelected
                        ? "linear-gradient(135deg, #83EFAA, #83EFAA)"
                        : "rgba(0, 255, 136, 0.05)",
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.borderColor =
                          "rgba(0, 255, 136, 0.5)";
                        e.currentTarget.style.backgroundColor =
                          "rgba(0, 255, 136, 0.1)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.borderColor =
                          "rgba(0, 255, 136, 0.3)";
                        e.currentTarget.style.backgroundColor =
                          "rgba(0, 255, 136, 0.05)";
                      }
                    }}
                  >
                    {task.title} ({taskSubmissions.length})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Submissions Table */}
        <div
          className="overflow-hidden border rounded-2xl"
          style={{
            backgroundColor: "rgba(0, 255, 136, 0.03)",
            borderColor: "rgba(0, 255, 136, 0.2)",
            backdropFilter: "blur(10px)",
          }}
        >
          <div
            className="p-6 border-b"
            style={{ borderColor: "rgba(0, 255, 136, 0.2)" }}
          >
            <h3 className="text-lg font-semibold" style={{ color: "#83EFAA" }}>
              {selectedTask
                ? `Submissions for: ${
                    tasks.find((t) => t.id === selectedTask)?.title
                  }`
                : "All Submissions"}
            </h3>
          </div>
          <div className="p-6">
            {filteredSubmissions.length === 0 ? (
              <div className="py-12 text-center">
                <Eye className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="mb-2 text-gray-300">No submissions yet</p>
                <p className="text-sm text-gray-400">
                  {selectedTask
                    ? "No submissions for this task"
                    : "No submissions for this quest yet"}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr
                      className="border-b"
                      style={{ borderColor: "rgba(0, 255, 136, 0.2)" }}
                    >
                      <th
                        className="px-4 py-3 text-left"
                        style={{ color: "#83EFAA" }}
                      >
                        Task
                      </th>
                      <th
                        className="px-4 py-3 text-left"
                        style={{ color: "#83EFAA" }}
                      >
                        User ID
                      </th>
                      <th
                        className="px-4 py-3 text-left"
                        style={{ color: "#83EFAA" }}
                      >
                        Email
                      </th>
                      <th
                        className="px-4 py-3 text-left"
                        style={{ color: "#83EFAA" }}
                      >
                        Proof
                      </th>
                      <th
                        className="px-4 py-3 text-left"
                        style={{ color: "#83EFAA" }}
                      >
                        Status
                      </th>
                      <th
                        className="px-4 py-3 text-left"
                        style={{ color: "#83EFAA" }}
                      >
                        Submitted
                      </th>
                      <th
                        className="px-4 py-3 text-left"
                        style={{ color: "#83EFAA" }}
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSubmissions.map((submission) => {
                      const task = tasks.find(
                        (t) => t.id === submission.taskId
                      );
                      return (
                        <tr
                          key={submission.id}
                          className="transition-colors duration-200 border-b"
                          style={{ borderColor: "rgba(0, 255, 136, 0.1)" }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor =
                              "rgba(0, 255, 136, 0.05)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor =
                              "transparent";
                          }}
                        >
                          <td className="px-4 py-3">
                            <div className="font-medium text-white">
                              {task?.title || "Unknown Task"}
                            </div>
                            <div className="text-xs text-gray-400">
                              {task?.rewardPoints} points
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm text-gray-300">
                              {submission.userId}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {submission.participantEmail ? (
                              <div className="text-sm text-blue-400">
                                {submission.participantEmail}
                              </div>
                            ) : (
                              <div className="text-sm italic text-gray-500">
                                No email
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleViewProof(submission)}
                                className="inline-flex items-center px-3 py-1 text-xs font-semibold transition-all duration-200 border rounded-lg"
                                style={{
                                  color: "#00aaff",
                                  borderColor: "rgba(0, 170, 255, 0.3)",
                                  backgroundColor: "rgba(0, 170, 255, 0.05)",
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.borderColor =
                                    "rgba(0, 170, 255, 0.5)";
                                  e.currentTarget.style.backgroundColor =
                                    "rgba(0, 170, 255, 0.1)";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.borderColor =
                                    "rgba(0, 170, 255, 0.3)";
                                  e.currentTarget.style.backgroundColor =
                                    "rgba(0, 170, 255, 0.05)";
                                }}
                              >
                                <Eye className="w-3 h-3 mr-1" />
                                View
                              </button>
                              <div className="max-w-xs text-xs text-gray-300 truncate">
                                {submission.proofUrl
                                  ? "Link Proof"
                                  : submission.proofText?.substring(0, 50) +
                                    "..."}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={
                                submission.status === "approved"
                                  ? "success"
                                  : submission.status === "rejected"
                                  ? "error"
                                  : "warning"
                              }
                            >
                              {submission.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-gray-300">
                            {submission.createdAt.toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            {submission.status === "pending" && (
                              <div className="flex gap-2">
                                <button
                                  onClick={() =>
                                    handleReview(
                                      submission.id,
                                      "approve",
                                      "Approved by project owner"
                                    )
                                  }
                                  className="px-3 py-1 text-xs font-semibold text-white transition-all duration-200 rounded-lg"
                                  style={{
                                    background:
                                      "linear-gradient(135deg, #10b981, #059669)",
                                    boxShadow:
                                      "0 2px 8px rgba(16, 185, 129, 0.3)",
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.boxShadow =
                                      "0 4px 12px rgba(16, 185, 129, 0.5)";
                                    e.currentTarget.style.transform =
                                      "scale(1.05)";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.boxShadow =
                                      "0 2px 8px rgba(16, 185, 129, 0.3)";
                                    e.currentTarget.style.transform =
                                      "scale(1)";
                                  }}
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() =>
                                    handleReview(
                                      submission.id,
                                      "reject",
                                      "Rejected by project owner"
                                    )
                                  }
                                  className="px-3 py-1 text-xs font-semibold transition-all duration-200 border rounded-lg"
                                  style={{
                                    color: "#f87171",
                                    borderColor: "rgba(248, 113, 113, 0.3)",
                                    backgroundColor:
                                      "rgba(248, 113, 113, 0.05)",
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "rgba(248, 113, 113, 0.5)";
                                    e.currentTarget.style.backgroundColor =
                                      "rgba(248, 113, 113, 0.1)";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "rgba(248, 113, 113, 0.3)";
                                    e.currentTarget.style.backgroundColor =
                                      "rgba(248, 113, 113, 0.05)";
                                  }}
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                            {submission.status === "approved" && (
                              <div
                                className="flex items-center gap-1 text-sm"
                                style={{ color: "#10b981" }}
                              >
                                <CheckCircle className="w-4 h-4" />
                                Auto-approved (Beta)
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Submission Modal */}
        {showSubmissionModal && selectedSubmission && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
            <div
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto border rounded-2xl"
              style={{
                backgroundColor: "#0B0B0B",
                borderColor: "rgba(0, 255, 136, 0.3)",
              }}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
                    Submission Details
                  </h3>
                  <button
                    onClick={() => {
                      setShowSubmissionModal(false);
                      setSelectedSubmission(null);
                    }}
                    className="p-2 text-gray-400 transition-colors duration-200 border rounded-lg"
                    style={{
                      borderColor: "rgba(100, 100, 100, 0.3)",
                      backgroundColor: "rgba(100, 100, 100, 0.1)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor =
                        "rgba(248, 113, 113, 0.5)";
                      e.currentTarget.style.backgroundColor =
                        "rgba(248, 113, 113, 0.1)";
                      e.currentTarget.style.color = "#f87171";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor =
                        "rgba(100, 100, 100, 0.3)";
                      e.currentTarget.style.backgroundColor =
                        "rgba(100, 100, 100, 0.1)";
                      e.currentTarget.style.color = "#9ca3af";
                    }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Basic Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-400">
                        Submission ID
                      </label>
                      <p className="font-mono text-sm text-white">
                        {selectedSubmission.id}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-400">User ID</label>
                      <p className="font-mono text-sm text-white">
                        {selectedSubmission.userId}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-400">Status</label>
                      <Badge
                        variant={
                          selectedSubmission.status === "approved"
                            ? "success"
                            : selectedSubmission.status === "rejected"
                            ? "error"
                            : "warning"
                        }
                      >
                        {selectedSubmission.status}
                      </Badge>
                    </div>
                    <div>
                      <label className="text-sm text-gray-400">Submitted</label>
                      <p className="text-sm text-white">
                        {selectedSubmission.createdAt.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Email */}
                  {selectedSubmission.participantEmail && (
                    <div>
                      <label className="text-sm text-gray-400">
                        Participant Email
                      </label>
                      <p className="text-sm text-blue-400">
                        {selectedSubmission.participantEmail}
                      </p>
                    </div>
                  )}

                  {/* Task Info */}
                  {(() => {
                    const task = tasks.find(
                      (t) => t.id === selectedSubmission.taskId
                    );
                    return task ? (
                      <div>
                        <label className="text-sm text-gray-400">Task</label>
                        <div
                          className="p-3 border rounded-lg"
                          style={{
                            backgroundColor: "rgba(0, 255, 136, 0.05)",
                            borderColor: "rgba(0, 255, 136, 0.2)",
                          }}
                        >
                          <p className="font-medium text-white">{task.title}</p>
                          <p className="mt-1 text-sm text-gray-300">
                            {task.instructionsMd}
                          </p>
                          <p
                            className="mt-2 text-sm"
                            style={{ color: "#83EFAA" }}
                          >
                            {task.rewardPoints} points
                          </p>
                        </div>
                      </div>
                    ) : null;
                  })()}

                  {/* Proof */}
                  <div>
                    <label className="text-sm text-gray-400">Proof</label>
                    <div
                      className="p-4 border rounded-lg"
                      style={{
                        backgroundColor: "rgba(0, 255, 136, 0.05)",
                        borderColor: "rgba(0, 255, 136, 0.2)",
                      }}
                    >
                      {selectedSubmission.proofUrl ? (
                        <div>
                          <p className="mb-2 text-white">Link Proof:</p>
                          <a
                            href={selectedSubmission.proofUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-blue-400 break-all hover:text-blue-300"
                          >
                            <ExternalLink className="w-4 h-4" />
                            {selectedSubmission.proofUrl}
                          </a>
                        </div>
                      ) : selectedSubmission.proofText ? (
                        <div>
                          <p className="mb-2 text-white">Text Proof:</p>
                          <p className="text-gray-300 whitespace-pre-wrap">
                            {selectedSubmission.proofText}
                          </p>
                        </div>
                      ) : (
                        <p className="text-gray-400">No proof provided</p>
                      )}
                    </div>
                  </div>

                  {/* Review Info */}
                  {selectedSubmission.reviewedBy && (
                    <div>
                      <label className="text-sm text-gray-400">
                        Review Details
                      </label>
                      <div
                        className="p-3 border rounded-lg"
                        style={{
                          backgroundColor: "rgba(0, 255, 136, 0.05)",
                          borderColor: "rgba(0, 255, 136, 0.2)",
                        }}
                      >
                        <p className="text-sm text-white">
                          <span className="text-gray-400">Reviewed by:</span>{" "}
                          {selectedSubmission.reviewedBy}
                        </p>
                        {selectedSubmission.reviewedAt && (
                          <p className="text-sm text-white">
                            <span className="text-gray-400">Reviewed at:</span>{" "}
                            {selectedSubmission.reviewedAt.toLocaleString()}
                          </p>
                        )}
                        {selectedSubmission.reviewNote && (
                          <p className="mt-2 text-sm text-white">
                            <span className="text-gray-400">Note:</span>{" "}
                            {selectedSubmission.reviewNote}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  {selectedSubmission.status === "pending" && (
                    <div
                      className="flex gap-3 pt-4 border-t"
                      style={{ borderColor: "rgba(0, 255, 136, 0.2)" }}
                    >
                      <button
                        onClick={() => {
                          handleReview(
                            selectedSubmission.id,
                            "approve",
                            "Approved by project owner"
                          );
                          setShowSubmissionModal(false);
                          setSelectedSubmission(null);
                        }}
                        className="flex-1 px-4 py-2 font-semibold text-white transition-all duration-200 rounded-lg"
                        style={{
                          background:
                            "linear-gradient(135deg, #10b981, #059669)",
                          boxShadow: "0 2px 10px rgba(16, 185, 129, 0.3)",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.boxShadow =
                            "0 4px 20px rgba(16, 185, 129, 0.5)";
                          e.currentTarget.style.transform = "scale(1.02)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.boxShadow =
                            "0 2px 10px rgba(16, 185, 129, 0.3)";
                          e.currentTarget.style.transform = "scale(1)";
                        }}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => {
                          handleReview(
                            selectedSubmission.id,
                            "reject",
                            "Rejected by project owner"
                          );
                          setShowSubmissionModal(false);
                          setSelectedSubmission(null);
                        }}
                        className="flex-1 px-4 py-2 font-semibold transition-all duration-200 border rounded-lg"
                        style={{
                          color: "#f87171",
                          borderColor: "rgba(248, 113, 113, 0.3)",
                          backgroundColor: "rgba(248, 113, 113, 0.05)",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor =
                            "rgba(248, 113, 113, 0.5)";
                          e.currentTarget.style.backgroundColor =
                            "rgba(248, 113, 113, 0.1)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor =
                            "rgba(248, 113, 113, 0.3)";
                          e.currentTarget.style.backgroundColor =
                            "rgba(248, 113, 113, 0.05)";
                        }}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
