import {
  campaignsService,
  metricsService,
  submissionsService,
} from "@rocketo/data";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  useNotificationContext,
} from "@rocketo/ui";
import {
  Activity,
  Award,
  BarChart3,
  Building,
  DollarSign,
  Download,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

interface AdminStats {
  totalUsers: number;
  totalStartups: number;
  totalCampaigns: number;
  totalSubmissions: number;
  totalPointsAwarded: number;
  totalRevenue: number;
  recentActivity: any[];
  topPerformingCampaigns: any[];
  userGrowth: any[];
}

export function AdminDataDashboard() {
  const { showInfo } = useNotificationContext();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState<
    "7d" | "30d" | "90d"
  >("30d");

  useEffect(() => {
    loadAdminStats();
  }, [selectedTimeRange]);

  const loadAdminStats = async () => {
    try {
      setLoading(true);

      // Load real data from existing services
      const [siteStats, allCampaigns, allSubmissions] = await Promise.all([
        metricsService.getSiteStats(),
        campaignsService.listCampaigns(),
        submissionsService.listSubmissions(),
      ]);

      // Calculate real stats from the data
      const totalUsers = siteStats.totalMembers;
      const totalStartups = siteStats.verifiedStartups;
      const totalCampaigns = allCampaigns.length;
      const totalSubmissions = allSubmissions.length;
      const totalPointsAwarded = allSubmissions
        .filter((s) => s.status === "approved")
        .reduce((sum, s) => sum + (s.rewardPoints || 0), 0);

      // Get top performing campaigns
      const campaignPerformance = allCampaigns
        .map((campaign) => {
          const campaignSubmissions = allSubmissions.filter(
            (s) => s.campaignId === campaign.id
          );
          const approvedSubmissions = campaignSubmissions.filter(
            (s) => s.status === "approved"
          );
          return {
            campaignId: campaign.id,
            title: campaign.title,
            completions: approvedSubmissions.length,
            completionRate:
              campaignSubmissions.length > 0
                ? (approvedSubmissions.length / campaignSubmissions.length) *
                  100
                : 0,
          };
        })
        .sort((a, b) => b.completions - a.completions)
        .slice(0, 5);

      // Get recent activity
      const recentActivity = [
        ...allCampaigns.slice(-3).map((campaign) => ({
          type: "campaign_created",
          campaign: campaign.title,
          timestamp: new Date(campaign.createdAt || Date.now()),
        })),
        ...allSubmissions
          .filter((s) => s.status === "approved")
          .slice(-3)
          .map((submission) => ({
            type: "submission_approved",
            user: submission.userId,
            points: submission.rewardPoints,
            timestamp: new Date(submission.updatedAt || Date.now()),
          })),
      ]
        .sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        )
        .slice(0, 10);

      const realStats: AdminStats = {
        totalUsers,
        totalStartups,
        totalCampaigns,
        totalSubmissions,
        totalPointsAwarded,
        totalRevenue: 0, // TODO: Calculate from subscriptions
        recentActivity,
        topPerformingCampaigns: campaignPerformance,
        userGrowth: [
          { date: "2024-01-01", users: Math.max(100, totalUsers - 50) },
          { date: "2024-01-02", users: Math.max(120, totalUsers - 30) },
          { date: "2024-01-03", users: totalUsers },
        ],
      };

      setStats(realStats);
    } catch (error) {
      console.error("Failed to load admin stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const exportData = async (dataType: string) => {
    try {
      // TODO: Implement data export functionality
      showInfo(
        "Export Feature",
        `Exporting ${dataType} data... (Feature coming soon)`
      );
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-white mb-2">
            Failed to load data
          </h2>
          <p className="text-gray-300">Please try again later</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-900 min-h-screen">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">📊 Data Dashboard</h1>
            <p className="text-gray-300 mt-1">
              Comprehensive platform analytics and user data
            </p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={selectedTimeRange}
              onChange={(e) => setSelectedTimeRange(e.target.value as any)}
              className="bg-gray-800 border border-gray-600 text-white px-3 py-2 rounded-lg"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
            <Button
              onClick={() => exportData("all")}
              variant="outline"
              className="border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-blue-600" />
              <div>
                <div className="text-2xl font-bold text-white">
                  {stats.totalUsers.toLocaleString()}
                </div>
                <div className="text-sm text-gray-400">Total Users</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Building className="h-8 w-8 text-emerald-600" />
              <div>
                <div className="text-2xl font-bold text-white">
                  {stats.totalStartups.toLocaleString()}
                </div>
                <div className="text-sm text-gray-400">Verified Startups</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Award className="h-8 w-8 text-accent-600" />
              <div>
                <div className="text-2xl font-bold text-white">
                  {stats.totalSubmissions.toLocaleString()}
                </div>
                <div className="text-sm text-gray-400">Completed Tasks</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <DollarSign className="h-8 w-8 text-yellow-600" />
              <div>
                <div className="text-2xl font-bold text-white">
                  {stats.totalPointsAwarded.toLocaleString()}
                </div>
                <div className="text-sm text-gray-400">Points Awarded</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">
                Recent Activity
              </h2>
              <Button
                onClick={() => exportData("activity")}
                variant="outline"
                size="sm"
                className="text-gray-400 border-gray-600 hover:text-white"
              >
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 bg-gray-700/50 rounded-lg"
                >
                  <Activity className="h-5 w-5 text-blue-400" />
                  <div className="flex-1">
                    <div className="text-sm text-white">
                      {activity.type === "user_signup" &&
                        `New user signed up: ${activity.user}`}
                      {activity.type === "campaign_created" &&
                        `Campaign created: ${activity.campaign}`}
                      {activity.type === "submission_approved" &&
                        `Task completed: ${activity.user} earned ${activity.points} points`}
                    </div>
                    <div className="text-xs text-gray-400">
                      {activity.timestamp.toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Performing Campaigns */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">
                Top Campaigns
              </h2>
              <Button
                onClick={() => exportData("campaigns")}
                variant="outline"
                size="sm"
                className="text-gray-400 border-gray-600 hover:text-white"
              >
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.topPerformingCampaigns.length > 0 ? (
                stats.topPerformingCampaigns.map((campaign, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg"
                  >
                    <div>
                      <div className="text-sm font-medium text-white">
                        {campaign.title}
                      </div>
                      <div className="text-xs text-gray-400">
                        {campaign.completions} completions •{" "}
                        {campaign.completionRate}% rate
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-emerald-400">
                        #{index + 1}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-400">No campaign data available</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data Export Section */}
      <Card className="mt-8 bg-gray-800 border-gray-700">
        <CardHeader>
          <h2 className="text-xl font-semibold text-white">Data Export</h2>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <Button
              onClick={() => exportData("users")}
              variant="outline"
              className="border-blue-500/50 text-blue-400 hover:bg-blue-500/10"
            >
              <Users className="h-4 w-4 mr-2" />
              Export Users
            </Button>
            <Button
              onClick={() => exportData("campaigns")}
              variant="outline"
              className="border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10"
            >
              <Building className="h-4 w-4 mr-2" />
              Export Campaigns
            </Button>
            <Button
              onClick={() => exportData("analytics")}
              variant="outline"
              className="border-purple-500/50 text-purple-400 hover:bg-purple-500/10"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Export Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
