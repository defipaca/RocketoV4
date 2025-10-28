/** @format */

import { campaignsService } from "@rocketo/data";
import type { Campaign } from "@rocketo/domain";
import { Card, CardContent, Input, Textarea, useNotificationContext } from "@rocketo/ui";
import {
  ArrowLeft,
  CheckCircle,
  DollarSign,
  Edit,
  FileText,
  Plus,
  Rocket,
  Save,
  Target,
  Trash2,
} from "lucide-react";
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
  const { showSuccess, showError } = useNotificationContext();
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
      console.log(
        "  - Budget points from campaign:",
        campaignData.budgetPoints
      );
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
      const taskForms =
        tasksData?.map((task) => ({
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
      showError('Validation Error', "Please enter a campaign title.");
      return;
    }

    if (!summary.trim()) {
      showError('Validation Error', "Please enter a campaign summary.");
      return;
    }

    if (budgetPoints < 100 || budgetPoints > 5000) {
      showError('Validation Error', "Budget must be between 100 and 5000 points.");
      return;
    }

    // Validate tasks
    for (let i = 0; i < taskForms.length; i++) {
      const task = taskForms[i];
      if (!task.title.trim()) {
        showError('Validation Error', `Please enter a title for Task ${i + 1}.`);
        return;
      }
      if (!task.instructionsMd.trim()) {
        showError('Validation Error', `Please enter instructions for Task ${i + 1}.`);
        return;
      }
      if (task.rewardPoints < 10 || task.rewardPoints > 500) {
        showError('Validation Error', `Task ${i + 1} reward points must be between 10 and 500.`);
        return;
      }
      if (task.maxCompletions < 1) {
        showError('Validation Error', `Task ${i + 1} max completions must be at least 1.`);
        return;
      }
    }

    // Validate that total task points don't exceed budget
    const totalAllocatedPoints = taskForms.reduce(
      (sum, task) => sum + task.rewardPoints * task.maxCompletions,
      0
    );
    if (totalAllocatedPoints > budgetPoints) {
      showError('Budget Exceeded', `Cannot save: Total task points (${totalAllocatedPoints.toLocaleString()}) exceed your budget (${budgetPoints.toLocaleString()} points). Please reduce task points or increase your budget.`);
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
      const existingTasks = await campaignsService.getCampaignTasks(
        campaign.id
      );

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
      const currentTaskIds = taskForms.filter((t) => t.id).map((t) => t.id);
      const tasksToDelete =
        existingTasks?.filter((task) => !currentTaskIds.includes(task.id)) ||
        [];

      for (const task of tasksToDelete) {
        await campaignsService.deleteTask(task.id);
      }

      showSuccess('Campaign Updated', 'Campaign updated successfully!');
      navigate("/startup");
    } catch (error: any) {
      console.error("Failed to update campaign:", error);
      showError('Update Failed', 'Failed to update campaign: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const addNewTask = () => {
    // Calculate total points already allocated to tasks
    const totalAllocatedPoints = taskForms.reduce(
      (sum, task) => sum + task.rewardPoints * task.maxCompletions,
      0
    );
    const remainingPoints = budgetPoints - totalAllocatedPoints;

    if (remainingPoints <= 0) {
      showError('Budget Limit', `Cannot add more tasks. You have ${budgetPoints} points budget and have already allocated ${totalAllocatedPoints} points to existing tasks.`);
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
      showSuccess('Campaign Deleted', 'Campaign deleted successfully!');
      navigate("/startup");
    } catch (error: any) {
      console.error("Failed to delete campaign:", error);
      showError('Delete Failed', 'Failed to delete campaign: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div
        className="relative w-full min-h-screen px-4 py-8"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.08,
            }}
          ></div>
          <div
            className="absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.06,
              animationDelay: "1s",
            }}
          ></div>
        </div>

        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div
              className="w-12 h-12 mx-auto mb-4 border-4 rounded-full animate-spin border-t-transparent"
              style={{ borderColor: "#83EFAA" }}
            ></div>
            <p className="text-gray-400">Loading campaign...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full min-h-screen px-4 py-8 mx-auto sm:px-6 lg:px-8"
      style={{ backgroundColor: "#0B0B0B" }}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.08,
          }}
        ></div>
        <div
          className="absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.06,
            animationDelay: "1s",
          }}
        ></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="flex flex-col gap-4 mb-8 sm:flex-row sm:items-center sm:justify-between">
          <button
            onClick={() => navigate("/startup")}
            className="inline-flex items-center px-4 py-2 text-sm font-semibold transition-all duration-200 border rounded-lg group"
            style={{
              color: "#83EFAA",
              borderColor: "rgba(0, 255, 136, 0.3)",
              backgroundColor: "rgba(0, 255, 136, 0.05)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
              e.currentTarget.style.backgroundColor = "rgba(0, 255, 136, 0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.3)";
              e.currentTarget.style.backgroundColor = "rgba(0, 255, 136, 0.05)";
            }}
          >
            <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
            Back to Dashboard
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDeleteCampaign}
              disabled={saving}
              className="inline-flex items-center px-4 py-2 font-semibold transition-all duration-200 border rounded-lg group"
              style={{
                color: saving ? "#9ca3af" : "#f87171",
                borderColor: saving
                  ? "rgba(60, 60, 60, 0.5)"
                  : "rgba(248, 113, 113, 0.3)",
                backgroundColor: saving
                  ? "rgba(17, 17, 17, 0.8)"
                  : "rgba(248, 113, 113, 0.05)",
                cursor: saving ? "not-allowed" : "pointer",
              }}
              onMouseEnter={(e) => {
                if (!saving) {
                  e.currentTarget.style.borderColor =
                    "rgba(248, 113, 113, 0.5)";
                  e.currentTarget.style.backgroundColor =
                    "rgba(248, 113, 113, 0.1)";
                }
              }}
              onMouseLeave={(e) => {
                if (!saving) {
                  e.currentTarget.style.borderColor =
                    "rgba(248, 113, 113, 0.3)";
                  e.currentTarget.style.backgroundColor =
                    "rgba(248, 113, 113, 0.05)";
                }
              }}
            >
              <Trash2 className="w-4 h-4 mr-2 transition-transform group-hover:scale-110" />
              Delete Campaign
            </button>

            <button
              onClick={handleSaveCampaign}
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 font-bold transition-all duration-200 rounded-lg"
              style={{
                background: saving
                  ? "rgba(0, 255, 136, 0.5)"
                  : "linear-gradient(135deg, #83EFAA, #83EFAA)",
                color: "#000",
                boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                cursor: saving ? "not-allowed" : "pointer",
              }}
              onMouseEnter={(e) => {
                if (!saving) {
                  e.currentTarget.style.boxShadow =
                    "0 4px 20px rgba(0, 255, 136, 0.5)";
                  e.currentTarget.style.transform = "scale(1.05)";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 2px 10px rgba(0, 255, 136, 0.3)";
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-black rounded-full animate-spin border-t-transparent"></div>
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mb-8 text-center">
          <h1 className="flex items-center justify-center gap-3 mb-4 text-3xl font-black text-transparent lg:text-4xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
            <Edit className="w-8 h-8" style={{ color: "#83EFAA" }} />
            Edit Campaign
          </h1>
          <p className="max-w-xl mx-auto text-lg text-gray-300">
            Update your campaign details and manage tasks
          </p>
        </div>

        {/* Campaign Details */}
        <Card className="mb-8 overflow-hidden border rounded-2xl">
          <CardContent className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div
                className="flex items-center justify-center w-12 h-12 rounded-xl"
                style={{
                  background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                }}
              >
                <Target className="w-6 h-6 text-black" />
              </div>
              <div>
                <h2 className="text-xl font-bold" style={{ color: "#83EFAA" }}>
                  Campaign Details
                </h2>
                <p className="text-sm text-gray-300">
                  Configure your campaign information
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="md:col-span-2">
                <label
                  className="flex items-center gap-2 mb-2 text-sm font-bold"
                  style={{ color: "#83EFAA" }}
                >
                  <FileText className="w-4 h-4" /> Campaign Title *
                </label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Follow us on X for exclusive updates"
                  className={`bg-gray-700/80 text-white placeholder-gray-400 transition-all duration-300 ${
                    !title.trim()
                      ? "border-red-500/50 focus:border-red-400"
                      : ""
                  }`}
                  style={{
                    borderColor: !title.trim()
                      ? undefined
                      : "rgba(0, 255, 136, 0.3)",
                  }}
                />
                {!title.trim() && (
                  <p className="mt-1 text-xs text-red-400">
                    Campaign title is required
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label
                  className="flex items-center gap-2 mb-2 text-sm font-bold"
                  style={{ color: "#83EFAA" }}
                >
                  <FileText className="w-4 h-4" /> Campaign Summary *
                </label>
                <Textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Brief, engaging description that attracts community members..."
                  rows={2}
                  className={`bg-gray-700/80 text-white placeholder-gray-400 transition-all duration-300 ${
                    !summary.trim()
                      ? "border-red-500/50 focus:border-red-400"
                      : ""
                  }`}
                  style={{
                    borderColor: !summary.trim()
                      ? undefined
                      : "rgba(0, 255, 136, 0.3)",
                  }}
                />
                {!summary.trim() && (
                  <p className="mt-1 text-xs text-red-400">
                    Campaign summary is required
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label
                  className="flex items-center gap-2 mb-2 text-sm font-bold"
                  style={{ color: "#83EFAA" }}
                >
                  <FileText className="w-4 h-4" /> Campaign Details *
                </label>
                <Textarea
                  value={detailsMd}
                  onChange={(e) => setDetailsMd(e.target.value)}
                  placeholder="Provide comprehensive campaign details, requirements, and what community members need to do..."
                  rows={4}
                  className="text-white placeholder-gray-400 transition-all duration-300 bg-gray-700/80"
                  style={{
                    borderColor: "rgba(0, 255, 136, 0.3)",
                  }}
                />
              </div>

              <div>
                <label
                  className="flex items-center gap-2 mb-2 text-sm font-bold"
                  style={{ color: "#83EFAA" }}
                >
                  <DollarSign className="w-4 h-4" /> Points Budget *
                </label>
                <Input
                  type="number"
                  value={budgetPoints}
                  onChange={(e) =>
                    setBudgetPoints(parseInt(e.target.value) || 0)
                  }
                  min={100}
                  max={5000}
                  className="text-white transition-all duration-300 bg-gray-700/80 border-yellow-500/50 focus:border-yellow-400"
                />
                <div className="p-3 mt-2 border rounded-lg bg-yellow-900/30 border-yellow-500/30">
                  <p className="text-sm font-medium text-yellow-200">
                    💰 Total points pool: {budgetPoints.toLocaleString()} points
                    (100-5000 range)
                  </p>
                  {(() => {
                    const totalAllocatedPoints = taskForms.reduce(
                      (sum, task) =>
                        sum + task.rewardPoints * task.maxCompletions,
                      0
                    );
                    const remainingPoints = budgetPoints - totalAllocatedPoints;
                    const isOverBudget = totalAllocatedPoints > budgetPoints;
                    const usagePercentage =
                      budgetPoints > 0
                        ? (totalAllocatedPoints / budgetPoints) * 100
                        : 0;

                    return (
                      <div className="mt-2">
                        {/* Progress Bar */}
                        <div className="mb-2">
                          <div className="flex justify-between mb-1 text-xs">
                            <span className="text-gray-300">Budget Usage</span>
                            <span
                              className={
                                isOverBudget
                                  ? "text-red-400 font-bold"
                                  : "text-green-400"
                              }
                            >
                              {usagePercentage.toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full h-2 bg-gray-700 rounded-full">
                            <div
                              className={`h-2 rounded-full transition-all duration-300 ${
                                isOverBudget
                                  ? "bg-gradient-to-r from-red-500 to-red-600"
                                  : usagePercentage > 80
                                  ? "bg-gradient-to-r from-yellow-500 to-orange-500"
                                  : "bg-gradient-to-r from-green-500 to-emerald-500"
                              }`}
                              style={{
                                width: `${Math.min(usagePercentage, 100)}%`,
                              }}
                            ></div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="flex justify-between">
                            <span className="text-gray-300">Allocated:</span>
                            <span
                              className={
                                isOverBudget
                                  ? "text-red-400 font-bold"
                                  : "text-green-400"
                              }
                            >
                              {totalAllocatedPoints.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">Remaining:</span>
                            <span
                              className={
                                remainingPoints < 0
                                  ? "text-red-400 font-bold"
                                  : "text-blue-400"
                              }
                            >
                              {remainingPoints.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {isOverBudget && (
                          <div className="p-2 mt-2 text-xs border rounded bg-red-900/30 border-red-500/50">
                            <p className="font-bold text-red-400">
                              ⚠️ Over budget by{" "}
                              {Math.abs(remainingPoints).toLocaleString()}{" "}
                              points!
                            </p>
                            <p className="mt-1 text-red-300">
                              Reduce task points or increase budget to save.
                            </p>
                          </div>
                        )}

                        {!isOverBudget && remainingPoints === 0 && (
                          <div className="p-2 mt-2 text-xs border rounded border-yellow-500/50 bg-yellow-900/30">
                            <p className="font-bold text-yellow-400">
                              <CheckCircle className="inline w-3 h-3 mr-1" />{" "}
                              Budget fully allocated
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="flex items-center justify-center">
                <div
                  className="p-4 text-center border rounded-xl"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(0, 170, 255, 0.1))",
                    borderColor: "rgba(0, 255, 136, 0.3)",
                  }}
                >
                  <Rocket
                    className="w-8 h-8 mx-auto mb-2"
                    style={{ color: "#83EFAA" }}
                  />
                  <div
                    className="text-sm font-bold"
                    style={{ color: "#83EFAA" }}
                  >
                    Campaign Status
                  </div>
                  <div className="text-lg font-bold text-white">Active</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tasks Section */}
        <Card className="mb-8 overflow-hidden border rounded-2xl">
          <CardContent className="p-8">
            <div className="flex items-center justify-between mb-6">
              <h2
                className="text-xl font-semibold"
                style={{ color: "#83EFAA" }}
              >
                Quest Tasks
              </h2>
              <button
                onClick={addNewTask}
                disabled={(() => {
                  const totalAllocatedPoints = taskForms.reduce(
                    (sum, task) =>
                      sum + task.rewardPoints * task.maxCompletions,
                    0
                  );
                  return totalAllocatedPoints >= budgetPoints;
                })()}
                className="inline-flex items-center px-4 py-2 font-semibold transition-all duration-200 border rounded-lg"
                style={{
                  color: (() => {
                    const totalAllocatedPoints = taskForms.reduce(
                      (sum, task) =>
                        sum + task.rewardPoints * task.maxCompletions,
                      0
                    );
                    return totalAllocatedPoints >= budgetPoints
                      ? "#9ca3af"
                      : "#83EFAA";
                  })(),
                  borderColor: (() => {
                    const totalAllocatedPoints = taskForms.reduce(
                      (sum, task) =>
                        sum + task.rewardPoints * task.maxCompletions,
                      0
                    );
                    return totalAllocatedPoints >= budgetPoints
                      ? "rgba(60, 60, 60, 0.5)"
                      : "rgba(0, 255, 136, 0.3)";
                  })(),
                  backgroundColor: (() => {
                    const totalAllocatedPoints = taskForms.reduce(
                      (sum, task) =>
                        sum + task.rewardPoints * task.maxCompletions,
                      0
                    );
                    return totalAllocatedPoints >= budgetPoints
                      ? "rgba(17, 17, 17, 0.8)"
                      : "rgba(0, 255, 136, 0.05)";
                  })(),
                  cursor: (() => {
                    const totalAllocatedPoints = taskForms.reduce(
                      (sum, task) =>
                        sum + task.rewardPoints * task.maxCompletions,
                      0
                    );
                    return totalAllocatedPoints >= budgetPoints
                      ? "not-allowed"
                      : "pointer";
                  })(),
                }}
                title={(() => {
                  const totalAllocatedPoints = taskForms.reduce(
                    (sum, task) =>
                      sum + task.rewardPoints * task.maxCompletions,
                    0
                  );
                  if (totalAllocatedPoints >= budgetPoints) {
                    return "Cannot add more tasks - budget fully allocated";
                  }
                  return "Add a new task to your campaign";
                })()}
                onMouseEnter={(e) => {
                  const totalAllocatedPoints = taskForms.reduce(
                    (sum, task) =>
                      sum + task.rewardPoints * task.maxCompletions,
                    0
                  );
                  if (totalAllocatedPoints < budgetPoints) {
                    e.currentTarget.style.borderColor =
                      "rgba(0, 255, 136, 0.5)";
                    e.currentTarget.style.backgroundColor =
                      "rgba(0, 255, 136, 0.1)";
                  }
                }}
                onMouseLeave={(e) => {
                  const totalAllocatedPoints = taskForms.reduce(
                    (sum, task) =>
                      sum + task.rewardPoints * task.maxCompletions,
                    0
                  );
                  if (totalAllocatedPoints < budgetPoints) {
                    e.currentTarget.style.borderColor =
                      "rgba(0, 255, 136, 0.3)";
                    e.currentTarget.style.backgroundColor =
                      "rgba(0, 255, 136, 0.05)";
                  }
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Task
              </button>
            </div>

            {taskForms.length === 0 ? (
              <div className="py-12 text-center">
                <div className="mb-4 text-gray-400">
                  <Edit
                    className="w-12 h-12 mx-auto mb-4"
                    style={{ color: "#83EFAA" }}
                  />
                  <h3 className="mb-2 text-lg font-semibold text-white">
                    No Tasks Yet
                  </h3>
                  <p>Add tasks to make your quest interactive and engaging!</p>
                </div>
                <button
                  onClick={addNewTask}
                  disabled={budgetPoints <= 0}
                  className="px-6 py-2 mt-4 font-semibold transition-all duration-200 rounded-lg"
                  style={{
                    background:
                      budgetPoints <= 0
                        ? "rgba(0, 255, 136, 0.5)"
                        : "linear-gradient(135deg, #83EFAA, #83EFAA)",
                    color: "#000",
                    boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                    cursor: budgetPoints <= 0 ? "not-allowed" : "pointer",
                  }}
                  onMouseEnter={(e) => {
                    if (budgetPoints > 0) {
                      e.currentTarget.style.boxShadow =
                        "0 4px 20px rgba(0, 255, 136, 0.5)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow =
                      "0 2px 10px rgba(0, 255, 136, 0.3)";
                  }}
                >
                  Create Your First Task
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {taskForms.map((task, index) => (
                  <Card
                    key={index}
                    className="overflow-hidden border rounded-xl"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="text-lg font-medium text-white">
                          Task {index + 1}
                        </h3>
                        <button
                          onClick={() => removeTask(index)}
                          className="text-red-400 transition-all duration-200 hover:text-red-300"
                          style={{
                            padding: "0.5rem",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor =
                              "rgba(239, 68, 68, 0.1)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor =
                              "transparent";
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Task Title *
                          </label>
                          <Input
                            value={task.title}
                            onChange={(e) =>
                              updateTask(index, { title: e.target.value })
                            }
                            placeholder="e.g., Follow us on X"
                            className="text-white bg-gray-600 border-gray-500"
                          />
                        </div>

                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Task Type *
                          </label>
                          <select
                            value={task.type}
                            onChange={(e) =>
                              updateTask(index, { type: e.target.value })
                            }
                            className="w-full px-3 py-2 text-white bg-gray-600 border border-gray-500 rounded-md"
                          >
                            <option value="visit">Visit Website</option>
                            <option value="signup">Sign Up</option>
                            <option value="follow">Follow Social</option>
                            <option value="share">Share Content</option>
                            <option value="custom">Custom Task</option>
                          </select>
                        </div>

                        <div className="md:col-span-2">
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Instructions *
                          </label>
                          <Textarea
                            value={task.instructionsMd}
                            onChange={(e) =>
                              updateTask(index, {
                                instructionsMd: e.target.value,
                              })
                            }
                            placeholder="Detailed instructions for completing this task"
                            rows={3}
                            className="text-white bg-gray-600 border-gray-500"
                          />
                        </div>

                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Reward Points *
                          </label>
                          <Input
                            type="number"
                            value={task.rewardPoints}
                            onChange={(e) =>
                              updateTask(index, {
                                rewardPoints: parseInt(e.target.value) || 0,
                              })
                            }
                            min={10}
                            max={500}
                            className={`bg-gray-600 border-gray-500 text-white ${
                              task.rewardPoints < 10 || task.rewardPoints > 500
                                ? "border-red-500 focus:border-red-400"
                                : "focus:border-blue-400"
                            }`}
                            placeholder="10-500 points"
                          />
                          {(task.rewardPoints < 10 ||
                            task.rewardPoints > 500) && (
                            <p className="mt-1 text-xs text-red-400">
                              Points must be between 10 and 500
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Max Completions
                          </label>
                          <Input
                            type="number"
                            value={task.maxCompletions}
                            onChange={(e) =>
                              updateTask(index, {
                                maxCompletions: parseInt(e.target.value) || 1,
                              })
                            }
                            min={1}
                            className={`bg-gray-600 border-gray-500 text-white ${
                              task.maxCompletions < 1
                                ? "border-red-500 focus:border-red-400"
                                : "focus:border-blue-400"
                            }`}
                            placeholder="1+ completions"
                          />
                          {task.maxCompletions < 1 && (
                            <p className="mt-1 text-xs text-red-400">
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
                                onChange={(e) =>
                                  updateTask(index, {
                                    requiresProof: e.target.checked,
                                  })
                                }
                                className="mr-2"
                              />
                              <span className="text-sm text-gray-300">
                                Requires Proof
                              </span>
                            </label>

                            {task.requiresProof && (
                              <select
                                value={task.proofType}
                                onChange={(e) =>
                                  updateTask(index, {
                                    proofType: e.target.value,
                                  })
                                }
                                className="px-3 py-1 text-sm text-white bg-gray-600 border border-gray-500 rounded"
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
          <button
            onClick={handleSaveCampaign}
            disabled={saving}
            className="inline-flex items-center gap-2 px-8 py-3 text-lg font-bold transition-all duration-200 rounded-lg"
            style={{
              background: saving
                ? "rgba(0, 255, 136, 0.5)"
                : "linear-gradient(135deg, #83EFAA, #83EFAA)",
              color: "#000",
              boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
              cursor: saving ? "not-allowed" : "pointer",
            }}
            onMouseEnter={(e) => {
              if (!saving) {
                e.currentTarget.style.boxShadow =
                  "0 4px 20px rgba(0, 255, 136, 0.5)";
                e.currentTarget.style.transform = "scale(1.05)";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow =
                "0 2px 10px rgba(0, 255, 136, 0.3)";
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            {saving ? (
              <>
                <div className="w-5 h-5 border-2 border-black rounded-full animate-spin border-t-transparent"></div>
                Saving Quest...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Quest
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
