/** @format */

import {
  campaignsService,
  profilesService,
  submissionsService,
  subscriptionsService,
} from "@rocketo/data";
import type { Campaign, StartupProfile, Submission } from "@rocketo/domain";
import { Badge, useNotificationContext } from "@rocketo/ui";
import { ConfirmationModal } from "../../components/ConfirmationModal";
import {
  Award,
  Building,
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  Download,
  Edit,
  Eye,
  PartyPopper,
  Plus,
  Rocket,
  Trash2,
  TrendingUp,
  Users,
  Wrench,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

interface CampaignCardProps {
  campaign: Campaign;
  onEdit: () => void;
  onViewSubmissions: () => void;
  onPublish: () => void;
  collectedEmails?: string[];
  onDownloadEmails?: () => void;
}

function CampaignCard({
  campaign,
  onEdit,
  onViewSubmissions,
  onPublish,
  collectedEmails,
  onDownloadEmails,
}: CampaignCardProps) {
  const [campaignStats, setCampaignStats] = useState({
    totalSubmissions: 0,
    approvedSubmissions: 0,
    pendingSubmissions: 0,
    totalParticipants: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    loadCampaignStats();
  }, [campaign.id]);

  const loadCampaignStats = async () => {
    try {
      setLoadingStats(true);
      const tasks = await campaignsService.getCampaignTasks(campaign.id);
      const allSubmissions: Submission[] = [];
      const uniqueParticipants = new Set<string>();

      for (const task of tasks) {
        const taskSubmissions = await submissionsService.listSubmissions({
          taskId: task.id,
          limit: 1000,
        });
        allSubmissions.push(...taskSubmissions);
        taskSubmissions.forEach((sub) => uniqueParticipants.add(sub.userId));
      }

      setCampaignStats({
        totalSubmissions: allSubmissions.length,
        approvedSubmissions: allSubmissions.filter(
          (s) => s.status === "approved"
        ).length,
        pendingSubmissions: allSubmissions.filter((s) => s.status === "pending")
          .length,
        totalParticipants: uniqueParticipants.size,
      });
    } catch (error) {
      console.warn(`Failed to load stats for campaign ${campaign.id}:`, error);
    } finally {
      setLoadingStats(false);
    }
  };

  return (
    <div
      className="p-4 sm:p-6 transition-all duration-300 border rounded-xl sm:rounded-2xl backdrop-blur-sm"
      style={{
        backgroundColor: "rgba(17, 17, 17, 0.8)",
        borderColor: "rgba(60, 60, 60, 0.3)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
        e.currentTarget.style.boxShadow = "0 8px 24px rgba(0, 255, 136, 0.2)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "rgba(60, 60, 60, 0.3)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-0">
        <div className="flex-1 min-w-0">
          <div className="flex flex-col xs:flex-row xs:items-center gap-2 xs:gap-3 mb-2">
            <h3 className="text-base sm:text-lg font-semibold text-white truncate">
              {campaign.title}
            </h3>
            <Badge
              variant={campaign.status === "published" ? "success" : "warning"}
              className="text-xs self-start"
            >
              {campaign.status}
            </Badge>
          </div>

          <p className="mb-3 text-xs sm:text-sm text-gray-300 line-clamp-2">
            {campaign.summary}
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 mb-3 text-xs sm:text-sm text-gray-400">
            <span className="flex items-center gap-1">
              <DollarSign className="w-3 h-3 sm:w-4 sm:h-4" />
              {campaign.budgetPoints.toLocaleString()} pts budget
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
              {campaign.publishedAt?.toLocaleDateString() || "Not published"}
            </span>
          </div>

          {/* Campaign Statistics */}
          {campaign.status === "published" && (
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm">
              <div
                className="flex items-center gap-1"
                style={{ color: "#83EFAA" }}
              >
                <Users className="w-3 h-3 sm:w-4 sm:h-4" />
                {loadingStats ? "..." : campaignStats.totalParticipants}{" "}
                <span className="hidden sm:inline">participants</span>
                <span className="sm:hidden">users</span>
              </div>
              <div
                className="flex items-center gap-1"
                style={{ color: "#83EFAA" }}
              >
                <Award className="w-3 h-3 sm:w-4 sm:h-4" />
                {loadingStats ? "..." : campaignStats.totalSubmissions}{" "}
                <span className="hidden sm:inline">submissions</span>
                <span className="sm:hidden">subs</span>
              </div>
              <div
                className="flex items-center gap-1"
                style={{ color: "#83EFAA" }}
              >
                <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                {loadingStats ? "..." : campaignStats.approvedSubmissions}{" "}
                approved
              </div>
              {campaignStats.pendingSubmissions > 0 && (
                <div className="flex items-center gap-1 text-warning-500">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-warning-500"></span>
                  {loadingStats ? "..." : campaignStats.pendingSubmissions}{" "}
                  pending
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2 sm:ml-4">
          <button
            onClick={onEdit}
            className="inline-flex items-center justify-center px-3 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 border rounded-lg sm:rounded-xl text-gray-300 border-gray-600/50 bg-gray-800/80 hover:text-primary-400 hover:border-primary-500/50"
          >
            <Edit className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
            Edit
          </button>

          {campaign.status === "published" && (
            <button
              onClick={onViewSubmissions}
              className="inline-flex items-center justify-center px-3 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 border rounded-lg sm:rounded-xl"
              style={{
                color: "#83EFAA",
                borderColor: "rgba(0, 255, 170, 0.3)",
                backgroundColor: "rgba(0, 255, 170, 0.05)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 170, 0.5)";
                e.currentTarget.style.backgroundColor =
                  "rgba(0, 255, 170, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 170, 0.3)";
                e.currentTarget.style.backgroundColor =
                  "rgba(0, 255, 170, 0.05)";
              }}
            >
              <Eye className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
              <span className="hidden sm:inline">View Submissions</span>
              <span className="sm:hidden">View</span>
            </button>
          )}

          {campaign.status === "published" &&
            collectedEmails &&
            collectedEmails.length > 0 &&
            onDownloadEmails && (
              <button
                onClick={onDownloadEmails}
                className="inline-flex items-center justify-center px-3 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 border rounded-lg sm:rounded-xl"
                style={{
                  color: "#83EFAA",
                  borderColor: "rgba(0, 255, 85, 0.3)",
                  backgroundColor: "rgba(0, 255, 85, 0.05)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(0, 255, 85, 0.5)";
                  e.currentTarget.style.backgroundColor =
                    "rgba(0, 255, 85, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(0, 255, 85, 0.3)";
                  e.currentTarget.style.backgroundColor =
                    "rgba(0, 255, 85, 0.05)";
                }}
              >
                <Download className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                <span className="hidden sm:inline">
                  Download Emails ({collectedEmails.length})
                </span>
                <span className="sm:hidden">
                  Download ({collectedEmails.length})
                </span>
              </button>
            )}

          {campaign.status === "draft" && (
            <button
              onClick={onPublish}
              className="inline-flex items-center justify-center px-3 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 rounded-lg sm:rounded-xl"
              style={{
                background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                color: "#000",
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
              Publish
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function StartupDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotificationContext();
  const [searchParams] = useSearchParams();
  const [startup, setStartup] = useState<StartupProfile | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasActiveSubscription, setHasActiveSubscription] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [statistics, setStatistics] = useState({
    totalParticipants: 0,
    totalPointsDistributed: 0,
    totalSubmissions: 0,
    approvedSubmissions: 0,
    pendingSubmissions: 0,
  });
  const [collectedEmails, setCollectedEmails] = useState<
    Record<string, string[]>
  >({});
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  useEffect(() => {
    // Check for subscription success
    if (searchParams.get("success") === "subscription") {
      setShowSuccessMessage(true);
      // Remove the success parameter from URL
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete("success");
      window.history.replaceState({}, "", newUrl.toString());
    }
  }, [searchParams]);

  const loadDashboardData = async () => {
    if (!user) {
      console.log("❌ StartupDashboard: No user found");
      setLoading(false);
      return;
    }

    try {
      console.log("🔍 StartupDashboard: Loading profile for user:", user.id);
      console.log("🔍 User role:", user.clerkRole);
      console.log("🔍 User email:", user.email);

      const startupProfile = await profilesService.getStartupByOwner(user.id);
      console.log(
        "✅ StartupDashboard: Startup profile loaded:",
        startupProfile
      );
      setStartup(startupProfile);

      if (startupProfile) {
        // Load campaigns for this startup
        console.log("📋 Loading campaigns for startup:", startupProfile.id);
        const campaignList = await campaignsService.listByStartup(
          startupProfile.id
        );
        console.log("✅ Campaigns loaded:", campaignList.length);
        setCampaigns(campaignList);

        // Load subscription status
        try {
          const sub = await subscriptionsService.getStartupSubscription(
            startupProfile.id
          );
          const active = !!(
            sub &&
            sub.status === "active" &&
            (!sub.currentPeriodEnd || sub.currentPeriodEnd > new Date())
          );
          setHasActiveSubscription(active);
          console.log(
            "💳 Subscription status:",
            active ? "active" : "inactive"
          );
        } catch (e) {
          console.warn("⚠️ Failed to load subscription status", e);
        }

        // Load statistics for all campaigns
        await loadCampaignStatistics(campaignList);

        // Load collected emails for campaigns with email collection
        await loadCollectedEmails(campaignList);
      } else {
        console.log(
          "ℹ️ No startup profile found - showing create profile screen"
        );
      }
    } catch (error) {
      console.error("❌ Failed to load dashboard data:", error);
      console.error(
        "❌ Error details:",
        error instanceof Error ? error.message : String(error)
      );
      // Don't throw error, just set startup to null so create profile shows
      setStartup(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProfile = async () => {
    if (!user || !startup) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete your startup profile "${startup.name}"? This action cannot be undone.\n\nNote: You must delete all your quests first before deleting your profile.`
    );

    if (!confirmed) return;

    setDeleting(true);
    try {
      await profilesService.deleteStartupProfile(startup.id, user.id);

      // Show success message
      showSuccess(
        "Profile Deleted",
        "Startup profile deleted successfully! You can now create a new one."
      );

      // Redirect to create new profile
      navigate("/startup/create");
    } catch (error: any) {
      console.error("Failed to delete startup profile:", error);
      showError(
        "Delete Failed",
        error.message || "Failed to delete startup profile"
      );
    } finally {
      setDeleting(false);
    }
  };

  const loadCampaignStatistics = async (campaigns: Campaign[]) => {
    try {
      let totalParticipants = 0;
      let totalPointsDistributed = 0;
      let totalSubmissions = 0;
      let approvedSubmissions = 0;
      let pendingSubmissions = 0;

      // Get unique participants and calculate statistics for each campaign
      const allSubmissions: Submission[] = [];
      const uniqueParticipants = new Set<string>();

      for (const campaign of campaigns) {
        try {
          // Get all tasks for this campaign
          const tasks = await campaignsService.getCampaignTasks(campaign.id);

          for (const task of tasks) {
            // Get submissions for this task
            const taskSubmissions = await submissionsService.listSubmissions({
              taskId: task.id,
              limit: 1000,
            });

            allSubmissions.push(...taskSubmissions);

            // Count unique participants
            taskSubmissions.forEach((sub) =>
              uniqueParticipants.add(sub.userId)
            );

            // Count approved submissions and calculate points distributed
            taskSubmissions.forEach((sub) => {
              if (sub.status === "approved") {
                totalPointsDistributed += task.rewardPoints;
              }
            });
          }
        } catch (error) {
          console.warn(
            `Failed to load statistics for campaign ${campaign.id}:`,
            error
          );
        }
      }

      // Calculate final statistics
      totalParticipants = uniqueParticipants.size;
      totalSubmissions = allSubmissions.length;
      approvedSubmissions = allSubmissions.filter(
        (s) => s.status === "approved"
      ).length;
      pendingSubmissions = allSubmissions.filter(
        (s) => s.status === "pending"
      ).length;

      setStatistics({
        totalParticipants,
        totalPointsDistributed,
        totalSubmissions,
        approvedSubmissions,
        pendingSubmissions,
      });

      console.log("📊 Campaign statistics loaded:", {
        totalParticipants,
        totalPointsDistributed,
        totalSubmissions,
        approvedSubmissions,
        pendingSubmissions,
      });
    } catch (error) {
      console.error("Failed to load campaign statistics:", error);
    }
  };

  const loadCollectedEmails = async (campaignList: Campaign[]) => {
    try {
      const emailData: Record<string, string[]> = {};

      for (const campaign of campaignList) {
        // Check if campaign has email collection enabled
        if (campaign.collectEmails) {
          try {
            // Get collected emails from the campaign_email_collections table
            const collectedEmails =
              await submissionsService.getCollectedEmailsForCampaign(
                campaign.id
              );
            const emails = collectedEmails.map(
              (collection) => collection.email
            );

            if (emails.length > 0) {
              emailData[campaign.id] = emails;
            }
          } catch (error) {
            console.warn(
              `Failed to load emails for campaign ${campaign.id}:`,
              error
            );
          }
        }
      }

      setCollectedEmails(emailData);
    } catch (error) {
      console.error("Failed to load collected emails:", error);
    }
  };

  const downloadEmails = (campaignId: string, campaignTitle: string) => {
    const emails = collectedEmails[campaignId] || [];
    if (emails.length === 0) {
      showError("No Emails", "No emails collected for this campaign yet.");
      return;
    }

    const csvContent = `Email Address,Campaign,Collected Date\n${emails
      .map(
        (email) =>
          `${email},"${campaignTitle}",${
            new Date().toISOString().split("T")[0]
          }`
      )
      .join("\n")}`;
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${campaignTitle
      .replace(/[^a-z0-9]/gi, "_")
      .toLowerCase()}_emails.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handlePublishCampaign = async (campaignId: string) => {
    try {
      await campaignsService.publishCampaign(campaignId);
      // Reload dashboard to show updated status
      await loadDashboardData();
      console.log("Campaign published successfully!");
    } catch (error) {
      console.error("Failed to publish campaign:", error);
      showError(
        "Publish Failed",
        "Failed to publish campaign: " + (error as Error).message
      );
    }
  };

  if (loading) {
    return (
      <div
        className="flex items-center justify-center min-h-screen"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        <div className="text-center">
          <div
            className="w-12 h-12 mx-auto mb-4 border-4 rounded-full animate-spin border-t-transparent"
            style={{ borderColor: "#83EFAA" }}
          ></div>
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!startup) {
    return (
      <div
        className="relative w-full min-h-screen px-3 sm:px-4 py-8 sm:py-12 mx-auto overflow-hidden lg:px-8"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute rounded-full -top-20 -right-20 w-40 h-40 sm:-top-40 sm:-right-40 sm:w-80 sm:h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.08,
            }}
          ></div>
          <div
            className="absolute rounded-full -bottom-20 -left-20 w-40 h-40 sm:-bottom-40 sm:-left-40 sm:w-80 sm:h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.06,
              animationDelay: "1s",
            }}
          ></div>
        </div>

        <div className="relative z-10 text-center">
          <Building
            className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 sm:mb-6"
            style={{ color: "#83EFAA" }}
          />
          <div className="max-w-3xl mx-auto">
            <h1 className="mb-3 sm:mb-4 text-2xl sm:text-3xl lg:text-4xl font-bold">
              <span className="text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
                Get Your First 10 Users This Week
              </span>
            </h1>
            <p className="mb-4 sm:mb-6 text-base sm:text-lg lg:text-xl leading-relaxed text-gray-300 px-2 sm:px-0">
              Set up takes 2 minutes. Your project campaign goes live instantly.
            </p>
            <div
              className="p-4 sm:p-6 mb-6 sm:mb-8 border rounded-xl sm:rounded-2xl backdrop-blur-sm"
              style={{
                backgroundColor: "rgba(17, 17, 17, 0.8)",
                borderColor: "rgba(0, 255, 136, 0.2)",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
              }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
                <div className="min-w-0 flex-1">
                  <div
                    className="flex items-center gap-2 mb-1 font-bold"
                    style={{ color: "#83EFAA" }}
                  >
                    <Rocket className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="text-sm sm:text-base">Beta Access</span>
                  </div>
                  <div className="text-xs sm:text-sm text-gray-300">
                    Free quest creation + 500 points to get started
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <button
                    onClick={() =>
                      navigate("/startup/subscribe?plan=og_lifetime")
                    }
                    className="px-3 py-2 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold transition-all duration-200 border rounded-lg sm:rounded-xl w-full sm:w-auto"
                    style={{
                      color: "#83EFAA",
                      borderColor: "rgba(0, 255, 136, 0.5)",
                      backgroundColor: "rgba(0, 255, 136, 0.05)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "rgba(0, 255, 136, 0.1)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "rgba(0, 255, 136, 0.05)";
                    }}
                  >
                    <span className="hidden sm:inline">
                      Upgrade to OG Lifetime
                    </span>
                    <span className="sm:hidden">Upgrade</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Debug Info (only visible in development) */}
            {process.env.NODE_ENV === "development" && user && (
              <div
                className="p-3 sm:p-4 mb-3 sm:mb-4 text-xs sm:text-sm text-left border rounded-lg sm:rounded-xl"
                style={{
                  backgroundColor: "rgba(17, 17, 17, 0.8)",
                  borderColor: "rgba(251, 191, 36, 0.3)",
                }}
              >
                <div className="flex items-center gap-2 mb-2 font-bold text-warning-500">
                  <Wrench className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Debug Info:</span>
                </div>
                <div className="space-y-1 text-gray-300">
                  <div className="break-all">User ID: {user.id}</div>
                  <div>Role: {user.clerkRole}</div>
                  <div className="break-all">Email: {user.email}</div>
                  <div
                    className="mt-2 text-xs sm:text-sm"
                    style={{ color: "#fde68a" }}
                  >
                    If you're seeing this screen, it means no startup profile
                    was found for your account. Check browser console for
                    detailed logs.
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="space-y-3 sm:space-y-4">
            <button
              onClick={() => navigate("/startup/profile")}
              className="px-6 py-3 sm:px-8 sm:py-4 text-base sm:text-lg font-semibold transition-all duration-200 rounded-lg sm:rounded-xl w-full sm:w-auto"
              style={{
                background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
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
              <Rocket className="inline-block w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
              Create Your Startup Profile
            </button>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-8 text-xs sm:text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <div
                  className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full"
                  style={{ backgroundColor: "#83EFAA" }}
                ></div>
                <span>2 min setup</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full"
                  style={{ backgroundColor: "#83EFAA" }}
                ></div>
                <span>Instant approval</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full"
                  style={{ backgroundColor: "#83EFAA" }}
                ></div>
                <span>Users in 24h</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full min-h-screen px-3 sm:px-4 py-6 sm:py-8 mx-auto overflow-hidden lg:px-8"
      style={{ backgroundColor: "#0B0B0B" }}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute rounded-full -top-20 -right-20 w-40 h-40 sm:-top-40 sm:-right-40 sm:w-80 sm:h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.08,
          }}
        ></div>
        <div
          className="absolute rounded-full -bottom-20 -left-20 w-40 h-40 sm:-bottom-40 sm:-left-40 sm:w-80 sm:h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.06,
            animationDelay: "1s",
          }}
        ></div>
      </div>

      <div className="relative z-10">
        {/* Success Message */}
        {showSuccessMessage && (
          <div className="max-w-4xl mx-auto mb-8">
            <div
              className="p-6 border rounded-2xl backdrop-blur-sm"
              style={{
                backgroundColor: "rgba(17, 17, 17, 0.8)",
                borderColor: "rgba(0, 255, 136, 0.3)",
                boxShadow: "0 8px 24px rgba(0, 255, 136, 0.2)",
              }}
            >
              <div className="text-center">
                <div className="flex items-center justify-center mb-4">
                  <PartyPopper
                    className="w-16 h-16"
                    style={{ color: "#83EFAA" }}
                  />
                </div>
                <h2 className="mb-3 text-2xl font-bold text-white">
                  Payment Successful!
                </h2>
                <p className="mb-4 leading-relaxed text-gray-300">
                  Thank you for supporting Rocketo! Your subscription has been
                  processed.
                </p>
                <div
                  className="p-4 mb-4 text-sm text-gray-300 rounded-xl"
                  style={{
                    backgroundColor: "rgba(30, 30, 30, 0.6)",
                  }}
                >
                  <p className="mb-2">
                    <strong>What happens next:</strong>
                  </p>
                  <ul className="max-w-md mx-auto space-y-1 text-left">
                    <li className="flex items-center gap-2">
                      <CheckCircle
                        className="w-4 h-4"
                        style={{ color: "#83EFAA" }}
                      />
                      <span>Your payment has been processed</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle
                        className="w-4 h-4"
                        style={{ color: "#83EFAA" }}
                      />
                      <span>
                        You've secured beta pricing (locked-in for life)
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle
                        className="w-4 h-4"
                        style={{ color: "#83EFAA" }}
                      />
                      <span>You'll get priority access to new features</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Clock className="w-4 h-4" style={{ color: "#fbbf24" }} />
                      <span>
                        Premium features will activate after beta testing
                      </span>
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => setShowSuccessMessage(false)}
                  className="px-6 py-2 font-semibold transition-all duration-200 rounded-xl"
                  style={{
                    background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                    color: "#000",
                    boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                  }}
                >
                  Got it!
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8 gap-4 sm:gap-0">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
              Project Dashboard
            </h1>
            <p className="mt-1 text-sm sm:text-base text-gray-300">
              Manage your campaigns and track growth
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
            <button
              onClick={() => navigate("/startup/wallet")}
              className="inline-flex items-center justify-center px-3 py-2 sm:px-4 sm:py-2 font-semibold transition-all duration-200 border rounded-lg sm:rounded-xl text-sm sm:text-base"
              style={{
                color: "#83EFAA",
                borderColor: "rgba(0, 255, 136, 0.3)",
                backgroundColor: "rgba(0, 255, 136, 0.05)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
                e.currentTarget.style.backgroundColor =
                  "rgba(0, 255, 136, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.3)";
                e.currentTarget.style.backgroundColor =
                  "rgba(0, 255, 136, 0.05)";
              }}
            >
              <DollarSign className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              Wallet
            </button>
            <button
              onClick={() => navigate("/startup/campaigns/new")}
              className="inline-flex items-center justify-center px-3 py-2 sm:px-4 sm:py-2 font-semibold transition-all duration-200 rounded-lg sm:rounded-xl text-sm sm:text-base"
              style={{
                background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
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
              <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">New Campaign</span>
              <span className="sm:hidden">New</span>
            </button>
          </div>
        </div>

        {/* Startup Profile Status */}
        <div
          className="mb-6 sm:mb-8 overflow-hidden border rounded-xl sm:rounded-2xl"
          style={{
            background: "rgba(17, 17, 17, 0.8)",
            borderColor: "rgba(0, 255, 136, 0.2)",
            backdropFilter: "blur(10px)",
          }}
        >
          <div className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
              <h2
                className="text-lg sm:text-xl font-semibold"
                style={{ color: "#83EFAA" }}
              >
                Project Profile
              </h2>
              <div className="flex flex-col xs:flex-row xs:items-center gap-2 xs:gap-3">
                <span
                  className="px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold rounded-full self-start"
                  style={{
                    backgroundColor:
                      startup.status === "verified"
                        ? "rgba(0, 255, 136, 0.1)"
                        : startup.status === "rejected"
                        ? "rgba(239, 68, 68, 0.1)"
                        : "rgba(251, 191, 36, 0.1)",
                    color:
                      startup.status === "verified"
                        ? "#83EFAA"
                        : startup.status === "rejected"
                        ? "#ef4444"
                        : "#fbbf24",
                    border: `1px solid ${
                      startup.status === "verified"
                        ? "rgba(0, 255, 136, 0.3)"
                        : startup.status === "rejected"
                        ? "rgba(239, 68, 68, 0.3)"
                        : "rgba(251, 191, 36, 0.3)"
                    }`,
                  }}
                >
                  {startup.status}
                </span>
                <div className="flex gap-2 w-full xs:w-auto">
                  <button
                    onClick={() => navigate("/startup/profile/edit")}
                    className="flex-1 px-3 py-2 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold transition-all duration-200 border rounded-lg"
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
                    Edit Profile
                  </button>
                  <button
                    onClick={handleDeleteProfile}
                    disabled={deleting}
                    className="flex items-center justify-center px-3 py-2 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold transition-all duration-200 border rounded-lg"
                    style={{
                      color: deleting ? "#9ca3af" : "#ef4444",
                      borderColor: deleting
                        ? "rgba(60, 60, 60, 0.5)"
                        : "rgba(239, 68, 68, 0.3)",
                      backgroundColor: deleting
                        ? "rgba(17, 17, 17, 0.8)"
                        : "rgba(239, 68, 68, 0.05)",
                      cursor: deleting ? "not-allowed" : "pointer",
                    }}
                    onMouseEnter={(e) => {
                      if (!deleting) {
                        e.currentTarget.style.borderColor =
                          "rgba(239, 68, 68, 0.5)";
                        e.currentTarget.style.backgroundColor =
                          "rgba(239, 68, 68, 0.1)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = deleting
                        ? "rgba(60, 60, 60, 0.5)"
                        : "rgba(239, 68, 68, 0.3)";
                      e.currentTarget.style.backgroundColor = deleting
                        ? "rgba(17, 17, 17, 0.8)"
                        : "rgba(239, 68, 68, 0.05)";
                    }}
                  >
                    {deleting ? (
                      <>
                        <div className="w-4 h-4 mr-1 border-2 border-red-400 rounded-full animate-spin border-t-transparent"></div>
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="px-4 sm:px-6 pb-4 sm:pb-6">
            <div className="flex items-start gap-3 sm:gap-4">
              <div
                className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex-shrink-0"
                style={{
                  background: "rgba(0, 255, 136, 0.1)",
                  border: "1px solid rgba(0, 255, 136, 0.2)",
                }}
              >
                {startup.logoUrl ? (
                  <img
                    src={startup.logoUrl}
                    alt={startup.name}
                    className="w-6 h-6 sm:w-8 sm:h-8 rounded"
                  />
                ) : (
                  <Building
                    className="w-5 h-5 sm:w-6 sm:h-6"
                    style={{ color: "#83EFAA" }}
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base sm:text-lg font-semibold text-white truncate">
                  {startup.name}
                </h3>
                {startup.website && (
                  <a
                    href={startup.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm transition-colors duration-200 truncate block"
                    style={{ color: "#83EFAA" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "#83EFAA")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color = "#83EFAA")
                    }
                  >
                    {startup.website}
                  </a>
                )}
                {startup.description && (
                  <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-gray-300 line-clamp-2">
                    {startup.description}
                  </p>
                )}
              </div>
            </div>

            {startup.status === "pending" && (
              <div
                className="p-4 mt-4 border rounded-lg"
                style={{
                  background: "rgba(251, 191, 36, 0.1)",
                  borderColor: "rgba(251, 191, 36, 0.3)",
                }}
              >
                <p className="text-sm" style={{ color: "#fbbf24" }}>
                  Your project profile is under review. You'll be able to create
                  campaigns once verified.
                </p>
              </div>
            )}

            {startup.status === "rejected" && (
              <div
                className="p-4 mt-4 border rounded-lg"
                style={{
                  background: "rgba(239, 68, 68, 0.1)",
                  borderColor: "rgba(239, 68, 68, 0.3)",
                }}
              >
                <p className="text-sm" style={{ color: "#ef4444" }}>
                  Your project profile was not approved. Please contact support
                  for more information.
                </p>
              </div>
            )}

            {startup.status === "verified" && !hasActiveSubscription && (
              <div
                className="p-4 mt-4 border rounded-lg"
                style={{
                  background: "rgba(0, 255, 136, 0.05)",
                  borderColor: "rgba(0, 255, 136, 0.2)",
                }}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm" style={{ color: "#83EFAA" }}>
                      Trial active: You can publish 1 quest (500 pts budget).
                      Subscribe to unlock multiple live quests and higher
                      budgets.
                    </p>
                  </div>
                  <button
                    onClick={() => navigate("/startup/subscribe")}
                    className="px-3 py-2 sm:px-4 sm:py-2 w-full sm:w-auto text-xs sm:text-sm font-semibold transition-all duration-200 border rounded-lg"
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
                    <span className="hidden sm:inline">Subscribe</span>
                    <span className="sm:hidden">Subscribe</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Campaigns */}
        <div className="grid gap-6 sm:gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div
              className="overflow-hidden border rounded-xl sm:rounded-2xl"
              style={{
                background: "rgba(17, 17, 17, 0.8)",
                borderColor: "rgba(0, 255, 136, 0.2)",
                backdropFilter: "blur(10px)",
              }}
            >
              <div
                className="p-4 sm:p-6 border-b"
                style={{ borderColor: "rgba(0, 255, 136, 0.1)" }}
              >
                <h2
                  className="text-lg sm:text-xl font-semibold"
                  style={{ color: "#83EFAA" }}
                >
                  Your Campaigns
                </h2>
              </div>
              <div className="p-4 sm:p-6">
                {campaigns.length === 0 ? (
                  <div className="py-8 sm:py-12 text-center">
                    <TrendingUp
                      className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4"
                      style={{ color: "#83EFAA" }}
                    />
                    <p className="mb-3 sm:mb-4 text-sm sm:text-base text-gray-300">
                      No campaigns created yet
                    </p>
                    {startup.status === "verified" && (
                      <button
                        onClick={() => navigate("/startup/campaigns/new")}
                        className="px-3 py-2 sm:px-4 sm:py-2 font-semibold transition-all duration-200 border rounded-lg text-sm sm:text-base"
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
                        Create Your First Campaign
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 sm:space-y-4">
                    {campaigns.map((campaign) => (
                      <CampaignCard
                        key={campaign.id}
                        campaign={campaign}
                        onEdit={() =>
                          navigate(`/startup/campaigns/${campaign.id}/edit`)
                        }
                        onViewSubmissions={() =>
                          navigate(
                            `/startup/campaigns/${campaign.id}/submissions`
                          )
                        }
                        onPublish={() => handlePublishCampaign(campaign.id)}
                        collectedEmails={collectedEmails[campaign.id]}
                        onDownloadEmails={() =>
                          downloadEmails(campaign.id, campaign.title)
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Stats Sidebar */}
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-6 lg:space-y-6">
            <div
              className="p-4 sm:p-6 overflow-hidden border rounded-xl sm:rounded-2xl"
              style={{
                background: "rgba(17, 17, 17, 0.8)",
                borderColor: "rgba(0, 255, 136, 0.2)",
                backdropFilter: "blur(10px)",
              }}
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-4">
                <Users
                  className="w-6 h-6 sm:w-8 sm:h-8"
                  style={{ color: "#83EFAA" }}
                />
                <div>
                  <div className="text-lg sm:text-2xl font-bold text-white">
                    {statistics.totalParticipants}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-300">
                    <span className="hidden sm:inline">Total Participants</span>
                    <span className="sm:hidden">Participants</span>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="p-4 sm:p-6 overflow-hidden border rounded-xl sm:rounded-2xl"
              style={{
                background: "rgba(17, 17, 17, 0.8)",
                borderColor: "rgba(0, 255, 136, 0.2)",
                backdropFilter: "blur(10px)",
              }}
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-4">
                <DollarSign
                  className="w-6 h-6 sm:w-8 sm:h-8"
                  style={{ color: "#83EFAA" }}
                />
                <div>
                  <div className="text-lg sm:text-2xl font-bold text-white">
                    {statistics.totalPointsDistributed.toLocaleString()}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-300">
                    <span className="hidden sm:inline">Points Distributed</span>
                    <span className="sm:hidden">Points</span>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="p-4 sm:p-6 overflow-hidden border rounded-xl sm:rounded-2xl"
              style={{
                background: "rgba(17, 17, 17, 0.8)",
                borderColor: "rgba(0, 255, 136, 0.2)",
                backdropFilter: "blur(10px)",
              }}
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-4">
                <Award
                  className="w-6 h-6 sm:w-8 sm:h-8"
                  style={{ color: "#83EFAA" }}
                />
                <div>
                  <div className="text-lg sm:text-2xl font-bold text-white">
                    {statistics.totalSubmissions}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-300">
                    <span className="hidden sm:inline">Total Submissions</span>
                    <span className="sm:hidden">Submissions</span>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="p-4 sm:p-6 overflow-hidden border rounded-xl sm:rounded-2xl"
              style={{
                background: "rgba(17, 17, 17, 0.8)",
                borderColor: "rgba(0, 255, 136, 0.2)",
                backdropFilter: "blur(10px)",
              }}
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-4">
                <CheckCircle
                  className="w-6 h-6 sm:w-8 sm:h-8"
                  style={{ color: "#83EFAA" }}
                />
                <div>
                  <div className="text-lg sm:text-2xl font-bold text-white">
                    {statistics.approvedSubmissions}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-300">
                    Approved
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
