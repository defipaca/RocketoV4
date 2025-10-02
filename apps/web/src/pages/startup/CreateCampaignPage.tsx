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
  QuestRequirementStep,
} from "@rocketo/ui";
import { ArrowLeft } from "lucide-react";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import type { CampaignEligibility, AvailableQuest } from "@rocketo/domain";

// Quest templates with better UX
const questTemplates = [
  {
    id: 1,
    title: "Sign up for our product",
    description: "Create an account and complete onboarding",
    verification: "simple" as const,
    rewardAmount: 50,
    cashAmount: 10,
    category: "Signup",
    icon: "👤",
    autoVerify: true,
    verificationQuestion: "Have you successfully created an account?"
  },
  {
    id: 2,
    title: "Follow us on Twitter/X",
    description: "Follow our Twitter/X account to stay updated with our latest news and updates",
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
    rewardAmount: 75,
    cashAmount: 15,
    category: "Review",
    icon: "⭐",
    autoVerify: false,
    verificationQuestion: "Share the link to your review"
  },
  {
    id: 5,
    title: "Share on social media",
    description: "Post about us on your social media and tag us to help spread the word",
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
    title: "Visit our website",
    description: "Check out our website and explore our content",
    verification: "simple" as const,
    rewardAmount: 30,
    cashAmount: 3,
    category: "Website",
    icon: "🌐",
    autoVerify: true,
    verificationQuestion: "Have you visited our website?"
  },
  {
    id: 7,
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
    id: 8,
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
  console.log("🚀 CreateCampaignPage: Component function called!");
  
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [questEligibility, setQuestEligibility] = useState<CampaignEligibility | null>(null);
  const [availableQuests, setAvailableQuests] = useState<AvailableQuest[]>([]);
  const [eligibilityLoading, setEligibilityLoading] = useState(true);
  const [showQuestRequirement, setShowQuestRequirement] = useState(false);
  const [questData, setQuestData] = useState({
    title: "",
    description: "",
    rewardType: "points" as "points" | "cash" | "custom" | "both",
    rewardAmount: 25, // Reduced from 50 to stay within trial limits
    cashAmount: 5, // $5 default
    distributionMethod: "fcfs" as "fcfs" | "lottery" | "equal",
    maxParticipants: 20, // Reduced from 100 to stay within trial limits (25 * 20 = 500)
    verification: "simple" as "simple" | "link" | "screenshot" | "text",
    selectedTemplate: null as number | null,
    autoVerify: false,
    // Template-specific details
    productUrl: "",
    twitterHandle: "",
    discordInvite: "",
    newsletterUrl: "",
    customInstructions: "",
    // Custom rewards
    customRewardTitle: "",
    customRewardDescription: "",
    collectEmail: false,
    // Dual rewards
    enablePoints: true,
    enableCustomReward: false
  });

  // Check quest eligibility on component mount
  useEffect(() => {
    const checkEligibility = async () => {
      if (!user) return;
      
      try {
        setEligibilityLoading(true);
        console.log("🔍 Checking quest eligibility for user:", user.id);
        
        const [eligibility, quests] = await Promise.all([
          campaignsService.validateCampaignCreationEligibility(user.id),
          campaignsService.getAvailableQuestsForNewUser(user.id)
        ]);
        
        console.log("📊 Quest eligibility result:", eligibility);
        console.log("🎯 Available quests:", quests);
        console.log("🔍 Quest details:", {
          questCount: quests.length,
          eligibility: eligibility.isEligible,
          completedQuests: eligibility.questCompletion.completedQuestsCount
        });
        
        setQuestEligibility(eligibility);
        setAvailableQuests(quests);
        
        // Show quest requirement step if user is not eligible
        if (!eligibility.isEligible) {
          setShowQuestRequirement(true);
        }
      } catch (error) {
        console.error("❌ Failed to check quest eligibility:", error);
        // On error, allow campaign creation (graceful degradation)
        setQuestEligibility({
          userId: user.id,
          userRole: user.role || 'unknown',
          questCompletion: {
            hasCompletedQuests: false,
            completedQuestsCount: 0,
            totalQuestsAttempted: 0,
            questDetails: [],
            canCreateCampaigns: true // Allow on error
          },
          isEligible: true,
          requirementMessage: 'Quest eligibility check failed. Proceeding with campaign creation.'
        });
      } finally {
        setEligibilityLoading(false);
      }
    };

    checkEligibility();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !questData.title.trim()) {
      alert("Please enter a quest title");
      return;
    }

    if (questData.rewardType === 'custom' || questData.rewardType === 'both') {
      if (!questData.customRewardTitle.trim()) {
        alert("Please enter a custom reward title");
        return;
      }
      if (!questData.customRewardDescription.trim()) {
        alert("Please enter a custom reward description");
        return;
      }
    }
    
    if (questData.rewardType === 'points' || questData.rewardType === 'both') {
      if (questData.rewardAmount < 1) {
        alert("Please enter a valid reward amount (minimum 1 point)");
        return;
      }

      if (questData.maxParticipants < 1) {
        alert("Please enter a valid number of participants (minimum 1)");
        return;
      }

      // Check trial limit
      const totalBudget = questData.rewardAmount * questData.maxParticipants;
      if (totalBudget > 500) {
        alert(`Total budget (${totalBudget.toLocaleString()} points) exceeds trial limit of 500 points. Please reduce the points per person or max participants.`);
        return;
      }
    }
  
    setLoading(true);
    try {
      // Get user's startup profile first
      console.log("🔍 Looking for startup profile for user ID:", user.id);
      const startupProfile = await profilesService.getStartupByOwner(user.id);
      console.log("📋 Startup profile result:", startupProfile);
      
      if (!startupProfile) {
        console.log("❌ No startup profile found for user:", user.id);
        alert("Please create your project profile first");
        navigate("/startup/profile/create");
        return;
      }
      
      console.log("✅ Startup profile found:", startupProfile);

      // Calculate budget based on reward amount (for internal tracking)
      const totalBudget = questData.rewardAmount * questData.maxParticipants;
      
      // For trial users, limit total budget to 500 points
      const maxTrialBudget = 500;
      if (totalBudget > maxTrialBudget) {
        alert(`Trial limit: Your total budget (${totalBudget} points) exceeds the trial limit of ${maxTrialBudget} points. Please reduce either the reward amount or max participants.`);
        return;
      }
      
      // Generate enhanced quest description with template-specific details
      const enhancedDescription = generateQuestDescription();
      
      // Create a campaign container for this quest
      const campaign = await campaignsService.createCampaign({
        startupId: startupProfile.id,
        title: questData.title,
        summary: enhancedDescription,
        detailsMd: `${enhancedDescription}\n\n**Reward:** ${questData.rewardAmount} points per person\n**Distribution:** First Come First Serve\n**Max Participants:** ${questData.maxParticipants}`,
        budgetPoints: questData.rewardAmount, // Use individual reward amount, not total budget
        customRewardTitle: questData.customRewardTitle || undefined,
        customRewardDescription: questData.customRewardDescription || undefined,
        collectEmails: questData.collectEmail || false,
        emailCollectionPurpose: questData.collectEmail ? "Deliver custom reward to participants" : undefined,
      });

      // Create the quest task
      await campaignsService.createTask(campaign.id, {
        title: questData.title,
        type: 'custom',
        instructionsMd: enhancedDescription,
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
        selectedTemplate: templateId,
        // Clear template-specific fields when selecting new template
        productUrl: "",
        twitterHandle: "",
        discordInvite: "",
        newsletterUrl: "",
        customInstructions: ""
      }));
    }
  };

  const updateQuestData = (field: keyof typeof questData, value: any) => {
    setQuestData(prev => ({ ...prev, [field]: value }));
  };

  // Generate enhanced quest description with template-specific details
  const generateQuestDescription = () => {
    let description = questData.description || "Complete this quest to earn points!";
    
    if (questData.selectedTemplate) {
      const template = questTemplates.find(t => t.id === questData.selectedTemplate);
      if (template) {
        switch (questData.selectedTemplate) {
          case 1: // Sign up
            if (questData.productUrl) {
              description += `\n\n**🔗 Sign up for our product:**\n[Click here to sign up](https://www.${questData.productUrl})\n\n**Steps:**\n1. Click the link above\n2. Create an account\n3. Complete the onboarding process\n4. Return here and click "Start Task" to claim your reward!`;
            }
            break;
          case 2: // Follow Twitter
            if (questData.twitterHandle) {
              const handle = questData.twitterHandle.startsWith('@') ? questData.twitterHandle : `@${questData.twitterHandle}`;
              const cleanHandle = handle.replace('@', '');
              description += `\n\n**🐦 Follow us on Twitter/X:**\n[Click here to follow @${cleanHandle}](https://twitter.com/${cleanHandle})\n\n**Steps:**\n1. Click the link above\n2. Follow our account\n3. Return here and click "Start Task" to claim your reward!`;
            }
            break;
          case 3: // Join Discord
            if (questData.discordInvite) {
              const cleanInvite = questData.discordInvite.replace('https://discord.gg/', '');
              description += `\n\n**💬 Join our Discord community:**\n[Click here to join our Discord](https://discord.gg/${cleanInvite})\n\n**Steps:**\n1. Click the link above\n2. Join our Discord server\n3. Introduce yourself in the welcome channel\n4. Return here and click "Start Task" to claim your reward!`;
            }
            break;
          case 4: // Write review
            if (questData.productUrl) {
              description += `\n\n**⭐ Try our product and write a review:**\n[Click here to visit our product](https://www.${questData.productUrl})\n\n**Steps:**\n1. Click the link above\n2. Try our product\n3. Write an honest review\n4. Share the review link when you submit your task`;
            }
            break;
          case 5: // Share on social
            if (questData.twitterHandle) {
              const handle = questData.twitterHandle.startsWith('@') ? questData.twitterHandle : `@${questData.twitterHandle}`;
              const cleanHandle = handle.replace('@', '');
              description += `\n\n**📱 Share on social media and tag us:**\n\n**Our social media:**\n- Twitter/X: [@${cleanHandle}](https://twitter.com/${cleanHandle})\n\n**Steps:**\n1. Post about us on your social media (Twitter/X, LinkedIn, or Instagram)\n2. Share why you're excited to try our product\n3. Tag us: ${handle}\n4. Share the link to your post when you submit your task`;
            }
            break;
          case 6: // Visit website
            if (questData.productUrl) {
              description += `\n\n**🌐 Visit our website:**\n[Click here to visit our website](https://www.${questData.productUrl})\n\n**Steps:**\n1. Click the link above\n2. Explore our website and content\n3. Return here and click "Start Task" to claim your reward!`;
            }
            break;
          case 7: // Subscribe to newsletter
            if (questData.newsletterUrl) {
              description += `\n\n**📧 Subscribe to our newsletter:**\n[Click here to subscribe](https://www.${questData.newsletterUrl})\n\n**Steps:**\n1. Click the link above\n2. Enter your email address\n3. Confirm your subscription\n4. Return here and click "Start Task" to claim your reward!`;
            }
            break;
          case 8: // Custom
            if (questData.customInstructions) {
              description += `\n\n**📝 Additional Instructions:**\n${questData.customInstructions}`;
            }
            break;
        }
      }
    }
    
    return description;
  };

  // Quest requirement handlers
  const handleCompleteQuest = (campaignId: string) => {
    console.log("🎯 User wants to complete quest for campaign:", campaignId);
    // Navigate to quest details page using campaign ID
    navigate(`/quest/${campaignId}`);
  };

  const handleSkipRequirement = () => {
    console.log("⚠️ User skipped quest requirement");
    setShowQuestRequirement(false);
    // Allow campaign creation but log this action
  };

  const handleContinueAfterQuest = () => {
    console.log("✅ User completed quest requirement, continuing to campaign creation");
    setShowQuestRequirement(false);
  };

  // Show loading if no user
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Not Authenticated</h1>
          <p className="text-gray-400 mb-6">Please sign in to create quests.</p>
          <Button onClick={() => navigate("/auth/signin")}>
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  // Show quest requirement step if needed
  if (showQuestRequirement && questEligibility && !eligibilityLoading) {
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
            <h1 className="text-3xl font-bold text-white">Quest Completion Required</h1>
            <p className="text-gray-300 mt-1">
              Complete a quest to unlock campaign creation
            </p>
          </div>

          <QuestRequirementStep
            eligibility={questEligibility}
            availableQuests={availableQuests}
            onCompleteQuest={handleCompleteQuest}
            onSkipRequirement={handleSkipRequirement}
            onContinue={handleContinueAfterQuest}
          />
        </div>
      </div>
    );
  }

  // Show loading while checking eligibility
  if (eligibilityLoading) {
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
              Checking quest completion requirements...
            </p>
          </div>
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-400">Verifying your quest completion status...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
          
          {/* Quest completion success message */}
          {questEligibility?.isEligible && questEligibility.questCompletion.completedQuestsCount > 0 && (
            <div className="mt-4 p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="text-green-400">✅</div>
                <div>
                  <p className="text-green-400 font-medium">
                    Quest requirement satisfied! You've completed {questEligibility.questCompletion.completedQuestsCount} quest{questEligibility.questCompletion.completedQuestsCount > 1 ? 's' : ''}.
                  </p>
                  <p className="text-gray-300 text-sm mt-1">
                    You understand the platform experience and can now create engaging quests for others.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Template Selection */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Choose a Template</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {questTemplates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => handleTemplateSelect(template.id)}
                className={`p-4 rounded-xl border text-left transition-all hover:scale-105 touch-manipulation min-h-[120px] ${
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

        {/* Quest Creation Tips */}
        {questEligibility?.isEligible && questEligibility.questCompletion.completedQuestsCount > 0 && (
          <Card className="bg-blue-900/20 border-blue-500/30 mb-8">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-blue-400 mb-4 flex items-center">
                💡 Quest Creation Tips from Your Experience
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="text-green-400 mt-1">✓</div>
                    <div>
                      <p className="text-white font-medium">Clear Instructions</p>
                      <p className="text-gray-300 text-sm">Based on your quest experience, make instructions specific and easy to follow</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="text-green-400 mt-1">✓</div>
                    <div>
                      <p className="text-white font-medium">Fair Rewards</p>
                      <p className="text-gray-300 text-sm">Set appropriate point values that match the effort required</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="text-green-400 mt-1">✓</div>
                    <div>
                      <p className="text-white font-medium">Quick Verification</p>
                      <p className="text-gray-300 text-sm">Use auto-verification when possible to improve user experience</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="text-green-400 mt-1">✓</div>
                    <div>
                      <p className="text-white font-medium">Engaging Content</p>
                      <p className="text-gray-300 text-sm">Create quests that are genuinely interesting and valuable</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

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

                {/* Template-Specific Details */}
                {questData.selectedTemplate && (
                  <div className="bg-gray-700/50 p-6 rounded-lg border border-gray-600">
                    <h3 className="text-lg font-semibold text-white mb-4">🔗 Quest Details</h3>
                    
                    {/* Product URL for signup/review quests */}
                    {(questData.selectedTemplate === 1 || questData.selectedTemplate === 4) && (
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Product/Website URL *
                        </label>
                        <div className="flex items-center">
                          <div className="flex items-center bg-gray-700 border border-gray-600 rounded-l-md px-3 py-2 text-gray-400 text-sm border-r-0">
                            https://www.
                          </div>
                          <Input
                            type="text"
                            value={questData.productUrl}
                            onChange={(e) => {
                              let value = e.target.value;
                              // Remove any protocol if user accidentally includes it
                              value = value.replace(/^https?:\/\/(www\.)?/, '');
                              updateQuestData('productUrl', value);
                            }}
                            placeholder="example.com"
                            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 rounded-l-none border-l-0"
                            required
                          />
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                          💡 This URL will be shown to participants in the quest
                        </p>
                      </div>
                    )}

                    {/* Website URL for website visit quests */}
                    {questData.selectedTemplate === 6 && (
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Website URL *
                        </label>
                        <div className="flex items-center">
                          <div className="flex items-center bg-gray-700 border border-gray-600 rounded-l-md px-3 py-2 text-gray-400 text-sm border-r-0 select-none">
                            https://www.
                          </div>
                          <Input
                            type="text"
                            value={questData.productUrl}
                            onChange={(e) => {
                              let value = e.target.value;
                              // Remove any protocol if user accidentally includes it
                              value = value.replace(/^https?:\/\/(www\.)?/, '');
                              updateQuestData('productUrl', value);
                            }}
                            placeholder="example.com"
                            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 rounded-l-none border-l-0"
                            required
                          />
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                          💡 This URL will be shown to participants in the quest
                        </p>
                      </div>
                    )}

                    {/* Twitter Handle for social quests */}
                    {(questData.selectedTemplate === 2 || questData.selectedTemplate === 5) && (
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Twitter/X Handle *
                        </label>
                        <Input
                          value={questData.twitterHandle}
                          onChange={(e) => updateQuestData('twitterHandle', e.target.value)}
                          placeholder="@yourhandle or yourhandle"
                          className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                          required
                        />
                      </div>
                    )}

                    {/* Discord Invite for community quests */}
                    {questData.selectedTemplate === 3 && (
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Discord Invite Link *
                        </label>
                        <div className="flex items-center">
                          <div className="flex items-center bg-gray-700 border border-gray-600 rounded-l-md px-3 py-2 text-gray-400 text-sm border-r-0 select-none">
                            https://discord.gg/
                          </div>
                          <Input
                            type="text"
                            value={questData.discordInvite}
                            onChange={(e) => {
                              let value = e.target.value;
                              // Remove any protocol if user accidentally includes it
                              value = value.replace(/^https?:\/\/discord\.gg\//, '');
                              updateQuestData('discordInvite', value);
                            }}
                            placeholder="yourinvite"
                            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 rounded-l-none border-l-0"
                            required
                          />
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                          💡 This invite link will be shown to participants in the quest
                        </p>
                      </div>
                    )}

                    {/* Newsletter URL for subscription quests */}
                    {questData.selectedTemplate === 7 && (
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Newsletter Signup URL *
                        </label>
                        <div className="flex items-center">
                          <div className="flex items-center bg-gray-700 border border-gray-600 rounded-l-md px-3 py-2 text-gray-400 text-sm border-r-0">
                            https://www.
                          </div>
                          <Input
                            type="text"
                            value={questData.newsletterUrl}
                            onChange={(e) => {
                              let value = e.target.value;
                              // Remove any protocol if user accidentally includes it
                              value = value.replace(/^https?:\/\/(www\.)?/, '');
                              updateQuestData('newsletterUrl', value);
                            }}
                            placeholder="example.com/subscribe"
                            className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 rounded-l-none border-l-0"
                            required
                          />
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                          💡 This URL will be shown to participants in the quest
                        </p>
                      </div>
                    )}

                    {/* Custom Instructions for custom quests */}
                    {questData.selectedTemplate === 8 && (
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Custom Instructions *
                        </label>
                        <Textarea
                          value={questData.customInstructions}
                          onChange={(e) => updateQuestData('customInstructions', e.target.value)}
                          placeholder="Provide detailed instructions for your custom quest..."
                          rows={3}
                          className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                          required
                        />
                      </div>
                    )}

                    <div className="text-xs text-gray-400">
                      💡 Custom instructions will be added to the quest for participants
                    </div>
                  </div>
                )}

                {/* Reward Configuration */}
                <div className="bg-gray-700/50 p-6 rounded-lg border border-gray-600">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">💰 Reward Configuration</h3>
                    <div className="text-xs text-gray-400 bg-blue-900/30 px-3 py-1 rounded-full border border-blue-500/30">
                      🎯 Trial Limit: 500 points
                    </div>
                  </div>
                  
                  {/* Reward Type */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-300 mb-3">Reward Type</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          updateQuestData('rewardType', 'points');
                          updateQuestData('enablePoints', true);
                          updateQuestData('enableCustomReward', false);
                        }}
                        className={`p-4 rounded-lg border text-center transition-all touch-manipulation min-h-[80px] ${
                          questData.rewardType === 'points'
                            ? 'border-green-500 bg-green-900/20 text-green-300'
                            : 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                        }`}
                      >
                        <div className="text-2xl mb-2">🎯</div>
                        <div className="font-medium text-base">Points Only</div>
                        <div className="text-xs text-gray-400">Virtual currency</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateQuestData('rewardType', 'custom');
                          updateQuestData('enablePoints', false);
                          updateQuestData('enableCustomReward', true);
                        }}
                        className={`p-4 rounded-lg border text-center transition-all touch-manipulation min-h-[80px] ${
                          questData.rewardType === 'custom'
                            ? 'border-purple-500 bg-purple-900/20 text-purple-300'
                            : 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                        }`}
                      >
                        <div className="text-2xl mb-2">🎁</div>
                        <div className="font-medium text-base">Custom Only</div>
                        <div className="text-xs text-gray-400">Your own reward</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateQuestData('rewardType', 'both');
                          updateQuestData('enablePoints', true);
                          updateQuestData('enableCustomReward', true);
                        }}
                        className={`p-4 rounded-lg border text-center transition-all touch-manipulation min-h-[80px] ${
                          questData.rewardType === 'both'
                            ? 'border-blue-500 bg-blue-900/20 text-blue-300'
                            : 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                        }`}
                      >
                        <div className="text-2xl mb-2">🎯🎁</div>
                        <div className="font-medium text-base">Both</div>
                        <div className="text-xs text-gray-400">Points + Custom</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {/* updateQuestData('rewardType', 'cash') */}}
                        className="p-4 rounded-lg border text-center transition-all border-gray-600 bg-gray-700/50 text-gray-500 cursor-not-allowed touch-manipulation min-h-[80px]"
                        disabled
                      >
                        <div className="text-2xl mb-2">💵</div>
                        <div className="font-medium text-base">Cash</div>
                        <div className="text-xs text-yellow-400">Coming Soon</div>
                      </button>
                    </div>
                  </div>

                  {/* Reward Configuration */}
                  {(questData.rewardType === 'points' || questData.rewardType === 'both') && (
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
                          inputMode="numeric"
                          pattern="[0-9]*"
                        />
                        <div className="text-xs text-gray-400 mt-1">
                          💡 This is how many points each person gets when they complete your quest
                        </div>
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
                          inputMode="numeric"
                          pattern="[0-9]*"
                        />
                        <div className="text-xs text-gray-400 mt-1">
                          💡 Maximum number of people who can complete your quest
                        </div>
                      </div>
                    </div>
                  )}

                  {(questData.rewardType === 'custom' || questData.rewardType === 'both') && (
                    <div className="space-y-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Custom Reward Title
                        </label>
                        <Input
                          type="text"
                          value={questData.customRewardTitle}
                          onChange={(e) => updateQuestData('customRewardTitle', e.target.value)}
                          placeholder="e.g., OG Access, 20% Discount, Free Premium"
                          className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Custom Reward Description
                        </label>
                        <Textarea
                          value={questData.customRewardDescription}
                          onChange={(e) => updateQuestData('customRewardDescription', e.target.value)}
                          placeholder="Describe what participants will receive..."
                          rows={3}
                          className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="collectEmail"
                          checked={questData.collectEmail}
                          onChange={(e) => updateQuestData('collectEmail', e.target.checked)}
                          className="w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded focus:ring-purple-500"
                        />
                        <label htmlFor="collectEmail" className="text-sm text-gray-300">
                          Collect participant email for reward delivery
                        </label>
                      </div>
                    </div>
                  )}

                  {/* Total Budget Display */}
                  {questData.rewardType === 'points' && (
                    <div className={`border rounded-lg p-4 mb-4 ${
                      (questData.rewardAmount * questData.maxParticipants) > 500 
                        ? 'bg-red-900/20 border-red-500/30' 
                        : 'bg-blue-900/20 border-blue-500/30'
                    }`}>
                      <div className={`text-sm ${
                        (questData.rewardAmount * questData.maxParticipants) > 500 
                          ? 'text-red-200' 
                          : 'text-blue-200'
                      }`}>
                        <div className="mb-3">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg">💰</span>
                            <span className="font-semibold">Quest Budget Breakdown</span>
                          </div>
                          <div className="text-xs text-gray-300 mb-2">
                            Each participant earns <strong>{questData.rewardAmount} points</strong> when they complete your quest
                          </div>
                        </div>
                        <div className="flex items-center justify-between mb-2">
                          <span><strong>Total Budget:</strong> {(questData.rewardAmount * questData.maxParticipants).toLocaleString()} points</span>
                          <span className="text-xs">Trial Limit: 500 points</span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-300 ${
                              (questData.rewardAmount * questData.maxParticipants) > 500 
                                ? 'bg-red-500' 
                                : 'bg-blue-500'
                            }`}
                            style={{ 
                              width: `${Math.min(100, ((questData.rewardAmount * questData.maxParticipants) / 500) * 100)}%` 
                            }}
                          ></div>
                        </div>
                        {(questData.rewardAmount * questData.maxParticipants) > 500 && (
                          <div className="text-red-300 text-xs mt-2 flex items-center">
                            ⚠️ <span className="ml-1">Exceeds trial limit! Reduce points per person or max participants.</span>
                          </div>
                        )}
                        {(questData.rewardAmount * questData.maxParticipants) <= 500 && (
                          <div className="text-green-300 text-xs mt-2 flex items-center">
                            ✅ <span className="ml-1">Within trial limits - {500 - (questData.rewardAmount * questData.maxParticipants)} points remaining</span>
                          </div>
                        )}
                        <div className="text-xs text-gray-400 mt-2 p-2 bg-gray-800/50 rounded border border-gray-600">
                          💡 <strong>How it works:</strong> You set aside {(questData.rewardAmount * questData.maxParticipants).toLocaleString()} points total. 
                          Each person who completes your quest gets {questData.rewardAmount} points. 
                          Once {questData.maxParticipants} people complete it, your quest is full.
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {questData.rewardType === 'custom' && (
                    <div className="border rounded-lg p-3 mb-4 bg-purple-900/20 border-purple-500/30">
                      <div className="text-sm text-purple-200">
                        <strong>Custom Reward:</strong> {questData.customRewardTitle || 'Untitled Reward'}
                        {questData.collectEmail && (
                          <div className="text-purple-300 text-xs mt-1">
                            📧 Will collect participant emails for reward delivery
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {questData.rewardType === 'both' && (
                    <div className="space-y-3 mb-4">
                      <div className={`border rounded-lg p-4 ${
                        (questData.rewardAmount * questData.maxParticipants) > 500 
                          ? 'bg-red-900/20 border-red-500/30' 
                          : 'bg-blue-900/20 border-blue-500/30'
                      }`}>
                        <div className={`text-sm ${
                          (questData.rewardAmount * questData.maxParticipants) > 500 
                            ? 'text-red-200' 
                            : 'text-blue-200'
                        }`}>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-lg">💰</span>
                            <span className="font-semibold">Points Budget</span>
                          </div>
                          <div className="text-xs text-gray-300 mb-2">
                            Each participant earns <strong>{questData.rewardAmount} points</strong> when they complete your quest
                          </div>
                          <div className="mb-2">
                            <strong>Total Budget:</strong> {(questData.rewardAmount * questData.maxParticipants).toLocaleString()} points
                          </div>
                          {(questData.rewardAmount * questData.maxParticipants) > 500 && (
                            <div className="text-red-300 text-xs mt-1">
                              ⚠️ Exceeds trial limit of 500 points
                            </div>
                          )}
                          <div className="text-xs text-gray-400 mt-2 p-2 bg-gray-800/50 rounded border border-gray-600">
                            💡 <strong>How it works:</strong> You set aside {(questData.rewardAmount * questData.maxParticipants).toLocaleString()} points total. 
                            Each person who completes your quest gets {questData.rewardAmount} points. 
                            Once {questData.maxParticipants} people complete it, your quest is full.
                          </div>
                        </div>
                      </div>
                      <div className="border rounded-lg p-3 bg-purple-900/20 border-purple-500/30">
                        <div className="text-sm text-purple-200">
                          <strong>Custom Reward:</strong> {questData.customRewardTitle || 'Untitled Reward'}
                          {questData.collectEmail && (
                            <div className="text-purple-300 text-xs mt-1">
                              📧 Will collect participant emails for reward delivery
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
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
                      <div className="text-gray-300 text-sm mb-3 whitespace-pre-line">
                        {generateQuestDescription()}
                      </div>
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
