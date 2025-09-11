import {
  campaignsService,
  profilesService,
} from "@rocketo/data";
import {
  Button,
  Card,
  CardContent,
  Input,
  Textarea,
} from "@rocketo/ui";
import { ArrowLeft } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

// Quest templates with better UX
const questTemplates = [
  {
    id: 1,
    title: "Sign up for our product",
    description: "Create an account and complete onboarding",
    verification: "simple" as const,
    rewardAmount: 100,
    cashAmount: 10,
    category: "Signup",
    icon: "👤",
    autoVerify: true,
    verificationQuestion: "Have you successfully created an account?"
  },
  {
    id: 2,
    title: "Follow us on Twitter/X",
    description: "Follow our account and engage with our content",
    verification: "simple" as const,
    rewardAmount: 25,
    cashAmount: 2.5,
    category: "Social",
    icon: "🐦",
    autoVerify: true,
    verificationQuestion: "Have you followed our Twitter account?"
  },
  {
    id: 3,
    title: "Join our Discord",
    description: "Join our community and introduce yourself",
    verification: "simple" as const,
    rewardAmount: 30,
    cashAmount: 3,
    category: "Community",
    icon: "💬",
    autoVerify: true,
    verificationQuestion: "Have you joined our Discord server?"
  },
  {
    id: 4,
    title: "Write a product review",
    description: "Try our product and share your honest feedback",
    verification: "link" as const,
    rewardAmount: 150,
    cashAmount: 15,
    category: "Review",
    icon: "⭐",
    autoVerify: false,
    verificationQuestion: "Share the link to your review"
  },
  {
    id: 5,
    title: "Share on social media",
    description: "Post about us on your social media with your thoughts",
    verification: "link" as const,
    rewardAmount: 75,
    cashAmount: 7.5,
    category: "Social",
    icon: "📱",
    autoVerify: false,
    verificationQuestion: "Share the link to your social media post"
  },
  {
    id: 6,
    title: "Subscribe to newsletter",
    description: "Subscribe to our newsletter for updates",
    verification: "simple" as const,
    rewardAmount: 20,
    cashAmount: 2,
    category: "Subscribe",
    icon: "📧",
    autoVerify: true,
    verificationQuestion: "Have you subscribed to our newsletter?"
  },
  {
    id: 7,
    title: "Custom Quest",
    description: "Create your own custom quest",
    verification: "simple" as const,
    rewardAmount: 50,
    cashAmount: 5,
    category: "Custom",
    icon: "✨",
    autoVerify: true,
    verificationQuestion: "Have you completed the task?"
  }
];

