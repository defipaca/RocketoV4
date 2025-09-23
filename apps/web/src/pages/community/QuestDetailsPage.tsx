import { campaignsService, submissionsService, profilesService, useAnalytics } from "@rocketo/data";
import type { Campaign, Submission, Task, StartupProfile } from "@rocketo/domain";
import { features } from "@rocketo/config";
import {
  Button,
  Card,
  CardContent,
  ProofUploader,
  TaskItem,
  MarkdownText,
} from "@rocketo/ui";
import { SEOHead, SEOConfigs } from "../../components/SEOHead";
import { ArrowLeft, Award, Edit, Building } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
    totalPointsDistributed: 0
  });

  useEffect(() => {
    if (id) {
      loadQuestDetails();
    }
  }, [id, user]);

  const refreshQuestStats = async () => {
    if (!id || !tasks.length) return;
    
    try {
      console.log("🔄 Refreshing quest stats...");
      const taskIds = tasks.map(task => task.id);
      const completionCounts = await campaignsService.getTaskCompletionCounts(taskIds);
      
      // Update tasks with new completion counts
      const updatedTasks = tasks.map(task => ({
        ...task,
        completionCount: completionCounts[task.id] || 0,
        remainingSlots: Math.max(0, task.maxCompletions - (completionCounts[task.id] || 0))
      }));
      
      setTasks(updatedTasks);
      console.log("✅ Quest stats refreshed");
    } catch (error) {
      console.error("Failed to refresh quest stats:", error);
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
        const taskIds = tasksData?.map(task => task.id) || [];
        const completionCounts = await campaignsService.getTaskCompletionCounts(taskIds);
        
        // Add completion counts to tasks
        const tasksWithCounts = (tasksData || []).map(task => ({
          ...task,
          completionCount: completionCounts[task.id] || 0,
          remainingSlots: Math.max(0, task.maxCompletions - (completionCounts[task.id] || 0))
        }));
        
        setTasks(tasksWithCounts);
        
        // Load startup profile information
        try {
          const startupProfile = await profilesService.getStartup(campaignData.startupId);
          setStartup(startupProfile);
        } catch (error) {
          console.warn("Failed to load startup profile:", error);
          setStartup(null);
        }
        
        // Load user submissions regardless of owner status
        if (user && tasksData && tasksData.length > 0) {
          const taskIds = tasksData.map(task => task.id);
          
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
            const taskIds = tasksData.map(task => task.id);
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

  const loadAllSubmissionsForQuest = async (taskIds: string[], tasksData: Task[]) => {
    try {
      console.log("📊 Loading all submissions for quest tasks:", taskIds);
      
      const allSubmissions: Submission[] = [];
      const uniqueParticipants = new Set<string>();
      let totalPointsDistributed = 0;
      
      // Load submissions for each task
      for (const taskId of taskIds) {
        const taskSubmissions = await submissionsService.listSubmissions({
          taskId: taskId,
          limit: 1000
        });
        
        allSubmissions.push(...taskSubmissions);
        
        // Count unique participants and calculate points
        taskSubmissions.forEach(sub => {
          uniqueParticipants.add(sub.userId);
          if (sub.status === 'approved') {
            const task = tasksData.find(t => t.id === taskId);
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
        approvedSubmissions: allSubmissions.filter(s => s.status === 'approved').length,
        pendingSubmissions: allSubmissions.filter(s => s.status === 'pending').length,
        rejectedSubmissions: allSubmissions.filter(s => s.status === 'rejected').length,
        totalParticipants: uniqueParticipants.size,
        totalPointsDistributed
      };
      
      setSubmissionStats(stats);
      console.log("📊 Quest submission stats:", stats);
      
    } catch (error) {
      console.error("❌ Failed to load all submissions for quest:", error);
    }
  };

  const handleSubmitProof = async (proof: { url?: string; text?: string; email?: string }) => {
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
      trackConversion('quest_submission', selectedTask.rewardPoints, {
        quest_id: id,
        task_id: selectedTask.id,
        task_title: selectedTask.title,
        reward_points: selectedTask.rewardPoints,
        submission_method: 'proof_upload'
      });
      
      trackUserJourney('quest_submission_created', {
        quest_id: id,
        task_id: selectedTask.id,
        task_title: selectedTask.title,
        reward_points: selectedTask.rewardPoints
      });
    } catch (error: any) {
      console.error("Failed to submit proof:", error);
      alert(error.message);
    }
  };
  const handleQuickVerify = async (taskId: string) => {
    if (!user) return;
  
    try {
      console.log("🚀 Starting quick verify for task:", taskId);
      
      // Submit with quick verification (auto-approved in beta)
      const submission = await submissionsService.submitProof(taskId, {
        text: "Quick verification - task completed via beta mode",
        email: campaign?.collectEmails ? undefined : undefined // Quick verify doesn't collect email
      });
      
      console.log("📝 Submission created:", submission.id, "Status:", submission.status);
      
      // Force auto-approve for quick verify in beta
      if (submission.status !== "approved") {
        console.log("🔄 Auto-approving submission...");
        const approvedSubmission = await submissionsService.reviewSubmission(
          submission.id, 
          "approve", 
          "Auto-approved via quick verify"
        );
        setSubmissions((prev) => ({ ...prev, [taskId]: approvedSubmission }));
        console.log("✅ Submission approved:", approvedSubmission.id);
      } else {
        setSubmissions((prev) => ({ ...prev, [taskId]: submission }));
        console.log("✅ Submission already approved:", submission.id);
      }
      
      // Refresh quest stats to update slot counts immediately
      await refreshQuestStats();
      
      console.log("🎉 Quick verify successful for task:", taskId);
      
      // Track quest completion analytics
      const task = tasks.find(t => t.id === taskId);
      if (task) {
        trackConversion('quest_completion', task.rewardPoints, {
          quest_id: id,
          task_id: taskId,
          task_title: task.title,
          reward_points: task.rewardPoints,
          completion_method: 'quick_verify'
        });
        
        trackUserJourney('quest_task_completed', {
          quest_id: id,
          task_id: taskId,
          task_title: task.title,
          reward_points: task.rewardPoints
        });
      }
      
      // Show success notification
      const notification = document.createElement('div');
      notification.className = 'fixed top-4 right-4 bg-emerald-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 max-w-md';
      notification.innerHTML = `
        <div class="flex items-center gap-2">
          <span class="text-lg">🎉</span>
          <span>Task completed! +${tasks.find(t => t.id === taskId)?.rewardPoints || 0} points earned!</span>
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
        errorMessage = "Quick verify failed due to database function issue. The app is using fallback methods - please try again.";
      } else if (error.message.includes("already submitted")) {
        errorMessage = "You have already completed this task!";
      } else if (error.message.includes("rate limit")) {
        errorMessage = "Please wait a moment before trying again.";
      } else if (error.message.includes("network") || error.message.includes("fetch")) {
        errorMessage = "Network error. Please check your connection and try again.";
      } else if (error.message.includes("unauthorized")) {
        errorMessage = "Please sign in again to continue.";
      }
      
      // Use a more user-friendly notification instead of alert
      const notification = document.createElement('div');
      notification.className = 'fixed top-4 right-4 bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 max-w-md';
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
    const completedTasks = tasks.filter(task => {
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
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center bg-gray-900 min-h-screen">
        <h1 className="text-2xl font-bold text-white mb-4">
          Quest Not Found
        </h1>
        <Button onClick={() => navigate("/community")}>
          Back to Quest Feed
        </Button>
      </div>
    );
  }

  const stats = getCompletionStats();

  return (
    <>
      <SEOHead {...SEOConfigs.quest(campaign.title, id || '')} />
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gradient-to-br from-gray-900 via-gray-800 to-black min-h-screen">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-cyan-500/10 to-emerald-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate(user ? "/community" : "/browse")}
            className="text-gray-300 hover:text-white group transition-all duration-300"
          >
            <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
            Back to {user ? "Campaigns" : "Browse"}
          </Button>

          {isOwner && (
            <Button
              onClick={handleEditQuest}
              className="group bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105 px-6 py-3 font-bold"
            >
              <Edit className="h-4 w-4 mr-2 group-hover:rotate-12 transition-transform duration-300" />
              Edit Campaign
            </Button>
          )}
        </div>

      {!user && (
        <div className="bg-gradient-to-r from-blue-900/20 to-emerald-900/20 border border-blue-700 rounded-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Want to Complete This Quest?
              </h3>
              <p className="text-gray-300">
                Join our community to participate in this quest and earn{" "}
                <span className="font-semibold text-yellow-400">
                  {tasks.reduce((sum, task) => sum + task.rewardPoints, 0)} points total
                </span>{" "}
                by completing {tasks.length} tasks!
              </p>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => navigate("/auth/signup")} className="text-white font-semibold">Join Now</Button>
              <Button variant="outline" onClick={() => navigate("/rewards")} className="text-white font-semibold">
                View Rewards
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Epic Quest Header */}
      <Card className="mb-8 bg-gradient-to-br from-gray-800/80 to-purple-900/20 border-purple-500/30 shadow-lg hover:shadow-purple-500/25 transition-all duration-300">
        <CardContent className="p-8">
          <div className="flex items-start gap-6">
            <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg animate-pulse">
              <span className="text-3xl">🏆</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">⚡</span>
                <h1 className="text-4xl font-black text-white">
                  {campaign.title}
                </h1>
              </div>
              
              {/* Startup Information */}
              {startup && (
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center gap-2 px-3 py-1 bg-emerald-900/30 border border-emerald-500/30 rounded-full">
                    <Building className="h-4 w-4 text-emerald-400" />
                    <span className="text-emerald-300 font-medium text-sm">
                      by {startup.name}
                    </span>
                    {startup.status === "verified" && (
                      <span className="text-xs bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                        ✓ Verified
                      </span>
                    )}
                  </div>
                  <a
                    href={`/community/project/${startup.id}`}
                    className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    View Profile →
                  </a>
                  {startup.website && (
                    <a
                      href={startup.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Visit Website →
                    </a>
                  )}
                </div>
              )}
              
              <div className="text-xl text-gray-300 mb-6 leading-relaxed">
                <MarkdownText className="text-xl text-gray-300">{campaign.summary}</MarkdownText>
              </div>
              
              {/* Gaming Stats Bar */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                <div className="text-center p-3 bg-emerald-900/30 rounded-lg border border-emerald-500/30">
                  <div className="text-xl md:text-2xl mb-1">💎</div>
                  <div className="text-base md:text-lg font-bold text-emerald-400">
                    {campaign.budgetPoints.toLocaleString()}
                  </div>
                  <div className="text-xs text-emerald-300">Quest Budget</div>
                </div>
                
                <div className="text-center p-3 bg-cyan-900/30 rounded-lg border border-cyan-500/30">
                  <div className="text-xl md:text-2xl mb-1">🎯</div>
                  <div className="text-base md:text-lg font-bold text-cyan-400">
                    {tasks.length}
                  </div>
                  <div className="text-xs text-cyan-300">Missions</div>
                </div>
                
                <div className="text-center p-3 bg-purple-900/30 rounded-lg border border-purple-500/30">
                  <div className="text-xl md:text-2xl mb-1">⭐</div>
                  <div className="text-base md:text-lg font-bold text-purple-400">
                    {Math.max(1, Math.floor(campaign.budgetPoints / 200))}
                  </div>
                  <div className="text-xs text-purple-300">Difficulty</div>
                </div>
                
                <div className="text-center p-3 bg-blue-900/30 rounded-lg border border-blue-500/30">
                  <div className="text-xl md:text-2xl mb-1">🚀</div>
                  <div className="text-base md:text-lg font-bold text-blue-400">
                    LIVE
                  </div>
                  <div className="text-xs text-blue-300">Status</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Project Owner Dashboard - Live Submission Stats */}
      {user && isOwner && (
        <Card className="mb-8 bg-gradient-to-r from-blue-900/40 to-purple-900/40 border-blue-500/50 shadow-lg hover:shadow-blue-500/25 transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">📊</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Quest Analytics</h3>
                  <p className="text-blue-300 text-sm">Live submission statistics</p>
                </div>
              </div>
              <Button
                onClick={() => navigate(`/startup/campaigns/${id}/submissions`)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold"
              >
                View All Submissions
              </Button>
            </div>

            {/* Live Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-blue-900/30 rounded-lg border border-blue-500/30">
                <div className="text-2xl mb-2">📝</div>
                <div className="text-2xl font-bold text-blue-400">
                  {submissionStats.totalSubmissions}
                </div>
                <div className="text-xs text-blue-300">Total Submissions</div>
              </div>
              
              <div className="text-center p-4 bg-green-900/30 rounded-lg border border-green-500/30">
                <div className="text-2xl mb-2">✅</div>
                <div className="text-2xl font-bold text-green-400">
                  {submissionStats.approvedSubmissions}
                </div>
                <div className="text-xs text-green-300">Approved</div>
              </div>
              
              <div className="text-center p-4 bg-yellow-900/30 rounded-lg border border-yellow-500/30">
                <div className="text-2xl mb-2">⏳</div>
                <div className="text-2xl font-bold text-yellow-400">
                  {submissionStats.pendingSubmissions}
                </div>
                <div className="text-xs text-yellow-300">Pending Review</div>
              </div>
              
              <div className="text-center p-4 bg-purple-900/30 rounded-lg border border-purple-500/30">
                <div className="text-2xl mb-2">👥</div>
                <div className="text-2xl font-bold text-purple-400">
                  {submissionStats.totalParticipants}
                </div>
                <div className="text-xs text-purple-300">Participants</div>
              </div>
            </div>

            {/* Additional Stats */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-600/30">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-gray-400">Points Distributed</div>
                    <div className="text-xl font-bold text-emerald-400">
                      {submissionStats.totalPointsDistributed.toLocaleString()}
                    </div>
                  </div>
                  <div className="text-2xl">💰</div>
                </div>
              </div>
              
              <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-600/30">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-gray-400">Approval Rate</div>
                    <div className="text-xl font-bold text-cyan-400">
                      {submissionStats.totalSubmissions > 0 
                        ? Math.round((submissionStats.approvedSubmissions / submissionStats.totalSubmissions) * 100)
                        : 0}%
                    </div>
                  </div>
                  <div className="text-2xl">📈</div>
                </div>
              </div>
            </div>

            {/* Recent Submissions Preview */}
            {allSubmissions.length > 0 && (
              <div className="mt-6">
                <h4 className="text-lg font-semibold text-white mb-4">Recent Submissions</h4>
                <div className="space-y-2">
                  {allSubmissions.slice(0, 3).map((submission) => {
                    const task = tasks.find(t => t.id === submission.taskId);
                    return (
                      <div key={submission.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-600/30">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-bold">
                              {submission.userId.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <div className="text-white font-medium">
                              {task?.title || 'Unknown Task'}
                            </div>
                            <div className="text-gray-400 text-sm">
                              User {submission.userId.slice(-6)} • {submission.createdAt.toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                            submission.status === 'approved' 
                              ? 'bg-green-500/20 text-green-300 border border-green-500/50'
                              : submission.status === 'rejected'
                              ? 'bg-red-500/20 text-red-300 border border-red-500/50'
                              : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/50'
                          }`}>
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
                    <Button
                      onClick={() => navigate(`/startup/campaigns/${id}/submissions`)}
                      variant="outline"
                      className="text-blue-400 border-blue-400 hover:bg-blue-400/10"
                    >
                      View All {allSubmissions.length} Submissions
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Epic Progress Tracker */}
      {user && !isOwner && (
        <Card className="mb-8 bg-gradient-to-r from-emerald-900/40 to-cyan-900/40 border-emerald-500/50 shadow-lg hover:shadow-emerald-500/25 transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">🎮</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">
                    🏆 Your Quest Progress
                  </h3>
                  <p className="text-emerald-300 text-sm">Level up by completing missions!</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black text-emerald-400 animate-pulse">
                  {stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0}%
                </div>
                <div className="text-sm text-emerald-300 font-bold">Complete</div>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="mb-4">
              <div className="bg-gray-700 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-emerald-400 to-cyan-400 h-3 rounded-full transition-all duration-500 ease-out"
                  style={{width: `${stats.totalTasks > 0 ? (stats.completedTasks / stats.totalTasks) * 100 : 0}%`}}
                ></div>
              </div>
            </div>
            
            {/* Gaming Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-emerald-900/30 rounded-lg border border-emerald-500/30">
                <div className="text-lg font-bold text-emerald-400">
                  {stats.completedTasks}/{stats.totalTasks}
                </div>
                <div className="text-xs text-emerald-300">Missions Complete</div>
              </div>
              <div className="text-center p-3 bg-cyan-900/30 rounded-lg border border-cyan-500/30">
                <div className="text-lg font-bold text-cyan-400">
                  +{stats.earnedPoints} points
                </div>
                <div className="text-xs text-cyan-300">Points Earned</div>
              </div>
            </div>
            {stats.completedTasks === stats.totalTasks && stats.totalTasks > 0 && (
              <div className="mt-4 p-3 bg-emerald-900/30 border border-emerald-700 rounded-lg">
                <p className="text-emerald-200 font-medium">
                  🎉 Congratulations! You've completed all tasks and earned {stats.earnedPoints} points!
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Epic Quest Briefing */}
      <Card className="mb-8 bg-gradient-to-br from-gray-800/80 to-indigo-900/20 border-indigo-500/30 shadow-lg hover:shadow-indigo-500/25 transition-all duration-300">
        <CardContent className="p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
              <span className="text-2xl">📋</span>
            </div>
            <h2 className="text-2xl font-bold text-white">
              📜 Mission Briefing
            </h2>
          </div>
          <div className="prose max-w-none text-gray-300 leading-relaxed">
            <MarkdownText className="text-lg">
              {campaign.detailsMd}
            </MarkdownText>
          </div>
        </CardContent>
      </Card>

      {/* Quest Completion Statistics */}
      {tasks.length > 0 && (
        <Card className="mb-8 bg-gradient-to-br from-gray-800/80 to-blue-900/20 border-blue-500/30 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                <span className="text-xl">📊</span>
              </div>
              <h3 className="text-xl font-bold text-white">Quest Statistics</h3>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-blue-900/30 rounded-lg border border-blue-500/30">
                <div className="text-lg font-bold text-blue-400">
                  {tasks.reduce((sum, task) => sum + task.maxCompletions, 0)}
                </div>
                <div className="text-xs text-blue-300">Total Slots</div>
              </div>
              <div className="text-center p-3 bg-emerald-900/30 rounded-lg border border-emerald-500/30">
                <div className="text-lg font-bold text-emerald-400">
                  {tasks.reduce((sum, task) => sum + (task.completionCount || 0), 0)}
                </div>
                <div className="text-xs text-emerald-300">Completed</div>
              </div>
              <div className="text-center p-3 bg-yellow-900/30 rounded-lg border border-yellow-500/30">
                <div className="text-lg font-bold text-yellow-400">
                  {tasks.reduce((sum, task) => sum + (task.remainingSlots || task.maxCompletions), 0)}
                </div>
                <div className="text-xs text-yellow-300">Available</div>
              </div>
              <div className="text-center p-3 bg-purple-900/30 rounded-lg border border-purple-500/30">
                <div className="text-lg font-bold text-purple-400">
                  {tasks.reduce((sum, task) => sum + (task.rewardPoints * (task.completionCount || 0)), 0)}
                </div>
                <div className="text-xs text-purple-300">Points Distributed</div>
              </div>
            </div>
            
            {/* Quest Status Indicator */}
            {tasks.some(task => (task.remainingSlots || task.maxCompletions) <= 0) && (
              <div className="mt-4 p-3 bg-orange-900/30 border border-orange-500/30 rounded-lg">
                <p className="text-orange-200 text-sm font-medium">
                  🎯 This quest has completed tasks! Completed tasks are shown below with reduced opacity to indicate they're full but still show activity.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Epic Mission List */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-emerald-500 rounded-xl flex items-center justify-center">
              <span className="text-2xl">⚔️</span>
            </div>
            <div>
              <h2 className="text-3xl font-black text-white">Epic Missions</h2>
              <p className="text-cyan-300 text-sm">Complete all missions to conquer this quest!</p>
            </div>
          </div>
          {features.betaFrictionless && user && !isOwner && (
            <div className="text-sm text-emerald-400 bg-emerald-900/30 px-4 py-2 rounded-full border border-emerald-500/50 font-bold animate-pulse">
              ⚡ BETA MODE: Instant rewards!
            </div>
          )}
        </div>
        
        {tasks.length === 0 ? (
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-8 text-center">
              <div className="text-gray-400 mb-4">
                <Award className="h-12 w-12 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">No Tasks Yet</h3>
                <p>This quest doesn't have any tasks yet. Check back later!</p>
              </div>
              {isOwner && (
                <Button onClick={handleEditQuest} className="mt-4 text-white font-semibold">
                  Add Tasks
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {tasks.map((task, index) => (
              <div key={task.id} className="relative">
                {/* Epic Mission Number Badge */}
                <div className="absolute -left-2 top-4 w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-black text-lg z-10 shadow-lg border-4 border-gray-900 animate-pulse">
                  {index + 1}
                </div>
                <div className="ml-6">
                  <TaskItem
                    task={task}
                    submission={submissions[task.id]}
                    onSubmitProof={(taskId) => {
                      const task = tasks.find((t) => t.id === taskId);
                      setSelectedTask(task || null);
                    }}
                    quickVerifyEnabled={features.betaFrictionless && !isOwner}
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

      {/* Call to Action for Incomplete Quests */}
           {user && !isOwner && stats.completedTasks < stats.totalTasks && stats.totalTasks > 0 && (
        <Card className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 border-blue-700">
          <CardContent className="p-6 text-center">
            <h3 className="text-lg font-semibold text-white mb-2">
              Keep Going! 🚀
            </h3>
            <p className="text-gray-300 mb-4">
              Complete {stats.totalTasks - stats.completedTasks} more tasks to earn {stats.totalPoints - stats.earnedPoints} points!
            </p>
            <Button onClick={() => {
              // Find first incomplete task (no submission or not approved)
              const incompleteTask = tasks.find(task => 
                !submissions[task.id] || submissions[task.id].status !== "approved"
              );
              if (incompleteTask) {
                document.getElementById(`task-${incompleteTask.id}`)?.scrollIntoView({ behavior: 'smooth' });
              }
            }}>
              Continue Quest
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Success Message When Quest is Complete */}
      {user && !isOwner && stats.completedTasks >= stats.totalTasks && stats.totalTasks > 0 && (
        <Card className="bg-gradient-to-r from-emerald-900/20 to-blue-900/20 border-emerald-700">
          <CardContent className="p-8 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-3xl font-bold text-white mb-3">
              Quest Complete!
            </h3>
            <p className="text-xl text-emerald-300 mb-2">
              <strong>+{stats.earnedPoints} points</strong> earned instantly!
            </p>
            <p className="text-gray-300 mb-6">
              Amazing work! Your points have been added to your wallet.
            </p>
            <div className="flex gap-4 justify-center">
              <Button size="lg" onClick={() => navigate("/community")} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
                🎯 Find More Quests
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate("/rewards")} className="border-emerald-600 text-white hover:bg-emerald-900/20 font-semibold">
                💰 View My Wallet
              </Button>
            </div>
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