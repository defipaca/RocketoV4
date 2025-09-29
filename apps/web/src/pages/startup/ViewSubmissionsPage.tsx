import { campaignsService, submissionsService, profilesService } from "@rocketo/data";
import type { Campaign, Submission, Task, StartupProfile } from "@rocketo/domain";
import { Badge, Button, Card, CardContent, CardHeader } from "@rocketo/ui";
import { ArrowLeft, Eye, Users, Award, Calendar, Download, ExternalLink, X } from "lucide-react";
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
  const [isOwner, setIsOwner] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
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
      
      console.log("🔍 Campaign data loaded:", {
        id: campaignData?.id,
        title: campaignData?.title,
        collectEmails: campaignData?.collectEmails,
        emailCollectionPurpose: campaignData?.emailCollectionPurpose
      });

      // Check if user is the owner of this campaign
      if (campaignData && user) {
        // First, get the startup profile to check ownership
        const startupProfile = await profilesService.getStartup(campaignData.startupId);
        setStartup(startupProfile);
        
        console.log("🔍 Debug ownership check:");
        console.log("  - User ID:", user.id);
        console.log("  - User ID type:", typeof user.id);
        console.log("  - Campaign startupId:", campaignData.startupId);
        console.log("  - Campaign startupId type:", typeof campaignData.startupId);
        console.log("  - Startup profile:", startupProfile);
        console.log("  - Startup ownerUserId:", startupProfile?.ownerUserId);
        console.log("  - Startup ownerUserId type:", typeof startupProfile?.ownerUserId);
        console.log("  - Are they equal?", startupProfile?.ownerUserId === user.id);
        console.log("  - String comparison:", String(startupProfile?.ownerUserId) === String(user.id));
        
        // Check if the current user is the owner of the startup that owns this campaign
        // Use both strict equality and string comparison as fallback
        const isOwnerCheck = startupProfile && (
          startupProfile.ownerUserId === user.id || 
          String(startupProfile.ownerUserId) === String(user.id)
        );
        setIsOwner(isOwnerCheck);
        
        console.log("  - Is owner check result:", isOwnerCheck);
        console.log("  - Will redirect?", !isOwnerCheck);
        
        if (!isOwnerCheck) {
          // User is not the owner, redirect them
          console.warn("User is not the owner of this campaign, redirecting...");
          navigate("/startup");
          return;
        }

        // Load tasks and submissions only if user is owner
        if (isOwnerCheck) {
          // Load tasks for this campaign
          const tasksData = await campaignsService.getCampaignTasks(campaignData.id);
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
          limit: 100
        });
        allSubmissions.push(...taskSubmissions);
      }

      setSubmissions(allSubmissions);
      console.log("📊 Loaded submissions:", allSubmissions.length);
      console.log("📊 First submission data:", allSubmissions[0]);
      console.log("📊 Submission has email?", allSubmissions[0]?.participantEmail);
      console.log("📊 Submissions with emails:", allSubmissions.filter(s => s.participantEmail).length);
      console.log("📊 Sample submission emails:", allSubmissions.filter(s => s.participantEmail).map(s => ({ id: s.id, email: s.participantEmail })));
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
      alert('No submissions to export');
      return;
    }

    console.log("📊 CSV Export - Total submissions:", submissions.length);
    console.log("📊 CSV Export - Submissions with emails:", submissions.filter(s => s.participantEmail).length);
    console.log("📊 CSV Export - Sample data:", submissions.slice(0, 3).map(s => ({ 
      id: s.id, 
      email: s.participantEmail, 
      hasEmail: !!s.participantEmail 
    })));

    // Create CSV headers
    const headers = [
      'Submission ID',
      'Task Title',
      'Task Points',
      'User ID',
      'Participant Email',
      'Proof Type',
      'Proof Content',
      'Proof URL',
      'Status',
      'Review Note',
      'Submitted Date',
      'Reviewed Date',
      'Reviewed By'
    ];

    // Create CSV rows
    const rows = filteredSubmissions.map(submission => {
      const task = tasks.find(t => t.id === submission.taskId);
      return [
        submission.id,
        task?.title || 'Unknown Task',
        task?.rewardPoints || 0,
        submission.userId,
        submission.participantEmail || '',
        submission.proofUrl ? 'URL' : 'Text',
        submission.proofText || '',
        submission.proofUrl || '',
        submission.status,
        submission.reviewNote || '',
        submission.createdAt.toISOString(),
        submission.reviewedAt?.toISOString() || '',
        submission.reviewedBy || ''
      ];
    });

    // Combine headers and rows
    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `quest_submissions_${campaign?.title?.replace(/[^a-z0-9]/gi, '_') || 'campaign'}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReview = async (submissionId: string, decision: "approve" | "reject", note?: string) => {
    try {
      await submissionsService.reviewSubmission(submissionId, decision, note);
      // Reload submissions
      await loadSubmissions(tasks);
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
              {submissions.length > 0 && (
                <Button
                  onClick={handleDownloadCSV}
                  className="mt-3 bg-blue-600 hover:bg-blue-700 text-white"
                  size="sm"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download CSV
                </Button>
              )}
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
                  variant={selectedTask === null ? "primary" : "outline"}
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
                      variant={selectedTask === task.id ? "primary" : "outline"}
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
                      <th className="text-left py-3 px-4 text-gray-300">User ID</th>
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
                            <div className="text-gray-300 text-sm">
                              {submission.userId}
                            </div>
                            {submission.participantEmail ? (
                              <div className="text-blue-400 text-xs">
                                {submission.participantEmail}
                              </div>
                            ) : (
                              <div className="text-red-400 text-xs">
                                No email collected
                              </div>
                            )}
                            {/* Debug info */}
                            <div className="text-gray-500 text-xs">
                              Debug: {JSON.stringify({ 
                                hasEmail: !!submission.participantEmail, 
                                email: submission.participantEmail,
                                campaignCollectsEmails: campaign?.collectEmails 
                              })}
                            </div>
                            <button 
                              onClick={() => {
                                console.log("🔍 Full submission data:", submission);
                                console.log("🔍 Campaign data:", campaign);
                              }}
                              className="text-xs text-blue-400 hover:text-blue-300 underline"
                            >
                              Log Full Data
                            </button>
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

        {/* Detailed Submission Modal */}
        {showSubmissionModal && selectedSubmission && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white">Submission Details</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setShowSubmissionModal(false);
                      setSelectedSubmission(null);
                    }}
                    className="text-gray-400 border-gray-600 hover:bg-gray-700"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-6">
                  {/* Basic Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-400">Submission ID</label>
                      <p className="text-white font-mono text-sm">{selectedSubmission.id}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-400">User ID</label>
                      <p className="text-white font-mono text-sm">{selectedSubmission.userId}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-400">Status</label>
                      <Badge 
                        variant={
                          selectedSubmission.status === 'approved' ? 'success' :
                          selectedSubmission.status === 'rejected' ? 'error' : 'warning'
                        }
                      >
                        {selectedSubmission.status}
                      </Badge>
                    </div>
                    <div>
                      <label className="text-sm text-gray-400">Submitted</label>
                      <p className="text-white text-sm">{selectedSubmission.createdAt.toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Email */}
                  {selectedSubmission.participantEmail && (
                    <div>
                      <label className="text-sm text-gray-400">Participant Email</label>
                      <p className="text-blue-400 text-sm">{selectedSubmission.participantEmail}</p>
                    </div>
                  )}

                  {/* Task Info */}
                  {(() => {
                    const task = tasks.find(t => t.id === selectedSubmission.taskId);
                    return task ? (
                      <div>
                        <label className="text-sm text-gray-400">Task</label>
                        <div className="bg-gray-700 p-3 rounded">
                          <p className="text-white font-medium">{task.title}</p>
                          <p className="text-gray-300 text-sm mt-1">{task.instructionsMd}</p>
                          <p className="text-emerald-400 text-sm mt-2">{task.rewardPoints} points</p>
                        </div>
                      </div>
                    ) : null;
                  })()}

                  {/* Proof */}
                  <div>
                    <label className="text-sm text-gray-400">Proof</label>
                    <div className="bg-gray-700 p-4 rounded">
                      {selectedSubmission.proofUrl ? (
                        <div>
                          <p className="text-white mb-2">Link Proof:</p>
                          <a 
                            href={selectedSubmission.proofUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:text-blue-300 break-all flex items-center gap-2"
                          >
                            <ExternalLink className="h-4 w-4" />
                            {selectedSubmission.proofUrl}
                          </a>
                        </div>
                      ) : selectedSubmission.proofText ? (
                        <div>
                          <p className="text-white mb-2">Text Proof:</p>
                          <p className="text-gray-300 whitespace-pre-wrap">{selectedSubmission.proofText}</p>
                        </div>
                      ) : (
                        <p className="text-gray-400">No proof provided</p>
                      )}
                    </div>
                  </div>

                  {/* Review Info */}
                  {selectedSubmission.reviewedBy && (
                    <div>
                      <label className="text-sm text-gray-400">Review Details</label>
                      <div className="bg-gray-700 p-3 rounded">
                        <p className="text-white text-sm">
                          <span className="text-gray-400">Reviewed by:</span> {selectedSubmission.reviewedBy}
                        </p>
                        {selectedSubmission.reviewedAt && (
                          <p className="text-white text-sm">
                            <span className="text-gray-400">Reviewed at:</span> {selectedSubmission.reviewedAt.toLocaleString()}
                          </p>
                        )}
                        {selectedSubmission.reviewNote && (
                          <p className="text-white text-sm mt-2">
                            <span className="text-gray-400">Note:</span> {selectedSubmission.reviewNote}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  {selectedSubmission.status === 'pending' && (
                    <div className="flex gap-3 pt-4 border-t border-gray-700">
                      <Button
                        onClick={() => {
                          handleReview(selectedSubmission.id, 'approve', 'Approved by project owner');
                          setShowSubmissionModal(false);
                          setSelectedSubmission(null);
                        }}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        Approve
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          handleReview(selectedSubmission.id, 'reject', 'Rejected by project owner');
                          setShowSubmissionModal(false);
                          setSelectedSubmission(null);
                        }}
                        className="text-red-400 border-red-400 hover:bg-red-400/10"
                      >
                        Reject
                      </Button>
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
