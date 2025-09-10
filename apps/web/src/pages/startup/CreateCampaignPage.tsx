import {
  campaignsService,
  profilesService,
} from "@rocketo/data";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
} from "@rocketo/ui";
import { ArrowLeft, Plus, Zap } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

// Preset quest templates
const questPresets = [
  {
    title: "Sign up on our website",
    description: "Create an account on our platform and verify your email",
    verification: "link" as const,
    points: 50,
    placeholder: "Share your signup confirmation or profile link"
  },
  {
    title: "Follow us on X (Twitter)",
    description: "Follow our Twitter account and retweet our pinned post",
    verification: "link" as const,
    points: 25,
    placeholder: "Share link to your retweet or follow confirmation"
  },
  {
    title: "Join our Discord server",
    description: "Join our Discord community and introduce yourself",
    verification: "link" as const,
    points: 30,
    placeholder: "Share your Discord username or intro message link"
  },
  {
    title: "Leave a product review",
    description: "Try our product and leave an honest review",
    verification: "link" as const,
    points: 100,
    placeholder: "Share link to your review"
  },
  {
    title: "Share on social media",
    description: "Share our product on your social media with your thoughts",
    verification: "link" as const,
    points: 75,
    placeholder: "Share link to your social media post"
  }
];

export function CreateCampaignPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"campaign" | "quests">("campaign");
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    budgetPoints: 500,
  });
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
  
    console.log("🔍 Current user:", user);
    console.log("🔍 User role:", user.role);
  
    setLoading(true);
    try {
      const campaign = await campaignsService.createCampaign({
        title: formData.title,
        summary: formData.description,
        detailsMd: formData.description,
        budgetPoints: formData.budgetPoints,
        budgetCashCents: 0,
      });
  
      console.log("✅ Campaign created:", campaign);
      alert("Campaign created successfully!");
      navigate("/startup");
    } catch (error: any) {
      console.error("❌ Failed to create campaign:", error);
      alert(error.message || "Failed to create campaign");
    } finally {
      setLoading(false);
    }
  };

      

  const updateFormData = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddPreset = (preset: any) => {
    setSelectedQuests(prev => [...prev, { ...preset, id: Date.now() }]);
  };

  const handleRemoveQuest = (id: number) => {
    setSelectedQuests(prev => prev.filter(q => q.id !== id));
  };

  const handleCreateQuests = async () => {
    if (!campaignId) return;

    setLoading(true);
    try {
      for (const quest of selectedQuests) {
        await campaignsService.createTask(campaignId, {
          title: quest.title,
          type: 'custom',
          instructionsMd: quest.description,
          rewardPoints: quest.points,
          maxCompletions: 100,
          requiresProof: true,
          proofType: quest.verification,
          orderIndex: 0,
        });
      }
      navigate("/startup");
    } catch (error: any) {
      console.error("Failed to create quests:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (step === "quests" && campaignId) {
    return (
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-900 min-h-screen">
        <div className="mb-8">
          <Button
            variant="outline"
            onClick={() => setStep("campaign")}
            className="mb-4 text-white border-gray-600 hover:bg-gray-700"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Campaign Details
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">Add Quests</h1>
              <p className="text-gray-300 mt-1">
                Choose quests for your campaign participants
              </p>
            </div>
            <Button 
              onClick={handleCreateQuests}
              disabled={selectedQuests.length === 0}
              loading={loading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Create Campaign ({selectedQuests.length} quests)
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Quest Presets */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-4">Choose Quest Templates</h2>
            <div className="space-y-3">
              {questPresets.map((preset, index) => (
                <Card key={index} className="bg-gray-800 border-gray-700">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-white">{preset.title}</h3>
                        <p className="text-sm text-gray-300 mt-1">{preset.description}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded">
                            {preset.points} points
                          </span>
                          <span className="text-xs text-gray-400">
                            {preset.verification} verification
                          </span>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleAddPreset(preset)}
                        className="ml-3 bg-emerald-600 hover:bg-emerald-700"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Selected Quests */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-4">
              Selected Quests ({selectedQuests.length})
            </h2>
            {selectedQuests.length === 0 ? (
              <Card className="bg-gray-800 border-gray-700">
                <CardContent className="p-8 text-center">
                  <Zap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-300">No quests selected yet</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Choose quest templates from the left to add them here
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {selectedQuests.map((quest) => (
                  <Card key={quest.id} className="bg-gray-800 border-gray-700">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-medium text-white">{quest.title}</h3>
                          <p className="text-sm text-gray-300 mt-1">{quest.description}</p>
                          <div className="text-xs bg-blue-600 text-white px-2 py-1 rounded inline-block mt-2">
                            {quest.points} points
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRemoveQuest(quest.id)}
                          className="ml-3 text-red-400 border-red-400 hover:bg-red-400 hover:text-white"
                        >
                          Remove
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 bg-gray-900 min-h-screen">
      <div className="mb-8">
        <Button
          variant="outline"
          onClick={() => navigate("/startup")}
          className="mb-4 text-white border-gray-600 hover:bg-gray-700"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <h1 className="text-3xl font-bold text-white">Create New Campaign</h1>
        <p className="text-gray-300 mt-1">
          Launch your growth campaign and engage the community
        </p>
      </div>
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-8">
        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Campaign Title *
                </label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter your campaign title"
                  className="bg-gray-700 border-gray-600 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Campaign Description *
                </label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe what participants need to do to complete this campaign. Be clear and specific!"
                  rows={4}
                  className="bg-gray-700 border-gray-600 text-white"
                  required
                />
                <p className="text-sm text-gray-400 mt-1">
                  This will be shown to community members. Make it clear and actionable!
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Points Budget *
                </label>
                <Input
                  type="number"
                  value={formData.budgetPoints}
                  onChange={(e) => setFormData(prev => ({ ...prev, budgetPoints: parseInt(e.target.value) || 0 }))}
                  min={100}
                  max={5000}
                  className="bg-gray-700 border-gray-600 text-white"
                  required
                />
                <p className="text-sm text-gray-400 mt-1">
                  Total points available for all tasks (100-5000)
                </p>
              </div>

              <div className="flex gap-4">
                <Button 
                  type="button"
                  variant="outline" 
                  onClick={() => navigate("/startup")}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  loading={loading} 
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  Create Campaign
                </Button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Points Budget *
              </label>
              <Input
                type="number"
                value={formData.budgetPoints}
                onChange={(e) =>
                  updateFormData("budgetPoints", parseInt(e.target.value))
                }
                required
                min="50"
                max="500"
                className="bg-gray-700 border-gray-600 text-white"
              />
              <p className="text-xs text-gray-400 mt-1">
                Trial cap: 500 pts max (subscribe to increase)
              </p>
            </div>

            <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
              <h4 className="font-medium text-blue-300 mb-2">Next Steps</h4>
              <p className="text-blue-200 text-sm">
                After creating your campaign, you'll choose quest templates to engage your community.
              </p>
            </div>

            <div className="flex gap-3 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/startup")}
                className="flex-1 text-white border-gray-600 hover:bg-gray-700"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                loading={loading} 
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
               Create Campaign
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
