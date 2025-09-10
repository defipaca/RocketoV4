import { campaignsService, submissionsService } from "@rocketo/data";
import type { Campaign, Submission, Task } from "@rocketo/domain";
import { features } from "@rocketo/config";
import {
  Button,
  Card,
  CardContent,
  ProofUploader,
  TaskItem,
} from "@rocketo/ui";
import { ArrowLeft, Award, Building, Edit, Users, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function QuestDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [submissions, setSubmissions] = useState<Record<string, Submission>>(
    {}
  );
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if (id) {
      loadQuestDetails();
    }
  }, [id, user]);

  const loadQuestDetails = async () => {
    if (!id) return;

    try {
      const [campaignData, tasksData] = await Promise.all([
        campaignsService.getCampaign(id),
        campaignsService.getCampaignTasks(id), // This should work now
      ]);

      setCampaign(campaignData);
      setTasks(tasksData || []);

      // Check if user is the owner of this campaign
      if (user && campaignData) {
        setIsOwner(user.role === "startup_verified" || user.role === "startup_unverified");
      }

      // Load user submissions for each task
      if (user && !isOwner) {
        const userSubmissions = await submissionsService.listSubmissions({
          userId: user.id,
        });

        const submissionMap: Record<string, Submission> = {};
        userSubmissions.forEach((sub) => {
          submissionMap[sub.taskId] = sub;
        });
        setSubmissions(submissionMap);
      }
    } catch (error) {
      console.error("Failed to load quest details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitProof = async (proof: { url?: string; text?: string }) => {
    if (!selectedTask || !user) return;

    try {
      const submission = await submissionsService.submitProof(
        selectedTask.id,
        proof
      );
      setSubmissions((prev) => ({ ...prev, [selectedTask.id]: submission }));
      setSelectedTask(null);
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
        text: "Quick verification - task completed via beta mode"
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
      
      console.log("✅ Quick verify successful for task:", taskId);
    } catch (error: any) {
      console.error("Failed to quick verify:", error);
      alert("Failed to quick verify: " + error.message);
    }
  };

  const handleEditQuest = () => {
    if (campaign) {
      navigate(`/startup/campaigns/${campaign.id}/edit`);
    }
  };

  const getCompletionStats = () => {
    const totalTasks = tasks.length;
    // For beta: Count both approved AND pending as completed (since pending = auto-approved)
    const completedTasks = Object.values(submissions).filter(
      sub => sub.status === "approved" || (features.betaFrictionless && sub.status === "pending")
    ).length;
    const totalPoints = tasks.reduce((sum, task) => sum + task.rewardPoints, 0);
    const earnedPoints = Object.entries(submissions)
      .filter(([_, sub]) => sub.status === "approved" || (features.betaFrictionless && sub.status === "pending"))
      .reduce((sum, [taskId, _]) => {
        const task = tasks.find(t => t.id === taskId);
        return sum + (task?.rewardPoints || 0);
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
    <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-900 min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate(user ? "/community" : "/browse")}
          className="text-gray-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to {user ? "Quest Feed" : "Browse"}
        </Button>

        {isOwner && (
          <Button
            variant="outline"
            onClick={handleEditQuest}
            className="text-gray-300 border-gray-600 hover:bg-gray-700"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Quest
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
                {tasks.reduce((sum, task) => sum + task.rewardPoints, 0)}{" "}
                points!
              </p>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => navigate("/auth/signup")}>Join Now</Button>
              <Button variant="outline" onClick={() => navigate("/rewards")}>
                View Rewards
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Campaign Header */}
      <Card className="mb-8 bg-gray-800 border-gray-700">
        <CardContent className="p-8">
          <div className="flex items-start gap-6">
            <div className="w-16 h-16 bg-blue-900/30 rounded-xl flex items-center justify-center">
              <Building className="h-8 w-8 text-blue-400" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white mb-3">
                {campaign.title}
              </h1>
              <p className="text-xl text-gray-300 mb-4">{campaign.summary}</p>
              <div className="flex items-center gap-6 text-sm text-gray-400">
                <div className="flex items-center gap-1">
                  <Award className="h-4 w-4" />
                  <span>
                    {campaign.budgetPoints.toLocaleString()} pts total budget
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>{tasks.length} tasks</span>
                </div>
                <span>
                  Published {campaign.publishedAt?.toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress Card for Community Members */}
      {user && !isOwner && (
        <Card className="mb-8 bg-gradient-to-r from-blue-900/20 to-emerald-900/20 border-blue-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Your Progress
                </h3>
                <div className="flex items-center gap-6 text-sm text-gray-300">
                  <span>
                    {stats.completedTasks} of {stats.totalTasks} tasks completed
                  </span>
                  <span>
                    {stats.earnedPoints} of {stats.totalPoints} points earned
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-emerald-400" />
                <span className="text-2xl font-bold text-emerald-400">
                  {stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0}%
                </span>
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

      {/* Campaign Details */}
      <Card className="mb-8 bg-gray-800 border-gray-700">
        <CardContent className="p-8">
          <h2 className="text-xl font-semibold text-white mb-4">
            Quest Details
          </h2>
          <div className="prose max-w-none text-gray-300">
            {campaign.detailsMd.split("\n").map((paragraph, index) => (
              <p key={index} className="mb-4">
                {paragraph}
              </p>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tasks */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">Quest Tasks</h2>
          {features.betaFrictionless && user && !isOwner && (
            <div className="text-sm text-blue-400 bg-blue-900/20 px-3 py-1 rounded-full">
              ⚡ Quick Verify Enabled - Just click "Yes" for simple tasks!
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
                <Button onClick={handleEditQuest} className="mt-4">
                  Add Tasks
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {tasks.map((task, index) => (
              <div key={task.id} className="relative">
                <div className="absolute left-4 top-4 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm z-10">
                  {index + 1}
                </div>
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
              const nextTask = tasks.find(task => !submissions[task.id] || 
                (!features.betaFrictionless && submissions[task.id].status === "pending"));
              if (nextTask) {
                document.getElementById(`task-${nextTask.id}`)?.scrollIntoView({ behavior: 'smooth' });
              } else {
                // If no next task, scroll to first incomplete task
                const incompleteTask = tasks.find(task => 
                  !submissions[task.id] || 
                  (submissions[task.id].status !== "approved" && 
                   !(features.betaFrictionless && submissions[task.id].status === "pending"))
                );
                if (incompleteTask) {
                  document.getElementById(`task-${incompleteTask.id}`)?.scrollIntoView({ behavior: 'smooth' });
                }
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
          <CardContent className="p-6 text-center">
            <h3 className="text-2xl font-bold text-white mb-2">
              🎉 Quest Complete! 
            </h3>
            <p className="text-gray-300 mb-4">
              Congratulations! You've earned all <strong>{stats.earnedPoints} points</strong> from this quest!
            </p>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => navigate("/community")}>
                Find More Quests
              </Button>
              <Button variant="outline" onClick={() => navigate("/rewards")}>
                View My Wallet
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
        />
      )}
    </div>
  );
}