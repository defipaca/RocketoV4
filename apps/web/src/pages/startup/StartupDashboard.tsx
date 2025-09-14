import { campaignsService, profilesService, subscriptionsService } from "@rocketo/data";
import type { Campaign, StartupProfile } from "@rocketo/domain";
import { Badge, Button, Card, CardContent, CardHeader } from "@rocketo/ui";
import { Building, DollarSign, Plus, TrendingUp, Users, Edit, Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function StartupDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [startup, setStartup] = useState<StartupProfile | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasActiveSubscription, setHasActiveSubscription] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  useEffect(() => {
    // Check for subscription success
    if (searchParams.get('success') === 'subscription') {
      setShowSuccessMessage(true);
      // Remove the success parameter from URL
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('success');
      window.history.replaceState({}, '', newUrl.toString());
    }
  }, [searchParams]);

  const loadDashboardData = async () => {
    if (!user) return;
  
    try {
      console.log("Loading startup profile for user:", user.id);
      const startupProfile = await profilesService.getStartupByOwner(user.id);
      console.log("Startup profile loaded:", startupProfile);
      setStartup(startupProfile);
  
      if (startupProfile) {
        // Load campaigns for this startup
        const campaignList = await campaignsService.listByStartup(startupProfile.id);
        setCampaigns(campaignList);
  
        // Load subscription status
        try {
          const sub = await subscriptionsService.getStartupSubscription(startupProfile.id);
          const active = !!(
            sub && sub.status === "active" && (!sub.currentPeriodEnd || sub.currentPeriodEnd > new Date())
          );
          setHasActiveSubscription(active);
        } catch (e) {
          console.warn("Failed to load subscription status", e);
        }
      }
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
      // Don't throw error, just set startup to null so create profile shows
      setStartup(null);
    } finally {
      setLoading(false);
    }
  };

  const handlePublishCampaign = async (campaignId: string) => {
    try {
      await campaignsService.publishCampaign(campaignId);
      // Reload dashboard to show updated status
      await loadDashboardData();
      console.log("Campaign published successfully!");
    } catch (error) {
      console.error("Failed to publish campaign:", error);
      alert("Failed to publish campaign: " + (error as Error).message);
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
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-gray-900 min-h-screen">
        <div className="text-center">
          <Building className="h-16 w-16 text-gray-400 mx-auto mb-6" />
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl font-bold text-white mb-4">
              🎯 Get Your First 10 Users This Week
            </h1>
            <p className="text-xl text-gray-300 mb-6">
              Set up takes 2 minutes. Your project campaign goes live instantly.
            </p>
            <div className="bg-gradient-to-r from-purple-900/40 to-blue-900/40 rounded-lg p-4 mb-8 border border-purple-500/30">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-purple-400 font-bold mb-1">🚀 Beta Access</div>
                  <div className="text-gray-300 text-sm">Free quest creation + 500 points to get started</div>
                </div>
                <div className="text-right">
                  <Button 
                    onClick={() => navigate("/startup/subscribe?plan=og_lifetime")}
                    variant="outline" 
                    size="sm"
                    className="border-purple-500 text-purple-300 hover:bg-purple-500/20"
                  >
                    Upgrade to OG Lifetime
                  </Button>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <Button size="lg" onClick={() => navigate("/startup/profile")} className="px-8 py-4 text-lg">
              🚀 Start Getting Users Now
            </Button>
            <div className="flex items-center justify-center gap-8 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                <span>2 min setup</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                <span>Instant approval</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                <span>Users in 24h</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-900 min-h-screen">
      {/* Success Message */}
      {showSuccessMessage && (
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-gradient-to-r from-emerald-900/30 to-teal-900/30 border border-emerald-500/30 rounded-xl p-6">
            <div className="text-center">
              <div className="text-4xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold text-white mb-3">Payment Successful!</h2>
              <p className="text-gray-300 mb-4">
                Thank you for supporting Rocketo! Your subscription has been processed.
              </p>
              <div className="bg-gray-800/50 rounded-lg p-4 text-sm text-gray-300 mb-4">
                <p className="mb-2"><strong>What happens next:</strong></p>
                <ul className="text-left space-y-1 max-w-md mx-auto">
                  <li>✅ Your payment has been processed</li>
                  <li>✅ You've secured beta pricing (locked-in for life)</li>
                  <li>✅ You'll get priority access to new features</li>
                  <li>⏳ Premium features will activate after beta testing</li>
                </ul>
              </div>
              <Button
                onClick={() => setShowSuccessMessage(false)}
                className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-lg font-semibold"
              >
                Got it!
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Project Dashboard</h1>
          <p className="text-gray-300 mt-1">
            Manage your campaigns and track growth
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            onClick={() => navigate("/startup/wallet")}
            className="border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10"
          >
            <DollarSign className="h-4 w-4 mr-2" />
            Wallet
          </Button>
          <Button onClick={() => navigate("/startup/campaigns/new")}>
            <Plus className="h-4 w-4 mr-2" />
            New Campaign
          </Button>
        </div>
      </div>

      {/* Startup Profile Status */}
      <Card className="mb-8">
      <CardHeader>
  <div className="flex items-center justify-between">
    <h2 className="text-xl font-semibold text-white">
      Project Profile
    </h2>
    <div className="flex items-center gap-3">
      <Badge
        variant={
          startup.status === "verified"
            ? "success"
            : startup.status === "rejected"
            ? "error"
            : "warning"
        }
      >
        {startup.status}
      </Badge>
      <Button
        variant="outline"
        size="sm"
        onClick={() => navigate("/startup/profile/edit")}
        className="text-gray-300 border-gray-600 hover:bg-gray-700"
      >
        Edit Profile
      </Button>
    </div>
  </div>
</CardHeader>
        <CardContent>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-900 rounded-lg flex items-center justify-center">
              {startup.logoUrl ? (
                <img
                  src={startup.logoUrl}
                  alt={startup.name}
                  className="w-8 h-8 rounded"
                />
              ) : (
                <Building className="h-6 w-6 text-blue-400" />
              )}
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white">
                {startup.name}
              </h3>
              {startup.website && (
                <a
                  href={startup.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 text-sm"
                >
                  {startup.website}
                </a>
              )}
              {startup.description && (
                <p className="text-gray-300 mt-2">{startup.description}</p>
              )}
            </div>
          </div>

          {startup.status === "pending" && (
            <div className="mt-4 p-4 bg-amber-900 border border-amber-700 rounded-lg">
              <p className="text-amber-200 text-sm">
                Your project profile is under review. You'll be able to create
                campaigns once verified.
              </p>
            </div>
          )}

          {startup.status === "rejected" && (
            <div className="mt-4 p-4 bg-red-900 border border-red-700 rounded-lg">
              <p className="text-red-200 text-sm">
                Your project profile was not approved. Please contact support
                for more information.
              </p>
            </div>
          )}

          {startup.status === "verified" && !hasActiveSubscription && (
            <div className="mt-4 p-4 bg-blue-900/30 border border-blue-700 rounded-lg">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-blue-200 text-sm">
                    Trial active: You can publish 1 quest (500 pts budget). Subscribe to unlock multiple live quests and higher budgets.
                  </p>
                </div>
                <Button variant="outline" onClick={() => navigate("/startup/subscribe")}>Subscribe</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Campaigns */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-white">
                Your Campaigns
              </h2>
            </CardHeader>
            <CardContent>
              {campaigns.length === 0 ? (
                <div className="text-center py-12">
                  <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-300 mb-4">No campaigns created yet</p>
                  {startup.status === "verified" && (
                    <Button
                      variant="outline"
                      onClick={() => navigate("/startup/campaigns/new")}
                    >
                      Create Your First Campaign
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                {campaigns.map((campaign) => (
                  <div
                    key={campaign.id}
                    className="border border-gray-700 rounded-lg p-4 bg-gray-800"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-white">
                          {campaign.title}
                        </h3>
                        <p className="text-gray-300 text-sm mt-1">
                          {campaign.summary}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
                          <span>
                            {campaign.budgetPoints.toLocaleString()} pts
                            budget
                          </span>
                          <span>
                            {campaign.publishedAt?.toLocaleDateString() || "Not published"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={campaign.status === "published" ? "success" : "warning"}
                        >
                          {campaign.status}
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/startup/campaigns/${campaign.id}/edit`)}
                          className="text-gray-300 hover:text-white"
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/startup/campaigns/${campaign.id}/submissions`)}
                          className="text-blue-300 hover:text-blue-200 border-blue-500/50"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View Submissions
                        </Button>
                        {campaign.status === "draft" && (
                          <Button
                            size="sm"
                            onClick={() => handlePublishCampaign(campaign.id)}
                            className="ml-2"
                          >
                            Publish
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>  
            
                
              )}
            </CardContent>
          </Card>
        </div>

        {/* Stats Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <Users className="h-8 w-8 text-blue-400" />
                <div>
                  <div className="text-2xl font-bold text-white">0</div>
                  <div className="text-sm text-gray-300">
                    Total Participants
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <DollarSign className="h-8 w-8 text-emerald-400" />
                <div>
                  <div className="text-2xl font-bold text-white">0</div>
                  <div className="text-sm text-gray-300">
                    Points Distributed
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
