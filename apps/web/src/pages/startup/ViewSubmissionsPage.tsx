import { campaignsService, submissionsService, profilesService } from "@rocketo/data";
import type { Campaign, Submission, Task, StartupProfile } from "@rocketo/domain";
import { Badge, Button, Card, CardContent, CardHeader, SubmissionsTable } from "@rocketo/ui";
import { ArrowLeft, Eye, Users, Award, Calendar } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function ViewSubmissionsPage() {
  const { id: campaignId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [startup, setStartup] = useState<StartupProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);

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

      // Load startup profile
      if (campaignData) {
        const startupProfile = await profilesService.getStartup(campaignData.startupId);
        setStartup(startupProfile);

        // Load tasks for this campaign
        const tasksData = await campaignsService.listTasks(campaignData.id);
        setTasks(tasksData);

        // Load all submissions for this campaign
        await loadSubmissions();
      }
    } catch (error) {
      console.error("Failed to load campaign data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadSubmissions = async () => {
    if (!campaignId) return;

    try {
      // Get all submissions for all tasks in this campaign
      const allSubmissions: Submission[] = [];
      
      for (const task of tasks) {
        const taskSubmissions = await submissionsService.listSubmissions({
          taskId: task.id,
          limit: 100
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
    if (submission.proofUrl) {
      window.open(submission.proofUrl, '_blank');
    } else {
      // Show text proof in a modal or alert
      alert(`Text Proof:\n\n${submission.proofText}`);
    }
  };

  const handleReview = async (submissionId: string, decision: "approve" | "reject", note?: string) => {
    try {
      await submissionsService.reviewSubmission(submissionId, decision, note);
      // Reload submissions
      await loadSubmissions();
    } catch (error) {
      console.error("Failed to review submission:", error);
      alert("Failed to review submission");
    }
  };

  // Show loading if auth is still loading
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Not Authenticated</h1>
          <p className="text-gray-400 mb-6">Please sign in to view submissions.</p>
          <Button onClick={() => navigate("/auth/signin")}>
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-400">Loading submissions...</p>
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Campaign Not Found</h1>
          <p className="text-gray-400 mb-6">The campaign you're looking for doesn't exist.</p>
          <Button onClick={() => navigate("/startup")}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // Filter submissions by selected task
  const filteredSubmissions = selectedTask 
    ? submissions.filter(sub => sub.taskId === selectedTask)
    : submissions;

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="outline"
            onClick={() => navigate("/startup")}
            className="mb-4 text-white border-gray-600 hover:bg-gray-700"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Quest Submissions</h1>
              <h2 className="text-xl text-gray-300 mb-4">{campaign.title}</h2>
              {startup && (
                <div className="flex items-center gap-2 text-gray-400">
                  <Users className="h-4 w-4" />
                  <span>{startup.name}</span>
                </div>
              )}
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold text-emerald-400">
                {submissions.length}
              </div>
              <div className="text-sm text-gray-400">Total Submissions</div>
            </div>
          </div>
        </div>

        {/* Campaign Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Award className="h-8 w-8 text-emerald-400" />
                <div>
                  <div className="text-2xl font-bold text-white">{submissions.length}</div>
                  <div className="text-sm text-gray-400">Total Submissions</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-blue-400" />
                <div>
                  <div className="text-2xl font-bold text-white">{tasks.length}</div>
                  <div className="text-sm text-gray-400">Tasks</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">✓</span>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">
                    {submissions.filter(s => s.status === 'approved').length}
                  </div>
                  <div className="text-sm text-gray-400">Approved</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Calendar className="h-8 w-8 text-purple-400" />
                <div>
                  <div className="text-2xl font-bold text-white">
                    {campaign.publishedAt?.toLocaleDateString() || 'Draft'}
                  </div>
                  <div className="text-sm text-gray-400">Published</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Task Filter */}
        {tasks.length > 1 && (
          <Card className="bg-gray-800 border-gray-700 mb-6">
            <CardHeader>
              <h3 className="text-lg font-semibold text-white">Filter by Task</h3>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedTask === null ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedTask(null)}
                  className={selectedTask === null ? "bg-emerald-500" : "text-gray-300 border-gray-600"}
                >
                  All Tasks ({submissions.length})
                </Button>
                {tasks.map((task) => {
                  const taskSubmissions = submissions.filter(s => s.taskId === task.id);
                  return (
                    <Button
                      key={task.id}
                      variant={selectedTask === task.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedTask(task.id)}
                      className={selectedTask === task.id ? "bg-emerald-500" : "text-gray-300 border-gray-600"}
                    >
                      {task.title} ({taskSubmissions.length})
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Submissions Table */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <h3 className="text-lg font-semibold text-white">
              {selectedTask ? `Submissions for: ${tasks.find(t => t.id === selectedTask)?.title}` : 'All Submissions'}
            </h3>
          </CardHeader>
          <CardContent>
            {filteredSubmissions.length === 0 ? (
              <div className="text-center py-12">
                <Eye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-300 mb-2">No submissions yet</p>
                <p className="text-gray-400 text-sm">
                  {selectedTask ? 'No submissions for this task' : 'No submissions for this quest yet'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left py-3 px-4 text-gray-300">Task</th>
                      <th className="text-left py-3 px-4 text-gray-300">Proof</th>
                      <th className="text-left py-3 px-4 text-gray-300">Status</th>
                      <th className="text-left py-3 px-4 text-gray-300">Submitted</th>
                      <th className="text-left py-3 px-4 text-gray-300">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSubmissions.map((submission) => {
                      const task = tasks.find(t => t.id === submission.taskId);
                      return (
                        <tr key={submission.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                          <td className="py-3 px-4">
                            <div className="text-white font-medium">
                              {task?.title || 'Unknown Task'}
                            </div>
                            <div className="text-gray-400 text-xs">
                              {task?.rewardPoints} points
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleViewProof(submission)}
                                className="text-blue-400 border-blue-400 hover:bg-blue-400/10"
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                View
                              </Button>
                              <div className="text-gray-300 text-xs max-w-xs truncate">
                                {submission.proofUrl ? 'Link Proof' : submission.proofText?.substring(0, 50) + '...'}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <Badge 
                              variant={
                                submission.status === 'approved' ? 'success' :
                                submission.status === 'rejected' ? 'error' : 'warning'
                              }
                            >
                              {submission.status}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-gray-300">
                            {submission.createdAt.toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4">
                            {submission.status === 'pending' && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => handleReview(submission.id, 'approve', 'Approved by project owner')}
                                  className="bg-green-600 hover:bg-green-700 text-white"
                                >
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleReview(submission.id, 'reject', 'Rejected by project owner')}
                                  className="text-red-400 border-red-400 hover:bg-red-400/10"
                                >
                                  Reject
                                </Button>
                              </div>
                            )}
                            {submission.status === 'approved' && (
                              <div className="text-green-400 text-sm">✓ Auto-approved (Beta)</div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
