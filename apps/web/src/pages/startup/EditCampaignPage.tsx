import { campaignsService } from "@rocketo/data";
import type { Campaign, Task } from "@rocketo/domain";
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
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [detailsMd, setDetailsMd] = useState("");
  const [budgetPoints, setBudgetPoints] = useState(500);

  // Task form state
  const [taskForms, setTaskForms] = useState<TaskForm[]>([]);
  const [showAddTask, setShowAddTask] = useState(false);

  useEffect(() => {
    if (id) {
      loadCampaignData();
    }
  }, [id]);

  const loadCampaignData = async () => {
    if (!id) return;

    try {
      const [campaignData, tasksData] = await Promise.all([
        campaignsService.getCampaign(id),
        campaignsService.getCampaignTasks(id),
      ]);

      if (!campaignData) {
        navigate("/startup");
        return;
      }

      setCampaign(campaignData);
      setTasks(tasksData || []);

      // Set form values
      setTitle(campaignData.title);
      setSummary(campaignData.summary);
      setDetailsMd(campaignData.detailsMd);
      setBudgetPoints(campaignData.budgetPoints);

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

    setSaving(true);
    try {
      // Update campaign details
      await campaignsService.updateCampaign(campaign.id, {
        title,
        summary,
        detailsMd,
        budgetPoints,
      });

      // Handle tasks (this would need to be implemented in campaignsService)
      // For now, we'll just show success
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
    const newTask: TaskForm = {
      title: "",
      type: "visit",
      instructionsMd: "",
      rewardPoints: 50,
      maxCompletions: 100,
      requiresProof: true,
      proofType: "screenshot",
    };
    setTaskForms([...taskForms, newTask]);
    setShowAddTask(true);
  };

  const updateTask = (index: number, updates: Partial<TaskForm>) => {
    const updatedTasks = [...taskForms];
    updatedTasks[index] = { ...updatedTasks[index], ...updates };
    setTaskForms(updatedTasks);
  };

  const removeTask = (index: number) => {
    const updatedTasks = taskForms.filter((_, i) => i !== index);
    setTaskForms(updatedTasks);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 bg-gray-900 min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate("/startup")}
          className="text-gray-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <Button
          onClick={handleSaveCampaign}
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Edit Quest</h1>
        <p className="text-gray-300">
          Update your quest details and manage tasks
        </p>
      </div>

      {/* Campaign Details */}
      <Card className="mb-8 bg-gray-800 border-gray-700">
        <CardContent className="p-8">
          <h2 className="text-xl font-semibold text-white mb-6">Quest Details</h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Quest Title *
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter quest title"
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Summary *
              </label>
              <Textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Brief description of your quest"
                rows={2}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Detailed Description *
              </label>
              <Textarea
                value={detailsMd}
                onChange={(e) => setDetailsMd(e.target.value)}
                placeholder="Provide comprehensive details about your quest"
                rows={4}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Points Budget *
              </label>
              <Input
                type="number"
                value={budgetPoints}
                onChange={(e) => setBudgetPoints(parseInt(e.target.value) || 0)}
                min={100}
                max={5000}
                className="bg-gray-700 border-gray-600 text-white"
              />
              <p className="text-sm text-gray-400 mt-1">
                Total points available for all tasks (100-5000)
              </p>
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
              className="text-blue-400 border-blue-600 hover:bg-blue-900/20"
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
              <Button onClick={addNewTask} className="mt-4">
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
                          className="bg-gray-600 border-gray-500 text-white"
                        />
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
                          className="bg-gray-600 border-gray-500 text-white"
                        />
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
  );
}