export function CreateCampaignPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [questData, setQuestData] = useState({
    title: "",
    description: "",
    rewardType: "points" as "points" | "cash",
    rewardAmount: 50,
    cashAmount: 5, // $5 default
    distributionMethod: "fcfs" as "fcfs" | "lottery" | "equal",
    maxParticipants: 100,
    verification: "simple" as "simple" | "link" | "screenshot" | "text",
    selectedTemplate: null as number | null,
    autoVerify: false
  });
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !questData.title.trim()) {
      alert("Please enter a quest title");
      return;
    }

    if (questData.rewardAmount < 1) {
      alert("Please enter a valid reward amount (minimum 1 point)");
      return;
    }

    if (questData.maxParticipants < 1) {
      alert("Please enter a valid number of participants (minimum 1)");
      return;
    }
  
    setLoading(true);
    try {
      // Get user's startup profile first
      const startupProfile = await profilesService.getStartupByOwner(user.id);
      if (!startupProfile) {
        alert("Please create your startup profile first");
        navigate("/startup/profile/create");
        return;
      }

      // Calculate budget based on reward amount (for internal tracking)
      const totalBudget = questData.rewardAmount * questData.maxParticipants;
      
      // Create a campaign container for this quest
      const campaign = await campaignsService.createCampaign({
        startupId: startupProfile.id,
        title: questData.title,
        summary: questData.description || "Complete this quest to earn points!",
        detailsMd: `${questData.description || "Complete this quest to earn points!"}\n\n**Reward:** ${questData.rewardAmount} points per person\n**Distribution:** First Come First Serve\n**Max Participants:** ${questData.maxParticipants}`,
        budgetPoints: questData.rewardAmount, // Use individual reward amount, not total budget
      });

      // Create the quest task
      await campaignsService.createTask(campaign.id, {
        title: questData.title,
        type: 'custom',
        instructionsMd: questData.description || "Complete this quest to earn rewards",
        rewardPoints: questData.rewardAmount,
        maxCompletions: questData.maxParticipants,
        requiresProof: questData.verification !== "simple",
        proofType: questData.verification === "simple" ? "text" : questData.verification,
        orderIndex: 0,
      });
      
      // Auto-publish the quest
      await campaignsService.publishCampaign(campaign.id);
      
      alert(`🎉 Quest "${questData.title}" created and published successfully!`);
      navigate("/startup");
    } catch (error: any) {
      console.error("❌ Failed to create quest:", error);
      alert(error.message || "Failed to create quest");
    } finally {
      setLoading(false);
    }
  };

      

  const handleTemplateSelect = (templateId: number) => {
    const template = questTemplates.find(t => t.id === templateId);
    if (template) {
      setQuestData(prev => ({
        ...prev,
        title: template.title,
        description: template.description,
        rewardAmount: template.rewardAmount,
        verification: template.verification,
        autoVerify: template.autoVerify,
        selectedTemplate: templateId
      }));
    }
  };

  const updateQuestData = (field: keyof typeof questData, value: any) => {
    setQuestData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="w-full bg-gray-900 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <Button
            variant="outline"
            onClick={() => navigate("/startup")}
            className="mb-4 text-white border-gray-600 hover:bg-gray-700"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <h1 className="text-3xl font-bold text-white">Create New Quest</h1>
          <p className="text-gray-300 mt-1">
            Launch a quest and engage the community
          </p>
        </div>

        {/* Template Selection */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Choose a Template</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {questTemplates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => handleTemplateSelect(template.id)}
                className={`p-4 rounded-xl border text-left transition-all hover:scale-105 ${
                  questData.selectedTemplate === template.id
                    ? 'border-blue-500 bg-blue-900/20 text-blue-300 ring-2 ring-blue-500/20'
                    : 'border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-500 hover:bg-gray-700'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{template.icon}</span>
                  <div>
                    <div className="font-medium">{template.title}</div>
                    <div className="text-xs text-gray-400">{template.category}</div>
                  </div>
                </div>
                <p className="text-sm text-gray-400 mb-3">{template.description}</p>
                <div className="flex justify-between items-center">
                  <span className="text-xs bg-green-600 text-white px-2 py-1 rounded">
                    {template.rewardAmount} pts
                  </span>
                  <span className="text-xs text-gray-500">
                    {template.autoVerify ? "Auto-verify" : "Manual review"}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-8">
            <form onSubmit={handleSubmit}>
              <div className="space-y-8">

                {/* Quest Title */}
                <div>
                  <label className="block text-lg font-semibold text-white mb-2">
                    Quest Title *
                  </label>
                  <Input
                    value={questData.title}
                    onChange={(e) => updateQuestData('title', e.target.value)}
                    placeholder="Enter your quest title"
                    className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 text-lg py-3"
                    required
                  />
                </div>

                {/* Quest Description */}
                <div>
                  <label className="block text-lg font-semibold text-white mb-2">
                    Instructions
                  </label>
                  <Textarea
                    value={questData.description}
                    onChange={(e) => updateQuestData('description', e.target.value)}
                    placeholder="Describe what participants need to do to complete this quest. Be clear and specific!"
                    rows={4}
                    className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                  />
                </div>

                {/* Reward Configuration */}
                <div className="bg-gray-700/50 p-6 rounded-lg border border-gray-600">
                  <h3 className="text-lg font-semibold text-white mb-4">💰 Reward Configuration</h3>
                  
                  {/* Reward Type */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-300 mb-3">Reward Type</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => updateQuestData('rewardType', 'points')}
                        className={`p-3 rounded-lg border text-center transition-all ${
                          questData.rewardType === 'points'
                            ? 'border-green-500 bg-green-900/20 text-green-300'
                            : 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                        }`}
                      >
                        <div className="text-2xl mb-1">🎯</div>
                        <div className="font-medium">Points</div>
                        <div className="text-xs text-gray-400">Virtual currency</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {/* updateQuestData('rewardType', 'cash') */}}
                        className="p-3 rounded-lg border text-center transition-all border-gray-600 bg-gray-700/50 text-gray-500 cursor-not-allowed"
                        disabled
                      >
                        <div className="text-2xl mb-1">💵</div>
                        <div className="font-medium">Cash</div>
                        <div className="text-xs text-yellow-400">Coming Soon</div>
                      </button>
                    </div>
                  </div>

                  {/* Reward Amount */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Points per Person
                      </label>
                      <Input
                        type="number"
                        value={questData.rewardAmount}
                        onChange={(e) => updateQuestData('rewardAmount', parseInt(e.target.value) || 0)}
                        min="1"
                        max="1000"
                        className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Max Participants
                      </label>
                      <Input
                        type="number"
                        value={questData.maxParticipants}
                        onChange={(e) => updateQuestData('maxParticipants', parseInt(e.target.value) || 1)}
                        min="1"
                        max="1000"
                        className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                      />
                    </div>
                  </div>

                  {/* Total Budget Display */}
                  <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3 mb-4">
                    <div className="text-sm text-blue-200">
                      <strong>Total Budget:</strong> {(questData.rewardAmount * questData.maxParticipants).toLocaleString()} points
                    </div>
                  </div>
                </div>

                {/* Distribution Method */}
                <div className="bg-gray-700/50 p-6 rounded-lg border border-gray-600">
                  <h3 className="text-lg font-semibold text-white mb-4">🎲 Distribution Method</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => updateQuestData('distributionMethod', 'fcfs')}
                      className={`p-4 rounded-lg border text-left transition-all ${
                        questData.distributionMethod === 'fcfs'
                          ? 'border-blue-500 bg-blue-900/20 text-blue-300'
                          : 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      <div className="text-xl mb-2">🏃‍♂️</div>
                      <div className="font-medium">First Come First Serve</div>
                      <div className="text-xs text-gray-400 mt-1">Rewards given instantly to first participants</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {/* updateQuestData('distributionMethod', 'lottery') */}}
                      className="p-4 rounded-lg border text-left transition-all border-gray-600 bg-gray-700/50 text-gray-500 cursor-not-allowed"
                      disabled
                    >
                      <div className="text-xl mb-2">🎰</div>
                      <div className="font-medium">Lucky Draw</div>
                      <div className="text-xs text-gray-400 mt-1">Random selection from all participants</div>
                      <div className="text-xs text-yellow-400 mt-1">Coming Soon</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {/* updateQuestData('distributionMethod', 'equal') */}}
                      className="p-4 rounded-lg border text-left transition-all border-gray-600 bg-gray-700/50 text-gray-500 cursor-not-allowed"
                      disabled
                    >
                      <div className="text-xl mb-2">⚖️</div>
                      <div className="font-medium">Equal Distribution</div>
                      <div className="text-xs text-gray-400 mt-1">Rewards split equally among all participants</div>
                      <div className="text-xs text-yellow-400 mt-1">Coming Soon</div>
                    </button>
                  </div>
                </div>

                {/* Verification Method */}
                <div className="bg-gray-700/50 p-6 rounded-lg border border-gray-600">
                  <h3 className="text-lg font-semibold text-white mb-4">✅ Verification Method</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => updateQuestData('verification', 'simple')}
                      className={`p-4 rounded-lg border text-left transition-all ${
                        questData.verification === 'simple'
                          ? 'border-green-500 bg-green-900/20 text-green-300'
                          : 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      <div className="text-xl mb-2">🤝</div>
                      <div className="font-medium">Simple Yes/No</div>
                      <div className="text-xs text-gray-400 mt-1">Ask participants if they completed the task</div>
                      <div className="text-xs text-green-400 mt-1">Instant approval</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateQuestData('verification', 'link')}
                      className={`p-4 rounded-lg border text-left transition-all ${
                        questData.verification === 'link'
                          ? 'border-green-500 bg-green-900/20 text-green-300'
                          : 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      <div className="text-xl mb-2">🔗</div>
                      <div className="font-medium">Link Proof</div>
                      <div className="text-xs text-gray-400 mt-1">Participants provide a link as proof</div>
                      <div className="text-xs text-yellow-400 mt-1">Manual review</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateQuestData('verification', 'screenshot')}
                      className={`p-4 rounded-lg border text-left transition-all ${
                        questData.verification === 'screenshot'
                          ? 'border-green-500 bg-green-900/20 text-green-300'
                          : 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      <div className="text-xl mb-2">📸</div>
                      <div className="font-medium">Screenshot</div>
                      <div className="text-xs text-gray-400 mt-1">Participants upload a screenshot</div>
                      <div className="text-xs text-yellow-400 mt-1">Manual review</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateQuestData('verification', 'text')}
                      className={`p-4 rounded-lg border text-left transition-all ${
                        questData.verification === 'text'
                          ? 'border-green-500 bg-green-900/20 text-green-300'
                          : 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      <div className="text-xl mb-2">📝</div>
                      <div className="font-medium">Text Response</div>
                      <div className="text-xs text-gray-400 mt-1">Participants write a response</div>
                      <div className="text-xs text-yellow-400 mt-1">Manual review</div>
                    </button>
                  </div>
                </div>

                {/* Quest Preview */}
                {questData.title && (
                  <div className="bg-gray-700/50 p-6 rounded-lg border border-gray-600">
                    <h3 className="text-lg font-semibold text-white mb-4">👀 Quest Preview</h3>
                    <div className="bg-gray-800 p-4 rounded-lg border border-gray-600">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-white font-medium">{questData.title}</h4>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-1 rounded text-xs font-medium bg-green-600 text-white">
                            {questData.rewardAmount} points
                          </span>
                        </div>
                      </div>
                      <p className="text-gray-300 text-sm mb-3">
                        {questData.description || "Complete this quest to earn rewards!"}
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span>{questData.maxParticipants} spots available</span>
                        <span>
                          {questData.distributionMethod === 'fcfs' ? 'First Come First Serve' :
                           questData.distributionMethod === 'lottery' ? 'Lucky Draw' : 'Equal Distribution'}
                        </span>
                        <span>
                          {questData.verification === 'simple' ? 'Instant verify' : 'Manual review'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/startup")}
                    className="text-white border-gray-600 hover:bg-gray-700 px-8 py-3"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading || !questData.title.trim()}
                    className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-3 font-semibold text-lg flex-1"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                        Creating Quest...
                      </>
                    ) : (
                      <>
                        🚀 Create & Launch Quest
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
