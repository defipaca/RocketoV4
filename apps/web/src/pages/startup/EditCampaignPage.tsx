import { campaignsService } from "@rocketo/data";
import type { Campaign } from "@rocketo/domain";
import { Button, Card, CardContent, Input, Textarea } from "@rocketo/ui";
import { ArrowLeft, Plus, Trash2, Edit } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

interface TaskForm {
  id?: string;
  title: string;
  type: string;
  instructionsMd: string;
  rewardPoints: number;
  maxCompletions: number;
  requiresProof: boolean;
  proofType?: string;
}

export function EditCampaignPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [detailsMd, setDetailsMd] = useState("");
  const [budgetPoints, setBudgetPoints] = useState(500);

  // Task form state
  const [taskForms, setTaskForms] = useState<TaskForm[]>([]);

  useEffect(() => {
    console.log("🔍 EditCampaignPage useEffect triggered with ID:", id);
    if (id) {
      loadCampaignData();
    } else {
      console.log("❌ No campaign ID in useEffect");
    }
  }, [id]);

  const loadCampaignData = async () => {
    if (!id) {
      console.log("❌ No campaign ID provided");
      return;
    }

    console.log("🔍 Loading campaign data for ID:", id);

    try {
      const [campaignData, tasksData] = await Promise.all([
        campaignsService.getCampaign(id),
        campaignsService.getCampaignTasks(id),
      ]);

      console.log("🔍 Campaign data loaded:", campaignData);
      console.log("🔍 Tasks data loaded:", tasksData);

      if (!campaignData) {
        navigate("/startup");
        return;
      }

      setCampaign(campaignData);

      console.log("🔍 Debug campaign data loading:");
      console.log("  - Campaign data:", campaignData);
      console.log("  - Budget points from campaign:", campaignData.budgetPoints);
      console.log("  - Budget points type:", typeof campaignData.budgetPoints);

      // Set form values
      setTitle(campaignData.title);
      setSummary(campaignData.summary);
      setDetailsMd(campaignData.detailsMd);
      
      // Ensure budget points is set correctly - use fallback if needed
      let budgetPointsValue = campaignData.budgetPoints || 500;
      
      // If budget points is unreasonably low, set to a reasonable default
      if (budgetPointsValue < 100) {
        console.log("  - Budget points too low, setting to 500");
        budgetPointsValue = 500;
      }
      
      console.log("  - Setting budget points to:", budgetPointsValue);
      setBudgetPoints(budgetPointsValue);

      // Convert tasks to form format
      const taskForms = tasksData?.map(task => ({
        id: task.id,
        title: task.title,
        type: task.type,
        instructionsMd: task.instructionsMd,
        rewardPoints: task.rewardPoints,
        maxCompletions: task.maxCompletions,
        requiresProof: task.requiresProof,
        proofType: task.proofType,
      })) || [];

      setTaskForms(taskForms);
    } catch (error) {
      console.error("Failed to load campaign:", error);
      navigate("/startup");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCampaign = async () => {
    if (!campaign || !user) return;

    // Validate form data
    if (!title.trim()) {
      alert("Please enter a campaign title.");
      return;
    }

    if (!summary.trim()) {
      alert("Please enter a campaign summary.");
      return;
    }

    if (budgetPoints < 100 || budgetPoints > 5000) {
      alert("Budget must be between 100 and 5000 points.");
      return;
    }

    // Validate tasks
    for (let i = 0; i < taskForms.length; i++) {
      const task = taskForms[i];
      if (!task.title.trim()) {
        alert(`Please enter a title for Task ${i + 1}.`);
        return;
      }
      if (!task.instructionsMd.trim()) {
        alert(`Please enter instructions for Task ${i + 1}.`);
        return;
      }
      if (task.rewardPoints < 10 || task.rewardPoints > 500) {
        alert(`Task ${i + 1} reward points must be between 10 and 500.`);
        return;
      }
      if (task.maxCompletions < 1) {
        alert(`Task ${i + 1} max completions must be at least 1.`);
        return;
      }
    }

    // Validate that total task points don't exceed budget
    const totalAllocatedPoints = taskForms.reduce((sum, task) => sum + (task.rewardPoints * task.maxCompletions), 0);
    if (totalAllocatedPoints > budgetPoints) {
      alert(`Cannot save: Total task points (${totalAllocatedPoints.toLocaleString()}) exceed your budget (${budgetPoints.toLocaleString()} points). Please reduce task points or increase your budget.`);
      return;
    }

    setSaving(true);
    try {
      // Update campaign details
      await campaignsService.updateCampaign(campaign.id, {
        title,
        summary,
        detailsMd,
        budgetPoints,
      });

      // Get existing tasks to compare with current taskForms
      const existingTasks = await campaignsService.getCampaignTasks(campaign.id);
      
      // Handle task updates
      for (let i = 0; i < taskForms.length; i++) {
        const taskForm = taskForms[i];
        
        if (taskForm.id) {
          // Update existing task
          await campaignsService.updateTask(taskForm.id, {
            title: taskForm.title,
            type: taskForm.type as any,
            instructionsMd: taskForm.instructionsMd,
            rewardPoints: taskForm.rewardPoints,
            maxCompletions: taskForm.maxCompletions,
            requiresProof: taskForm.requiresProof,
            proofType: taskForm.proofType as any,
            orderIndex: i,
          });
        } else {
          // Add new task
          await campaignsService.addTask(campaign.id, {
            title: taskForm.title,
            type: taskForm.type as any,
            instructionsMd: taskForm.instructionsMd,
            rewardPoints: taskForm.rewardPoints,
            maxCompletions: taskForm.maxCompletions,
            requiresProof: taskForm.requiresProof,
            proofType: taskForm.proofType as any,
            orderIndex: i,
          });
        }
      }
      
      // Delete tasks that were removed
      const currentTaskIds = taskForms.filter(t => t.id).map(t => t.id);
      const tasksToDelete = existingTasks?.filter(task => !currentTaskIds.includes(task.id)) || [];
      
      for (const task of tasksToDelete) {
        await campaignsService.deleteTask(task.id);
      }

      alert("Campaign updated successfully!");
      navigate("/startup");
    } catch (error: any) {
      console.error("Failed to update campaign:", error);
      alert("Failed to update campaign: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  const addNewTask = () => {
    // Calculate total points already allocated to tasks
    const totalAllocatedPoints = taskForms.reduce((sum, task) => sum + (task.rewardPoints * task.maxCompletions), 0);
    const remainingPoints = budgetPoints - totalAllocatedPoints;
    
    if (remainingPoints <= 0) {
      alert(`Cannot add more tasks. You have ${budgetPoints} points budget and have already allocated ${totalAllocatedPoints} points to existing tasks.`);
      return;
    }
    
    const newTask: TaskForm = {
      title: "",
      type: "visit",
      instructionsMd: "",
      rewardPoints: Math.min(50, remainingPoints), // Default to 50 or remaining points, whichever is smaller
      maxCompletions: 1,
      requiresProof: true,
      proofType: "screenshot",
    };
    setTaskForms([...taskForms, newTask]);
  };

  const updateTask = (index: number, updates: Partial<TaskForm>) => {
    const updatedTasks = [...taskForms];
    updatedTasks[index] = { ...updatedTasks[index], ...updates };
    
    // Always update the form state - we'll validate on save instead of blocking input
    setTaskForms(updatedTasks);
  };

  const removeTask = (index: number) => {
    const updatedTasks = taskForms.filter((_, i) => i !== index);
    setTaskForms(updatedTasks);
  };

  const handleDeleteCampaign = async () => {
    if (!id || !campaign) return;
    
    const confirmed = window.confirm(
      `Are you sure you want to delete "${campaign.title}"? This action cannot be undone and will remove all associated tasks and submissions.`
    );
    
    if (!confirmed) return;
    
    try {
      setSaving(true);
      await campaignsService.deleteCampaign(id);
      alert("Campaign deleted successfully!");
      navigate("/startup");
    } catch (error: any) {
      console.error("Failed to delete campaign:", error);
      alert("Failed to delete campaign: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gradient-to-br from-gray-900 via-gray-800 to-black min-h-screen">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/startup")}
            className="text-gray-300 hover:text-white group transition-all duration-300"
          >
            <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
            Back to Project Hub
          </Button>

          <div className="flex items-center gap-3">
            <Button
              onClick={handleDeleteCampaign}
              disabled={saving}
              variant="outline"
              className="group border-red-500/50 text-red-400 hover:bg-red-500/10 hover:border-red-400 hover:text-red-300 transition-all duration-300 px-4 py-2"
            >
              <Trash2 className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform" />
              Delete Campaign
            </Button>
            
            <Button
              onClick={handleSaveCampaign}
              disabled={saving}
              className="group bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white shadow-lg hover:shadow-emerald-500/50 transition-all duration-300 transform hover:scale-105 px-6 py-3 font-bold"
            >
              {saving ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Saving Changes...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  💾 Save Changes
                </div>
              )}
            </Button>
          </div>
        </div>

        <div className="mb-8 text-center">
            <h1 className="text-3xl lg:text-4xl font-black text-white mb-4 flex items-center justify-center gap-3">
              <Edit className="h-8 w-8 text-emerald-400" />
              Edit Campaign
            </h1>
            <p className="text-lg text-gray-300 max-w-xl mx-auto">
              Update your campaign details and manage tasks
            </p>
        </div>

      {/* Gamified Quest Details */}
      <Card className="mb-8 bg-gradient-to-br from-gray-800/80 to-purple-900/20 border-purple-500/30 shadow-lg hover:shadow-purple-500/25 transition-all duration-300">
        <CardContent className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <span className="text-2xl">🎯</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Campaign Details</h2>
              <p className="text-purple-300 text-sm">Configure your campaign information</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-purple-300 mb-2 flex items-center gap-2">
                <span>📝</span> Campaign Title *
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Follow us on X for exclusive updates"
                className={`bg-gray-700/80 border-purple-500/50 text-white placeholder-gray-400 focus:border-purple-400 transition-all duration-300 ${
                  !title.trim() ? "border-red-500/50 focus:border-red-400" : ""
                }`}
              />
              {!title.trim() && (
                <p className="text-red-400 text-xs mt-1">
                  Campaign title is required
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-cyan-300 mb-2 flex items-center gap-2">
                <span>📝</span> Campaign Summary *
              </label>
              <Textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Brief, engaging description that attracts community members..."
                rows={2}
                className={`bg-gray-700/80 border-cyan-500/50 text-white placeholder-gray-400 focus:border-cyan-400 transition-all duration-300 ${
                  !summary.trim() ? "border-red-500/50 focus:border-red-400" : ""
                }`}
              />
              {!summary.trim() && (
                <p className="text-red-400 text-xs mt-1">
                  Campaign summary is required
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-emerald-300 mb-2 flex items-center gap-2">
                <span>📋</span> Campaign Details *
              </label>
              <Textarea
                value={detailsMd}
                onChange={(e) => setDetailsMd(e.target.value)}
                placeholder="Provide comprehensive campaign details, requirements, and what community members need to do..."
                rows={4}
                className="bg-gray-700/80 border-emerald-500/50 text-white placeholder-gray-400 focus:border-emerald-400 transition-all duration-300"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-yellow-300 mb-2 flex items-center gap-2">
                <span>💰</span> Points Budget *
              </label>
              <Input
                type="number"
                value={budgetPoints}
                onChange={(e) => setBudgetPoints(parseInt(e.target.value) || 0)}
                min={100}
                max={5000}
                className="bg-gray-700/80 border-yellow-500/50 text-white focus:border-yellow-400 transition-all duration-300"
              />
              <div className="mt-2 p-3 bg-yellow-900/30 border border-yellow-500/30 rounded-lg">
                <p className="text-sm text-yellow-200 font-medium">
                  💰 Total points pool: {budgetPoints.toLocaleString()} points (100-5000 range)
                </p>
                {(() => {
                  const totalAllocatedPoints = taskForms.reduce((sum, task) => sum + (task.rewardPoints * task.maxCompletions), 0);
                  const remainingPoints = budgetPoints - totalAllocatedPoints;
                  const isOverBudget = totalAllocatedPoints > budgetPoints;
                  const usagePercentage = budgetPoints > 0 ? (totalAllocatedPoints / budgetPoints) * 100 : 0;
                  
                  return (
                    <div className="mt-2">
                      {/* Progress Bar */}
                      <div className="mb-2">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-300">Budget Usage</span>
                          <span className={isOverBudget ? "text-red-400 font-bold" : "text-green-400"}>
                            {usagePercentage.toFixed(1)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-300 ${
                              isOverBudget 
                                ? "bg-gradient-to-r from-red-500 to-red-600" 
                                : usagePercentage > 80 
                                  ? "bg-gradient-to-r from-yellow-500 to-orange-500"
                                  : "bg-gradient-to-r from-green-500 to-emerald-500"
                            }`}
                            style={{ width: `${Math.min(usagePercentage, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-gray-300">Allocated:</span>
                          <span className={isOverBudget ? "text-red-400 font-bold" : "text-green-400"}>
                            {totalAllocatedPoints.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-300">Remaining:</span>
                          <span className={remainingPoints < 0 ? "text-red-400 font-bold" : "text-blue-400"}>
                            {remainingPoints.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      
                      {isOverBudget && (
                        <div className="mt-2 p-2 bg-red-900/30 border border-red-500/50 rounded text-xs">
                          <p className="text-red-400 font-bold">
                            ⚠️ Over budget by {Math.abs(remainingPoints).toLocaleString()} points!
                          </p>
                          <p className="text-red-300 mt-1">
                            Reduce task points or increase budget to save.
                          </p>
                        </div>
                      )}
                      
                      {!isOverBudget && remainingPoints === 0 && (
                        <div className="mt-2 p-2 bg-yellow-900/30 border border-yellow-500/50 rounded text-xs">
                          <p className="text-yellow-400 font-bold">
                            💡 Budget fully allocated
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="flex items-center justify-center">
              <div className="text-center p-4 bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl border border-blue-500/30">
                <div className="text-3xl mb-2">🚀</div>
                <div className="text-sm text-blue-300 font-bold">Campaign Status</div>
                <div className="text-lg text-white font-bold">Active</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tasks Section */}
      <Card className="mb-8 bg-gray-800 border-gray-700">
        <CardContent className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">Quest Tasks</h2>
            <Button
              onClick={addNewTask}
              variant="outline"
              disabled={(() => {
                const totalAllocatedPoints = taskForms.reduce((sum, task) => sum + (task.rewardPoints * task.maxCompletions), 0);
                return totalAllocatedPoints >= budgetPoints;
              })()}
              className="text-blue-400 border-blue-600 hover:bg-blue-900/20 disabled:text-gray-500 disabled:border-gray-600 disabled:cursor-not-allowed"
              title={(() => {
                const totalAllocatedPoints = taskForms.reduce((sum, task) => sum + (task.rewardPoints * task.maxCompletions), 0);
                if (totalAllocatedPoints >= budgetPoints) {
                  return "Cannot add more tasks - budget fully allocated";
                }
                return "Add a new task to your campaign";
              })()}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Task
            </Button>
          </div>

          {taskForms.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <Edit className="h-12 w-12 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">No Tasks Yet</h3>
                <p>Add tasks to make your quest interactive and engaging!</p>
              </div>
              <Button 
                onClick={addNewTask} 
                className="mt-4"
                disabled={budgetPoints <= 0}
              >
                Create Your First Task
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {taskForms.map((task, index) => (
                <Card key={index} className="bg-gray-700 border-gray-600">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-lg font-medium text-white">
                        Task {index + 1}
                      </h3>
                      <Button
                        onClick={() => removeTask(index)}
                        variant="ghost"
                        size="sm"
                        className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Task Title *
                        </label>
                        <Input
                          value={task.title}
                          onChange={(e) => updateTask(index, { title: e.target.value })}
                          placeholder="e.g., Follow us on X"
                          className="bg-gray-600 border-gray-500 text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Task Type *
                        </label>
                        <select
                          value={task.type}
                          onChange={(e) => updateTask(index, { type: e.target.value })}
                          className="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded-md text-white"
                        >
                          <option value="visit">Visit Website</option>
                          <option value="signup">Sign Up</option>
                          <option value="follow">Follow Social</option>
                          <option value="share">Share Content</option>
                          <option value="custom">Custom Task</option>
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Instructions *
                        </label>
                        <Textarea
                          value={task.instructionsMd}
                          onChange={(e) => updateTask(index, { instructionsMd: e.target.value })}
                          placeholder="Detailed instructions for completing this task"
                          rows={3}
                          className="bg-gray-600 border-gray-500 text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Reward Points *
                        </label>
                        <Input
                          type="number"
                          value={task.rewardPoints}
                          onChange={(e) => updateTask(index, { rewardPoints: parseInt(e.target.value) || 0 })}
                          min={10}
                          max={500}
                          className={`bg-gray-600 border-gray-500 text-white ${
                            task.rewardPoints < 10 || task.rewardPoints > 500 
                              ? "border-red-500 focus:border-red-400" 
                              : "focus:border-blue-400"
                          }`}
                          placeholder="10-500 points"
                        />
                        {(task.rewardPoints < 10 || task.rewardPoints > 500) && (
                          <p className="text-red-400 text-xs mt-1">
                            Points must be between 10 and 500
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Max Completions
                        </label>
                        <Input
                          type="number"
                          value={task.maxCompletions}
                          onChange={(e) => updateTask(index, { maxCompletions: parseInt(e.target.value) || 1 })}
                          min={1}
                          className={`bg-gray-600 border-gray-500 text-white ${
                            task.maxCompletions < 1 
                              ? "border-red-500 focus:border-red-400" 
                              : "focus:border-blue-400"
                          }`}
                          placeholder="1+ completions"
                        />
                        {task.maxCompletions < 1 && (
                          <p className="text-red-400 text-xs mt-1">
                            Must allow at least 1 completion
                          </p>
                        )}
                      </div>

                      <div className="md:col-span-2">
                      <div className="flex items-center gap-4">
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={task.requiresProof}
                              onChange={(e) => updateTask(index, { requiresProof: e.target.checked })}
                              className="mr-2"
                            />
                            <span className="text-sm text-gray-300">Requires Proof</span>
                          </label>

                          {task.requiresProof && (
                            <select
                              value={task.proofType}
                              onChange={(e) => updateTask(index, { proofType: e.target.value })}
                              className="px-3 py-1 bg-gray-600 border border-gray-500 rounded text-white text-sm"
                            >
                              <option value="screenshot">Screenshot</option>
                              <option value="link">Link</option>
                              <option value="text">Text</option>
                            </select>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSaveCampaign}
          disabled={saving}
          size="lg"
          className="bg-blue-600 hover:bg-blue-700"
        >
          {saving ? "Saving Quest..." : "Save Quest"}
        </Button>
      </div>
      </div>
    </div>
  );
}