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
import { ArrowLeft, Award, Edit } from "lucide-react";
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
              <p className="text-xl text-gray-300 mb-6 leading-relaxed">{campaign.summary}</p>
              
              {/* Gaming Stats Bar */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-emerald-900/30 rounded-lg border border-emerald-500/30">
                  <div className="text-2xl mb-1">💎</div>
                  <div className="text-lg font-bold text-emerald-400">
                    {campaign.budgetPoints.toLocaleString()}
                  </div>
                  <div className="text-xs text-emerald-300">Total XP</div>
                </div>
                
                <div className="text-center p-3 bg-cyan-900/30 rounded-lg border border-cyan-500/30">
                  <div className="text-2xl mb-1">🎯</div>
                  <div className="text-lg font-bold text-cyan-400">
                    {tasks.length}
                  </div>
                  <div className="text-xs text-cyan-300">Missions</div>
                </div>
                
                <div className="text-center p-3 bg-purple-900/30 rounded-lg border border-purple-500/30">
                  <div className="text-2xl mb-1">⭐</div>
                  <div className="text-lg font-bold text-purple-400">
                    {Math.max(1, Math.floor(campaign.budgetPoints / 200))}
                  </div>
                  <div className="text-xs text-purple-300">Difficulty</div>
                </div>
                
                <div className="text-center p-3 bg-blue-900/30 rounded-lg border border-blue-500/30">
                  <div className="text-2xl mb-1">🚀</div>
                  <div className="text-lg font-bold text-blue-400">
                    LIVE
                  </div>
                  <div className="text-xs text-blue-300">Status</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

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
                  +{stats.earnedPoints} XP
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
            {campaign.detailsMd.split("\n").map((paragraph, index) => (
              <p key={index} className="mb-4 text-lg">
                {paragraph}
              </p>
            ))}
          </div>
        </CardContent>
      </Card>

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
                <Button onClick={handleEditQuest} className="mt-4">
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
              <Button size="lg" onClick={() => navigate("/community")} className="bg-emerald-600 hover:bg-emerald-700">
                🎯 Find More Quests
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate("/rewards")} className="border-emerald-600 text-emerald-300 hover:bg-emerald-900/20">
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
        />
      )}
      </div>
    </div>
  );
}