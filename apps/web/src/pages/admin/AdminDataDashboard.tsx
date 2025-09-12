import {
  metricsService,
  campaignsService,
  profilesService,
  walletsService,
  submissionsService,
} from "@rocketo/data";
import type {
  Campaign,
  UserProfile,
  StartupProfile,
  Transaction,
  Submission,
} from "@rocketo/domain";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
} from "@rocketo/ui";
import {
  BarChart3,
  Download,
  RefreshCw,
  TrendingUp,
  Users,
  DollarSign,
  Target,
  Award,
  Database,
  Eye,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";

interface AdminStats {
  siteStats: any;
  questStats: any;
  pointsStats: any;
  campaignStats: any;
}

export function AdminDataDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Data tables
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [startups, setStartups] = useState<StartupProfile[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  const loadAllData = async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      console.log("🔍 Loading admin dashboard data...");

      // Load all stats in parallel
      const [
        siteStats,
        questStats,
        pointsStats,
        campaignStats,
        campaignsData,
        usersData,
        startupsData,
        submissionsData,
      ] = await Promise.all([
        metricsService.getSiteStats(),
        metricsService.getQuestCompletionStats(),
        metricsService.getPointsTransferStats(),
        metricsService.getCampaignPerformanceStats(),
        campaignsService.listCampaigns(),
        profilesService.listUserProfiles(),
        profilesService.listStartupProfiles(),
        submissionsService.listSubmissions(),
      ]);

      setStats({
        siteStats,
        questStats,
        pointsStats,
        campaignStats,
      });

      setCampaigns(campaignsData);
      setUsers(usersData);
      setStartups(startupsData);
      setSubmissions(submissionsData);

      // Load recent transactions (last 50)
      try {
        const recentTransactions = await walletsService.getTransactions("admin", 50);
        setTransactions(recentTransactions);
      } catch (error) {
        console.warn("Could not load transactions:", error);
      }

      setLastUpdated(new Date());
      console.log("✅ Admin dashboard data loaded successfully");
    } catch (error) {
      console.error("❌ Failed to load admin dashboard data:", error);
      setError(error instanceof Error ? error.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [user]);

  const exportData = (data: any[], filename: string) => {
    const csv = [
      Object.keys(data[0] || {}).join(","),
      ...data.map(row => Object.values(row).join(","))
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 text-blue-400 animate-spin mx-auto mb-4" />
          <p className="text-white">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Database className="h-8 w-8 text-red-400 mx-auto mb-4" />
          <p className="text-red-400 mb-4">Error: {error}</p>
          <Button onClick={loadAllData}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Admin Data Dashboard</h1>
            <p className="text-gray-400">
              Complete platform analytics and data management
              {lastUpdated && (
                <span className="ml-2 text-sm">
                  • Last updated: {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={loadAllData}
              variant="outline"
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh Data
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total Members</p>
                    <p className="text-2xl font-bold text-white">
                      {stats.siteStats.totalMembers.toLocaleString()}
                    </p>
                  </div>
                  <Users className="h-8 w-8 text-blue-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Active Campaigns</p>
                    <p className="text-2xl font-bold text-white">
                      {stats.siteStats.activeCampaigns}
                    </p>
                  </div>
                  <Target className="h-8 w-8 text-green-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Points Rewarded</p>
                    <p className="text-2xl font-bold text-white">
                      {stats.siteStats.totalRewardsPaid.toLocaleString()}
                    </p>
                  </div>
                  <Award className="h-8 w-8 text-yellow-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Quest Completion Rate</p>
                    <p className="text-2xl font-bold text-white">
                      {stats.questStats.completionRate.toFixed(1)}%
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-purple-400" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Detailed Stats */}
        {stats && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Quest Stats */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Quest Performance
                </h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Quests</span>
                    <span className="text-white font-semibold">{stats.questStats.totalQuests}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Completed</span>
                    <span className="text-green-400 font-semibold">{stats.questStats.completedQuests}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Pending</span>
                    <span className="text-yellow-400 font-semibold">{stats.questStats.pendingQuests}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Participants</span>
                    <span className="text-white font-semibold">{stats.questStats.totalParticipants}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Points Stats */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Points Economy
                </h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Awarded</span>
                    <span className="text-green-400 font-semibold">
                      {stats.pointsStats.totalPointsAwarded.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Spent</span>
                    <span className="text-red-400 font-semibold">
                      {stats.pointsStats.totalPointsSpent.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Transactions</span>
                    <span className="text-white font-semibold">{stats.pointsStats.totalTransactions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Avg per Transaction</span>
                    <span className="text-white font-semibold">
                      {stats.pointsStats.avgPointsPerTransaction.toFixed(1)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Data Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Campaigns Table */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Recent Campaigns ({campaigns.length})
                </h3>
                <Button
                  onClick={() => exportData(campaigns, "campaigns")}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1"
                >
                  <Download className="h-3 w-3" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {campaigns.slice(0, 10).map((campaign) => (
                  <div key={campaign.id} className="p-3 bg-gray-700 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-white font-medium">{campaign.title}</p>
                        <p className="text-gray-400 text-sm">{campaign.status}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-yellow-400 font-semibold">{campaign.budgetPoints} pts</p>
                        <p className="text-gray-400 text-xs">
                          {new Date(campaign.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Users Table */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Recent Users ({users.length})
                </h3>
                <Button
                  onClick={() => exportData(users, "users")}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1"
                >
                  <Download className="h-3 w-3" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {users.slice(0, 10).map((user) => (
                  <div key={user.id} className="p-3 bg-gray-700 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-white font-medium">{user.username || "Anonymous"}</p>
                        <p className="text-gray-400 text-sm">{user.role}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-blue-400 text-sm">
                          {user.ogBadge ? "OG Badge" : "Regular"}
                        </p>
                        <p className="text-gray-400 text-xs">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Transactions */}
        <Card className="bg-gray-800 border-gray-700 mt-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Recent Transactions ({transactions.length})
              </h3>
              <Button
                onClick={() => exportData(transactions, "transactions")}
                variant="outline"
                size="sm"
                className="flex items-center gap-1"
              >
                <Download className="h-3 w-3" />
                Export
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {transactions.slice(0, 15).map((transaction) => (
                <div key={transaction.id} className="p-3 bg-gray-700 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-white font-medium">{transaction.description}</p>
                      <p className="text-gray-400 text-sm">
                        User: {transaction.userId.substring(0, 8)}...
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold ${
                        transaction.type === 'credit' ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {transaction.type === 'credit' ? '+' : '-'}{transaction.points}
                      </p>
                      <p className="text-gray-400 text-xs">
                        {transaction.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
