import {
  betaFeedbackService,
  campaignsService,
  mailingListService,
  metricsService,
  profilesService,
  referralsService,
  submissionsService,
} from "@rocketo/data";
import type {
  AdminReferralStats,
  Campaign,
  ReferralSystemHealth,
  StartupProfile,
  Submission,
} from "@rocketo/domain";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
  useNotificationContext,
} from "@rocketo/ui";
import {
  Activity,
  Award,
  BarChart3,
  Bug,
  Building,
  CheckCircle,
  Database,
  DollarSign,
  Download,
  Edit,
  Eye,
  Globe,
  Lightbulb,
  Mail,
  MessageSquare,
  MousePointer,
  PieChart,
  RefreshCw,
  Settings,
  Share2,
  Shield,
  Star,
  Target,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SEOConfigs, SEOHead } from "../../components/SEOHead";

interface AdminStats {
  totalUsers: number;
  totalStartups: number;
  totalCampaigns: number;
  totalSubmissions: number;
  totalPointsDistributed: number;
  pendingReviews: number;
  activeCampaigns: number;
  verifiedStartups: number;
  mailingListSubscribers: number;
  emailCollected: number;
  userEngagement: number;
  conversionRate: number;
  averageSessionTime: number;
  topIndustries: string[];
  recentActivity: any[];
  questsCreated: number;
  projectsRegistered: number;
  bannedUsers: number;
  totalFeedback: number;
  averageRating: number;
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const { showSuccess, showError, showInfo } = useNotificationContext();
  const [loading, setLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "projects"
    | "quests"
    | "feedback"
    | "mailing"
    | "referrals"
    | "analytics"
    | "settings"
  >("overview");

  // Data states
  const [allStartups, setAllStartups] = useState<StartupProfile[]>([]);
  const [allCampaigns, setAllCampaigns] = useState<Campaign[]>([]);
  const [allSubmissions, setAllSubmissions] = useState<Submission[]>([]);
  const [campaignTasks, setCampaignTasks] = useState<Record<string, any[]>>({});
  const [allMailingList, setAllMailingList] = useState<any[]>([]);
  const [allBetaFeedback, setAllBetaFeedback] = useState<any[]>([]);
  const [mailingListStats, setMailingListStats] = useState<any>(null);
  const [betaFeedbackStats, setBetaFeedbackStats] = useState<any>(null);
  const [referralStats, setReferralStats] = useState<AdminReferralStats | null>(
    null
  );
  const [referralHealth, setReferralHealth] =
    useState<ReferralSystemHealth | null>(null);

  // Feedback modal state
  const [selectedFeedback, setSelectedFeedback] = useState<any>(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  // Project modal state (for future use)
  // const [selectedProject, setSelectedProject] = useState<StartupProfile | null>(null);
  // const [showProjectModal, setShowProjectModal] = useState(false);

  const [adminStats, setAdminStats] = useState<AdminStats>({
    totalUsers: 0,
    totalStartups: 0,
    totalCampaigns: 0,
    totalSubmissions: 0,
    totalPointsDistributed: 0,
    pendingReviews: 0,
    activeCampaigns: 0,
    verifiedStartups: 0,
    mailingListSubscribers: 0,
    emailCollected: 0,
    userEngagement: 0,
    conversionRate: 0,
    averageSessionTime: 0,
    topIndustries: [],
    recentActivity: [],
    questsCreated: 0,
    projectsRegistered: 0,
    bannedUsers: 0,
    totalFeedback: 0,
    averageRating: 0,
  });

  // UI states
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadAdminData();
    // Refresh data every 30 seconds
    const interval = setInterval(loadAdminData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadAdminData = async () => {
    try {
      setLoading(true);

      // Load all data in parallel
      const [
        allStartupsData,
        allCampaignsData,
        allSubmissionsData,
        siteStatsData,
        mailingListData,
        betaFeedbackData,
        mailingListStatsData,
        betaFeedbackStatsData,
        referralStatsData,
        referralHealthData,
      ] = await Promise.all([
        profilesService.listVerifiedStartups(),
        campaignsService.listAllCampaigns(),
        submissionsService.listSubmissions({ limit: 1000 }),
        metricsService.getSiteStats(),
        mailingListService.getAllSubscribers(),
        betaFeedbackService.getAllFeedback(),
        mailingListService.getMailingListStats(),
        betaFeedbackService.getFeedbackStats(),
        referralsService.getAdminReferralStats(),
        referralsService.getReferralSystemHealth(),
      ]);

      setAllStartups(allStartupsData);
      setAllCampaigns(allCampaignsData);
      setAllSubmissions(allSubmissionsData);

      setAllMailingList(mailingListData);
      setAllBetaFeedback(betaFeedbackData);
      setMailingListStats(mailingListStatsData);
      setBetaFeedbackStats(betaFeedbackStatsData);
      setReferralStats(referralStatsData);
      setReferralHealth(referralHealthData);

      // Load tasks for each campaign to calculate submission counts
      setTasksLoading(true);
      const tasksData: Record<string, any[]> = {};
      for (const campaign of allCampaignsData) {
        try {
          const tasks = await campaignsService.getCampaignTasks(campaign.id);
          tasksData[campaign.id] = tasks;
        } catch (error) {
          console.warn(
            `Failed to load tasks for campaign ${campaign.id}:`,
            error
          );
          tasksData[campaign.id] = [];
        }
      }
      setCampaignTasks(tasksData);
      setTasksLoading(false);

      // Calculate comprehensive stats
      const totalUsers = siteStatsData.totalMembers;
      const totalStartups = allStartupsData.length;
      const totalCampaigns = allCampaignsData.length;
      const totalSubmissions = allSubmissionsData.length;
      const activeCampaigns = allCampaignsData.filter(
        (c) => c.status === "published"
      ).length;
      const verifiedStartups = allStartupsData.filter(
        (s) => s.status === "verified"
      ).length;
      const pendingReviews = allSubmissionsData.filter(
        (s) => s.status === "pending"
      ).length;

      // Calculate points distributed
      const totalPointsDistributed = allSubmissionsData
        .filter((s) => s.status === "approved")
        .reduce((sum, sub) => {
          const campaign = allCampaignsData.find((c) => c.id === sub.taskId);
          return sum + (campaign?.budgetPoints || 0);
        }, 0);

      // Calculate email collection stats from real data
      const emailCollected = mailingListStatsData.totalSubscribers;

      // Calculate user engagement
      const userEngagement = totalUsers > 0 ? totalSubmissions / totalUsers : 0;

      // Calculate conversion rate
      const conversionRate =
        totalUsers > 0 ? (activeCampaigns / totalUsers) * 100 : 0;

      // Get top industries
      const industryCount = allStartupsData.reduce((acc, startup) => {
        const industry = startup.industry || "Unknown";
        acc[industry] = (acc[industry] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      const topIndustries = Object.entries(industryCount)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([industry]) => industry);

      // Generate recent activity
      const recentActivity = [
        ...allStartupsData.slice(0, 3).map((startup) => ({
          type: "startup_registered",
          message: `New startup registered: ${startup.name}`,
          timestamp: startup.createdAt,
          status: startup.status,
        })),
        ...allCampaignsData.slice(0, 3).map((campaign) => ({
          type: "campaign_created",
          message: `New campaign created: ${campaign.title}`,
          timestamp: campaign.createdAt,
          status: campaign.status,
        })),
        ...allSubmissionsData.slice(0, 4).map((submission) => ({
          type: "submission_received",
          message: `New submission received for quest`,
          timestamp: submission.createdAt,
          status: submission.status,
        })),
      ]
        .sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        )
        .slice(0, 10);

      setAdminStats({
        totalUsers,
        totalStartups,
        totalCampaigns,
        totalSubmissions,
        totalPointsDistributed,
        pendingReviews,
        activeCampaigns,
        verifiedStartups,
        mailingListSubscribers: mailingListStatsData.totalSubscribers,
        emailCollected,
        userEngagement: Math.round(userEngagement * 100) / 100,
        conversionRate: Math.round(conversionRate * 100) / 100,
        averageSessionTime: 8.5, // Simulated
        topIndustries,
        recentActivity,
        questsCreated: totalCampaigns,
        projectsRegistered: totalStartups,
        bannedUsers: 0, // Will implement user management
        totalFeedback: betaFeedbackStatsData.total,
        averageRating: betaFeedbackStatsData.averageRating,
      });
    } catch (error) {
      console.error("Failed to load admin data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCampaign = async (campaignId: string) => {
    const campaign = allCampaigns.find((c) => c.id === campaignId);
    if (!campaign) {
      console.error("Campaign not found:", campaignId);
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete the quest "${campaign.title}"?\n\nThis action cannot be undone and will remove all associated tasks and submissions.`
    );

    if (!confirmed) {
      return;
    }

    try {
      await campaignsService.unpublishCampaign(campaignId);
      showSuccess("Quest Deleted", "Quest deleted successfully");
      loadAdminData();
    } catch (error) {
      console.error("Failed to delete campaign:", error);
      showError("Delete Failed", "Failed to delete quest. Please try again.");
    }
  };

  const handleViewCampaign = (campaign: Campaign) => {
    const startup = allStartups.find((s) => s.id === campaign.startupId);
    const tasks = campaignTasks[campaign.id] || [];
    const taskIds = tasks.map((task) => task.id);
    const submissions = allSubmissions.filter((s) =>
      taskIds.includes(s.taskId)
    );

    const details = `Quest Details:
    
Title: ${campaign.title}
Project: ${startup?.name || "Unknown"}
Status: ${campaign.status}
Budget Points: ${campaign.budgetPoints}
Tasks: ${tasks.length}
Submissions: ${submissions.length}
Created: ${campaign.createdAt.toLocaleDateString()}
Updated: ${campaign.updatedAt.toLocaleDateString()}

Summary: ${campaign.summary || "No summary available"}

Tasks:
${
  tasks
    .map(
      (task, index) =>
        `${index + 1}. ${task.title} (${task.rewardPoints} points)`
    )
    .join("\n") || "No tasks available"
}`;

    showInfo("Quest Details", details);
  };

  const handleEditCampaign = (campaign: Campaign) => {
    // For now, show campaign details in a modal-like alert
    // In the future, this could navigate to a dedicated admin edit page

    const startup = allStartups.find((s) => s.id === campaign.startupId);
    const tasks = campaignTasks[campaign.id] || [];

    const editInfo = `Campaign Edit Options for "${campaign.title}":

Current Details:
- Project: ${startup?.name || "Unknown"}
- Status: ${campaign.status}
- Budget Points: ${campaign.budgetPoints}
- Tasks: ${tasks.length}
- Created: ${campaign.createdAt.toLocaleDateString()}

Available Actions:
1. Change Status (Draft/Published/Closed)
2. Update Budget Points
3. Add/Remove Tasks
4. Update Description

Note: Full editing capabilities will be available in a future update.
For now, you can view details and delete campaigns.`;

    showInfo("Campaign Edit Options", editInfo);
  };

  const downloadCampaignData = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "Campaign ID,Title,Status,Startup,Submissions,Points\n" +
      allCampaigns
        .map((campaign) => {
          const submissions = allSubmissions.filter(
            (s) => s.taskId === campaign.id
          ).length;
          return `${campaign.id},${campaign.title},${campaign.status},${campaign.startupId},${submissions},${campaign.budgetPoints}`;
        })
        .join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "rocketo_campaigns.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadMailingListData = async () => {
    try {
      const csvContent = await mailingListService.exportSubscribers();
      const encodedUri = encodeURI("data:text/csv;charset=utf-8," + csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "rocketo_mailing_list.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Failed to export mailing list:", error);
      showError("Export Failed", "Failed to export mailing list");
    }
  };

  const downloadFeedbackData = async () => {
    try {
      const csvContent = await betaFeedbackService.exportFeedback();
      const encodedUri = encodeURI("data:text/csv;charset=utf-8," + csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "rocketo_beta_feedback.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Failed to export feedback:", error);
      showError("Export Failed", "Failed to export feedback");
    }
  };

  // Feedback action functions
  const handleViewFeedback = (feedback: any) => {
    setSelectedFeedback(feedback);
    setShowFeedbackModal(true);
  };

  const handleUpdateFeedbackStatus = async (
    feedbackId: string,
    newStatus: "new" | "reviewed" | "resolved" | "dismissed"
  ) => {
    try {
      await betaFeedbackService.updateFeedback(feedbackId, {
        status: newStatus,
      });
      // Reload feedback data
      const feedbackData = await betaFeedbackService.getAllFeedback();
      setAllBetaFeedback(feedbackData);
      showSuccess("Status Updated", "Feedback status updated successfully!");
    } catch (error) {
      console.error("Failed to update feedback status:", error);
      showError("Update Failed", "Failed to update feedback status");
    }
  };

  // Project action functions
  const handleViewProject = (startup: StartupProfile) => {
    // Navigate to project details page or open modal

    const projectDetails = `Project Details:

Name: ${startup.name}
Owner Email: ${startup.ownerEmail || "N/A"}
Industry: ${startup.industry || "N/A"}
Status: ${startup.status}
Owner User ID: ${startup.ownerUserId}
Created: ${startup.createdAt.toLocaleDateString()}
Updated: ${startup.updatedAt.toLocaleDateString()}

Website: ${startup.website || "N/A"}
Description: ${startup.description || "N/A"}

Campaigns: ${allCampaigns.filter((c) => c.startupId === startup.id).length}`;

    // Create a modal-like interface with copy functionality
    const modal = document.createElement("div");
    modal.className =
      "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50";
    modal.innerHTML = `
      <div class="bg-gray-800 border border-gray-700 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-xl font-bold text-white">Project Details</h3>
          <button class="text-gray-400 hover:text-white" onclick="this.closest('.fixed').remove()">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
        <div class="bg-gray-900 border border-gray-600 rounded p-4 mb-4">
          <pre class="text-gray-300 text-sm whitespace-pre-wrap font-mono">${projectDetails}</pre>
        </div>
        <div class="flex gap-3">
          <button 
            class="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium"
            onclick="navigator.clipboard.writeText(\`${projectDetails.replace(
              /`/g,
              "\\`"
            )}\`); showSuccess('Copied', 'Project details copied to clipboard!');"
          >
            📋 Copy All Details
          </button>
          <button 
            class="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded font-medium"
            onclick="navigator.clipboard.writeText('${
              startup.ownerEmail || ""
            }'); showSuccess('Copied', 'Email copied to clipboard!');"
            ${
              !startup.ownerEmail
                ? 'disabled class="bg-gray-600 cursor-not-allowed"'
                : ""
            }
          >
            📧 Copy Email
          </button>
          <button 
            class="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded font-medium"
            onclick="this.closest('.fixed').remove()"
          >
            Close
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    // Close modal when clicking outside
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  };

  const handleEditProject = (startup: StartupProfile) => {
    // Navigate to edit project page
    navigate(`/admin/projects/${startup.id}/edit`);
  };

  const handleApproveProject = async (startup: StartupProfile) => {
    try {
      // Update startup status to verified
      await profilesService.updateStartupStatus(
        startup.id,
        "verified",
        "Approved by admin"
      );
      // Reload data
      await loadAdminData();
      showSuccess(
        "Project Approved",
        `Project "${startup.name}" has been approved!`
      );
    } catch (error) {
      console.error("Failed to approve project:", error);
      showError("Approval Failed", "Failed to approve project");
    }
  };

  const handleRejectProject = async (startup: StartupProfile) => {
    const reason = prompt("Please provide a reason for rejection:");
    if (!reason) return;

    try {
      // Update startup status to rejected
      await profilesService.updateStartupStatus(startup.id, "rejected", reason);
      // Reload data
      await loadAdminData();
      showSuccess(
        "Project Rejected",
        `Project "${startup.name}" has been rejected.`
      );
    } catch (error) {
      console.error("Failed to reject project:", error);
      showError("Rejection Failed", "Failed to reject project");
    }
  };

  if (loading) {
    return (
      <>
        <SEOHead {...SEOConfigs.admin} />
        <div className="min-h-screen bg-gray-900 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-400">Loading admin dashboard...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEOHead {...SEOConfigs.admin} />
      <div className="min-h-screen bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white">
                  Admin Dashboard
                </h1>
                <p className="text-gray-400 mt-1">
                  Comprehensive platform management and analytics
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Button
                  onClick={loadAdminData}
                  variant="outline"
                  className="text-gray-300 border-gray-600 hover:bg-gray-700"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Data
                </Button>
                <Button
                  onClick={() => navigate("/admin/data")}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Advanced Analytics
                </Button>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="mb-8">
            <div className="border-b border-gray-700">
              <nav className="-mb-px flex space-x-8">
                {[
                  { id: "overview", label: "Overview", icon: BarChart3 },
                  { id: "projects", label: "Projects", icon: Building },
                  { id: "quests", label: "Quests", icon: Target },
                  { id: "feedback", label: "Feedback", icon: MessageSquare },
                  { id: "mailing", label: "Mailing List", icon: Mail },
                  { id: "referrals", label: "Referrals", icon: Share2 },
                  { id: "analytics", label: "Analytics", icon: PieChart },
                  { id: "settings", label: "Settings", icon: Settings },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id as any)}
                    className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === id
                        ? "border-blue-500 text-blue-400"
                        : "border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-300"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="space-y-8">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Users className="h-8 w-8 text-blue-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {adminStats.totalUsers.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-400">Total Users</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Building className="h-8 w-8 text-emerald-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {adminStats.totalStartups.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-400">
                          Registered Projects
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Target className="h-8 w-8 text-purple-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {adminStats.questsCreated.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-400">
                          Quests Created
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Mail className="h-8 w-8 text-cyan-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {adminStats.mailingListSubscribers.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-400">
                          Mailing List
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Additional Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Award className="h-8 w-8 text-yellow-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {adminStats.totalSubmissions.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-400">
                          Total Submissions
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <DollarSign className="h-8 w-8 text-green-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {adminStats.totalPointsDistributed.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-400">
                          Points Distributed
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="h-8 w-8 text-orange-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {adminStats.userEngagement}
                        </div>
                        <div className="text-sm text-gray-400">
                          Avg Engagement
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Activity className="h-8 w-8 text-pink-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {adminStats.conversionRate.toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-400">
                          Conversion Rate
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activity */}
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <h3 className="text-lg font-semibold text-white">
                    Recent Activity
                  </h3>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {adminStats.recentActivity.map((activity, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 p-3 bg-gray-700/50 rounded-lg"
                      >
                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                        <div className="flex-1">
                          <p className="text-white text-sm">
                            {activity.message}
                          </p>
                          <p className="text-gray-400 text-xs">
                            {new Date(activity.timestamp).toLocaleString()}
                          </p>
                        </div>
                        <Badge
                          variant={
                            activity.status === "verified"
                              ? "success"
                              : "warning"
                          }
                        >
                          {activity.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Projects Tab */}
          {activeTab === "projects" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">
                  Project Management
                </h2>
                <div className="flex items-center gap-4">
                  <Input
                    placeholder="Search projects..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                  <Button onClick={downloadCampaignData} variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export Projects
                  </Button>
                </div>
              </div>

              <Card className="bg-gray-800 border-gray-700">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-700/50">
                        <tr>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Project Name
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Owner Email
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Industry
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Status
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Campaigns
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {allStartups.map((startup) => (
                          <tr
                            key={startup.id}
                            className="border-b border-gray-700 hover:bg-gray-700/50"
                          >
                            <td className="py-3 px-4 text-white font-medium">
                              {startup.name}
                            </td>
                            <td className="py-3 px-4 text-gray-300">
                              {startup.ownerEmail ? (
                                <span
                                  className="text-blue-400 hover:text-blue-300 cursor-pointer underline"
                                  onClick={() => {
                                    navigator.clipboard.writeText(
                                      startup.ownerEmail!
                                    );
                                    showSuccess(
                                      "Email Copied",
                                      `Email copied to clipboard: ${startup.ownerEmail}`
                                    );
                                  }}
                                  title="Click to copy email"
                                >
                                  {startup.ownerEmail}
                                </span>
                              ) : (
                                <span className="text-gray-500">No email</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-gray-300">
                              {startup.industry}
                            </td>
                            <td className="py-3 px-4">
                              <Badge
                                variant={
                                  startup.status === "verified"
                                    ? "success"
                                    : "warning"
                                }
                              >
                                {startup.status}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 text-white">
                              {
                                allCampaigns.filter(
                                  (c) => c.startupId === startup.id
                                ).length
                              }
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleViewProject(startup)}
                                  className="text-blue-400 hover:text-blue-300 border-blue-500/50"
                                  title="View project details"
                                >
                                  <Eye className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleEditProject(startup)}
                                  className="text-gray-400 hover:text-gray-300 border-gray-500/50"
                                  title="Edit project"
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                {startup.status === "pending" && (
                                  <>
                                    <Button
                                      size="sm"
                                      onClick={() =>
                                        handleApproveProject(startup)
                                      }
                                      className="bg-green-600 hover:bg-green-700 text-white"
                                      title="Approve project"
                                    >
                                      <CheckCircle className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() =>
                                        handleRejectProject(startup)
                                      }
                                      className="text-red-400 border-red-400 hover:bg-red-400/10"
                                      title="Reject project"
                                    >
                                      <XCircle className="h-3 w-3" />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Quests Tab */}
          {activeTab === "quests" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">
                  Quest Management
                </h2>
                <div className="flex items-center gap-4">
                  <Input
                    placeholder="Search quests..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                  <Button
                    onClick={() => {
                      showSuccess("Test", "Test button is working!");
                    }}
                    variant="outline"
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    🧪 Test Button
                  </Button>
                  <Button onClick={downloadCampaignData} variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export Quests
                  </Button>
                </div>
              </div>

              <Card className="bg-gray-800 border-gray-700">
                <CardContent className="p-0">
                  {loading ? (
                    <div className="p-8 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <RefreshCw className="h-8 w-8 text-gray-400 animate-spin" />
                        <span className="text-gray-400">
                          Loading quest data...
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-700/50">
                          <tr>
                            <th className="text-left py-3 px-4 text-gray-300">
                              Quest Title
                            </th>
                            <th className="text-left py-3 px-4 text-gray-300">
                              Project
                            </th>
                            <th className="text-left py-3 px-4 text-gray-300">
                              Owner Email
                            </th>
                            <th className="text-left py-3 px-4 text-gray-300">
                              Status
                            </th>
                            <th className="text-left py-3 px-4 text-gray-300">
                              Submissions
                            </th>
                            <th className="text-left py-3 px-4 text-gray-300">
                              Points
                            </th>
                            <th className="text-left py-3 px-4 text-gray-300">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {allCampaigns.length === 0 ? (
                            <tr>
                              <td
                                colSpan={7}
                                className="py-8 px-4 text-center text-gray-400"
                              >
                                <div className="flex flex-col items-center gap-2">
                                  <Award className="h-8 w-8 text-gray-500" />
                                  <span>No quests found</span>
                                  <span className="text-sm">
                                    Create your first quest to get started
                                  </span>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            allCampaigns.map((campaign) => {
                              const startup = allStartups.find(
                                (s) => s.id === campaign.startupId
                              );
                              const tasks = campaignTasks[campaign.id] || [];
                              const taskIds = tasks.map((task) => task.id);
                              const submissions = allSubmissions.filter((s) =>
                                taskIds.includes(s.taskId)
                              ).length;

                              return (
                                <tr
                                  key={campaign.id}
                                  className="border-b border-gray-700 hover:bg-gray-700/50"
                                >
                                  <td className="py-3 px-4 text-white font-medium">
                                    {campaign.title}
                                  </td>
                                  <td className="py-3 px-4 text-gray-300">
                                    {startup?.name || "Unknown"}
                                  </td>
                                  <td className="py-3 px-4 text-gray-300">
                                    {startup?.ownerEmail ? (
                                      <span
                                        className="text-blue-400 hover:text-blue-300 cursor-pointer underline"
                                        onClick={() => {
                                          navigator.clipboard.writeText(
                                            startup.ownerEmail!
                                          );
                                          showSuccess(
                                            "Email Copied",
                                            `Email copied to clipboard: ${startup.ownerEmail}`
                                          );
                                        }}
                                        title="Click to copy email"
                                      >
                                        {startup.ownerEmail}
                                      </span>
                                    ) : (
                                      <span className="text-gray-500">
                                        No email
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3 px-4">
                                    <Badge
                                      variant={
                                        campaign.status === "published"
                                          ? "success"
                                          : "warning"
                                      }
                                    >
                                      {campaign.status}
                                    </Badge>
                                  </td>
                                  <td className="py-3 px-4 text-white">
                                    {tasksLoading ? (
                                      <span className="text-gray-400">
                                        Loading...
                                      </span>
                                    ) : (
                                      <span className="font-medium">
                                        {submissions}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3 px-4 text-white">
                                    {campaign.budgetPoints}
                                  </td>
                                  <td className="py-3 px-4">
                                    <div className="flex items-center gap-2">
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          handleViewCampaign(campaign);
                                        }}
                                        title="View quest details"
                                        className="text-blue-400 border-blue-400 hover:bg-blue-400/10"
                                      >
                                        <Eye className="h-3 w-3" />
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          handleEditCampaign(campaign);
                                        }}
                                        title="Edit quest"
                                        className="text-yellow-400 border-yellow-400 hover:bg-yellow-400/10"
                                      >
                                        <Edit className="h-3 w-3" />
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-red-400 border-red-400 hover:bg-red-400/10"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          handleDeleteCampaign(campaign.id);
                                        }}
                                        title="Delete quest"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Feedback Tab */}
          {activeTab === "feedback" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Beta Feedback</h2>
                <div className="flex items-center gap-4">
                  <Input
                    placeholder="Search feedback..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                  <Button onClick={downloadFeedbackData} variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export Feedback
                  </Button>
                </div>
              </div>

              {/* Feedback Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <MessageSquare className="h-8 w-8 text-blue-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {betaFeedbackStats?.total || 0}
                        </div>
                        <div className="text-sm text-gray-400">
                          Total Feedback
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Star className="h-8 w-8 text-yellow-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {betaFeedbackStats?.averageRating || 0}
                        </div>
                        <div className="text-sm text-gray-400">Avg Rating</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Bug className="h-8 w-8 text-red-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {betaFeedbackStats?.byType?.bug || 0}
                        </div>
                        <div className="text-sm text-gray-400">Bug Reports</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Lightbulb className="h-8 w-8 text-green-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {betaFeedbackStats?.byType?.feature || 0}
                        </div>
                        <div className="text-sm text-gray-400">
                          Feature Requests
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-gray-800 border-gray-700">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-700/50">
                        <tr>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Type
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Title
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Rating
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Status
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Priority
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Created
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {allBetaFeedback.slice(0, 20).map((feedback) => (
                          <tr
                            key={feedback.id}
                            className="border-b border-gray-700 hover:bg-gray-700/50"
                          >
                            <td className="py-3 px-4">
                              <Badge
                                variant={
                                  feedback.type === "bug"
                                    ? "error"
                                    : feedback.type === "feature"
                                    ? "success"
                                    : feedback.type === "rating"
                                    ? "info"
                                    : "default"
                                }
                              >
                                {feedback.type}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 text-white font-medium">
                              {feedback.title}
                            </td>
                            <td className="py-3 px-4 text-white">
                              {feedback.rating ? (
                                <div className="flex items-center gap-1">
                                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                                  {feedback.rating}
                                </div>
                              ) : (
                                "-"
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <Badge
                                variant={
                                  feedback.status === "new"
                                    ? "warning"
                                    : feedback.status === "reviewed"
                                    ? "info"
                                    : feedback.status === "resolved"
                                    ? "success"
                                    : "default"
                                }
                              >
                                {feedback.status}
                              </Badge>
                            </td>
                            <td className="py-3 px-4">
                              <Badge
                                variant={
                                  feedback.priority === "urgent"
                                    ? "error"
                                    : feedback.priority === "high"
                                    ? "warning"
                                    : feedback.priority === "medium"
                                    ? "info"
                                    : "default"
                                }
                              >
                                {feedback.priority}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 text-gray-300 text-sm">
                              {new Date(
                                feedback.createdAt
                              ).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleViewFeedback(feedback)}
                                  className="text-blue-400 hover:text-blue-300 border-blue-500/50"
                                >
                                  <Eye className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    handleUpdateFeedbackStatus(
                                      feedback.id,
                                      "reviewed"
                                    )
                                  }
                                  className="text-green-400 hover:text-green-300 border-green-500/50"
                                >
                                  <CheckCircle className="h-3 w-3" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Mailing List Tab */}
          {activeTab === "mailing" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Mailing List</h2>
                <div className="flex items-center gap-4">
                  <Input
                    placeholder="Search emails..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                  <Button onClick={downloadMailingListData} variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export Emails
                  </Button>
                </div>
              </div>

              {/* Mailing List Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Mail className="h-8 w-8 text-blue-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {mailingListStats?.totalSubscribers || 0}
                        </div>
                        <div className="text-sm text-gray-400">
                          Total Subscribers
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="h-8 w-8 text-green-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {mailingListStats?.recentSubscribers || 0}
                        </div>
                        <div className="text-sm text-gray-400">
                          Recent (7 days)
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Target className="h-8 w-8 text-purple-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {mailingListStats?.campaignSubscribers || 0}
                        </div>
                        <div className="text-sm text-gray-400">
                          From Campaigns
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Globe className="h-8 w-8 text-cyan-400" />
                      <div>
                        <div className="text-2xl font-bold text-white">
                          {mailingListStats?.subscribersBySource?.website || 0}
                        </div>
                        <div className="text-sm text-gray-400">
                          Website Signups
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-gray-800 border-gray-700">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-700/50">
                        <tr>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Email
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Source
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Campaign
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            User ID
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Subscribed
                          </th>
                          <th className="text-left py-3 px-4 text-gray-300">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {allMailingList.slice(0, 20).map((entry) => (
                          <tr
                            key={entry.id}
                            className="border-b border-gray-700 hover:bg-gray-700/50"
                          >
                            <td className="py-3 px-4 text-white font-medium">
                              {entry.email}
                            </td>
                            <td className="py-3 px-4">
                              <Badge variant="default">{entry.source}</Badge>
                            </td>
                            <td className="py-3 px-4 text-gray-300">
                              {entry.campaignId
                                ? entry.campaignId.slice(0, 8) + "..."
                                : "-"}
                            </td>
                            <td className="py-3 px-4 text-gray-300 font-mono text-sm">
                              {entry.userId
                                ? entry.userId.slice(0, 8) + "..."
                                : "-"}
                            </td>
                            <td className="py-3 px-4 text-gray-300 text-sm">
                              {new Date(
                                entry.subscribedAt
                              ).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-4">
                              <Badge
                                variant={entry.isActive ? "success" : "default"}
                              >
                                {entry.isActive ? "Active" : "Inactive"}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Referrals Tab */}
          {activeTab === "referrals" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">
                  Referral System
                </h2>
                <Button
                  onClick={() => window.location.reload()}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Stats
                </Button>
              </div>

              {/* Referral Overview */}
              {referralStats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card className="bg-gray-800 border-gray-700">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-400">
                            Total Codes
                          </p>
                          <p className="text-2xl font-bold text-white">
                            {referralStats.overview.total_referral_codes}
                          </p>
                        </div>
                        <Share2 className="h-8 w-8 text-purple-400" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gray-800 border-gray-700">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-400">
                            Total Clicks
                          </p>
                          <p className="text-2xl font-bold text-white">
                            {referralStats.overview.total_clicks}
                          </p>
                        </div>
                        <MousePointer className="h-8 w-8 text-blue-400" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gray-800 border-gray-700">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-400">
                            Successful Referrals
                          </p>
                          <p className="text-2xl font-bold text-white">
                            {referralStats.overview.total_successful_referrals}
                          </p>
                        </div>
                        <UserPlus className="h-8 w-8 text-green-400" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gray-800 border-gray-700">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-400">
                            Points Distributed
                          </p>
                          <p className="text-2xl font-bold text-white">
                            {referralStats.overview.total_points_distributed}
                          </p>
                        </div>
                        <Award className="h-8 w-8 text-yellow-400" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Performance Metrics */}
              {referralStats && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-gray-800 border-gray-700">
                    <CardHeader>
                      <h3 className="text-lg font-semibold text-white">
                        Performance Metrics
                      </h3>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-300">Conversion Rate</span>
                          <span className="text-green-400 font-medium">
                            {referralStats.overview.conversion_rate}%
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-300">
                            Avg Clicks per Code
                          </span>
                          <span className="text-blue-400 font-medium">
                            {referralStats.overview.avg_clicks_per_code}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-300">Active Codes</span>
                          <span className="text-purple-400 font-medium">
                            {referralStats.overview.active_codes}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* System Health */}
                  {referralHealth && (
                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader>
                        <h3 className="text-lg font-semibold text-white">
                          System Health
                        </h3>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-300">Health Score</span>
                            <span
                              className={`font-medium ${
                                referralHealth.health_score >= 90
                                  ? "text-green-400"
                                  : referralHealth.health_score >= 75
                                  ? "text-yellow-400"
                                  : "text-red-400"
                              }`}
                            >
                              {referralHealth.health_score}%
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-300">
                              Users without Codes
                            </span>
                            <span className="text-yellow-400 font-medium">
                              {referralHealth.users_without_codes}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-300">
                              Failed Referrals
                            </span>
                            <span className="text-red-400 font-medium">
                              {referralHealth.failed_referrals}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {/* Top Referrers */}
              {referralStats &&
                referralStats.top_referrers &&
                referralStats.top_referrers.length > 0 && (
                  <Card className="bg-gray-800 border-gray-700">
                    <CardHeader>
                      <h3 className="text-lg font-semibold text-white">
                        Top Referrers
                      </h3>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {referralStats.top_referrers
                          .slice(0, 10)
                          .map((referrer, index) => (
                            <div
                              key={referrer.user_id}
                              className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-gradient-to-r from-secondary-600 to-primary-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                  {index + 1}
                                </div>
                                <div>
                                  <p className="text-white font-medium">
                                    {referrer.username || "Unknown User"}
                                  </p>
                                  <p className="text-gray-400 text-sm">
                                    Code: {referrer.referral_code}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-green-400 font-medium">
                                  {referrer.successful_referrals} referrals
                                </p>
                                <p className="text-yellow-400 text-sm">
                                  {referrer.total_points_earned} pts
                                </p>
                              </div>
                            </div>
                          ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

              {/* Recent Referrals */}
              {referralStats &&
                referralStats.recent_referrals &&
                referralStats.recent_referrals.length > 0 && (
                  <Card className="bg-gray-800 border-gray-700">
                    <CardHeader>
                      <h3 className="text-lg font-semibold text-white">
                        Recent Referrals
                      </h3>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {referralStats.recent_referrals
                          .slice(0, 10)
                          .map((referral, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg"
                            >
                              <div>
                                <p className="text-white font-medium">
                                  {referral.referrer_username} →{" "}
                                  {referral.referred_username}
                                </p>
                                <p className="text-gray-400 text-sm">
                                  Code: {referral.referral_code} •{" "}
                                  {referral.points_awarded} points awarded
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-gray-400 text-sm">
                                  {new Date(
                                    referral.completed_at
                                  ).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

              {!referralStats && (
                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-8 text-center">
                    <p className="text-gray-400">
                      Loading referral statistics...
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === "analytics" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white">
                Platform Analytics
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <h3 className="text-lg font-semibold text-white">
                      Top Industries
                    </h3>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {adminStats.topIndustries.map((industry) => (
                        <div
                          key={industry}
                          className="flex items-center justify-between"
                        >
                          <span className="text-gray-300">{industry}</span>
                          <span className="text-white font-medium">
                            {
                              allStartups.filter((s) => s.industry === industry)
                                .length
                            }
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <h3 className="text-lg font-semibold text-white">
                      Platform Health
                    </h3>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Active Campaigns</span>
                        <span className="text-green-400 font-medium">
                          {adminStats.activeCampaigns}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Pending Reviews</span>
                        <span className="text-yellow-400 font-medium">
                          {adminStats.pendingReviews}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Verified Startups</span>
                        <span className="text-blue-400 font-medium">
                          {adminStats.verifiedStartups}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Email Collection</span>
                        <span className="text-cyan-400 font-medium">
                          {adminStats.emailCollected}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white">
                Platform Settings
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <h3 className="text-lg font-semibold text-white">
                      System Status
                    </h3>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Database</span>
                        <Badge variant="success">Online</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Authentication</span>
                        <Badge variant="success">Active</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Email Service</span>
                        <Badge variant="success">Connected</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Analytics</span>
                        <Badge variant="success">Tracking</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <h3 className="text-lg font-semibold text-white">
                      Quick Actions
                    </h3>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <Button
                        className="w-full justify-start"
                        variant="outline"
                      >
                        <Database className="h-4 w-4 mr-2" />
                        Backup Database
                      </Button>
                      <Button
                        className="w-full justify-start"
                        variant="outline"
                      >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Clear Cache
                      </Button>
                      <Button
                        className="w-full justify-start"
                        variant="outline"
                      >
                        <Shield className="h-4 w-4 mr-2" />
                        Security Scan
                      </Button>
                      <Button
                        className="w-full justify-start"
                        variant="outline"
                      >
                        <Globe className="h-4 w-4 mr-2" />
                        Update Sitemap
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Feedback Details Modal */}
      {showFeedbackModal && selectedFeedback && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">
                  Feedback Details
                </h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFeedbackModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-4">
                {/* Feedback Type & Status */}
                <div className="flex items-center gap-4">
                  <Badge
                    variant={
                      selectedFeedback.type === "bug"
                        ? "error"
                        : selectedFeedback.type === "feature"
                        ? "success"
                        : selectedFeedback.type === "rating"
                        ? "info"
                        : "default"
                    }
                  >
                    {selectedFeedback.type}
                  </Badge>
                  <Badge
                    variant={
                      selectedFeedback.status === "new"
                        ? "warning"
                        : selectedFeedback.status === "reviewed"
                        ? "info"
                        : selectedFeedback.status === "resolved"
                        ? "success"
                        : "default"
                    }
                  >
                    {selectedFeedback.status}
                  </Badge>
                  <Badge
                    variant={
                      selectedFeedback.priority === "urgent"
                        ? "error"
                        : selectedFeedback.priority === "high"
                        ? "warning"
                        : selectedFeedback.priority === "medium"
                        ? "info"
                        : "default"
                    }
                  >
                    {selectedFeedback.priority}
                  </Badge>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Title
                  </label>
                  <div className="text-white font-medium">
                    {selectedFeedback.title}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Description
                  </label>
                  <div className="text-gray-300 bg-gray-700 p-3 rounded-lg whitespace-pre-wrap">
                    {selectedFeedback.description}
                  </div>
                </div>

                {/* Rating */}
                {selectedFeedback.rating && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Rating
                    </label>
                    <div className="flex items-center gap-2">
                      <Star className="h-5 w-5 text-yellow-400 fill-current" />
                      <span className="text-white font-medium">
                        {selectedFeedback.rating}/5
                      </span>
                    </div>
                  </div>
                )}

                {/* User Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedFeedback.email && (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Email
                      </label>
                      <div className="text-gray-300">
                        {selectedFeedback.email}
                      </div>
                    </div>
                  )}
                  {selectedFeedback.userId && (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        User ID
                      </label>
                      <div className="text-gray-300 font-mono text-sm">
                        {selectedFeedback.userId}
                      </div>
                    </div>
                  )}
                </div>

                {/* Timestamps */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Created
                    </label>
                    <div className="text-gray-300">
                      {new Date(selectedFeedback.createdAt).toLocaleString()}
                    </div>
                  </div>
                  {selectedFeedback.updatedAt && (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Last Updated
                      </label>
                      <div className="text-gray-300">
                        {new Date(selectedFeedback.updatedAt).toLocaleString()}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 pt-4 border-t border-gray-700">
                  <Button
                    onClick={() =>
                      handleUpdateFeedbackStatus(
                        selectedFeedback.id,
                        "reviewed"
                      )
                    }
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Mark as Reviewed
                  </Button>
                  <Button
                    onClick={() =>
                      handleUpdateFeedbackStatus(
                        selectedFeedback.id,
                        "resolved"
                      )
                    }
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    Mark as Resolved
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowFeedbackModal(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
