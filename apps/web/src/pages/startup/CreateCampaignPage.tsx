/** @format */

import { campaignsService, profilesService } from "@rocketo/data";
import type { AvailableQuest, CampaignEligibility } from "@rocketo/domain";
import {
  Button,
  Input,
  QuestRequirementStep,
  Textarea,
  useNotificationContext,
} from "@rocketo/ui";
import { ConfirmationModal } from "../../components/ConfirmationModal";
import { LifetimeOGCTA } from "../../components/LifetimeOGCTA";
import {
  ArrowLeft,
  CheckCircle,
  Globe,
  Mail,
  MessageCircle,
  Rocket,
  Smartphone,
  Sparkles,
  Star,
  Twitter,
  User,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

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
    icon: User,
    autoVerify: true,
    verificationQuestion: "Have you successfully created an account?",
  },
  {
    id: 2,
    title: "Follow us on Twitter/X",
    description:
      "Follow our Twitter/X account to stay updated with our latest news and updates",
    verification: "simple" as const,
    rewardAmount: 25,
    cashAmount: 2.5,
    category: "Social",
    icon: Twitter,
    autoVerify: true,
    verificationQuestion: "Have you followed our Twitter account?",
  },
  {
    id: 3,
    title: "Join our Discord",
    description: "Join our community and introduce yourself",
    verification: "simple" as const,
    rewardAmount: 30,
    cashAmount: 3,
    category: "Community",
    icon: MessageCircle,
    autoVerify: true,
    verificationQuestion: "Have you joined our Discord server?",
  },
  {
    id: 4,
    title: "Write a product review",
    description: "Try our product and share your honest feedback",
    verification: "link" as const,
    rewardAmount: 75,
    cashAmount: 15,
    category: "Review",
    icon: Star,
    autoVerify: false,
    verificationQuestion: "Share the link to your review",
  },
  {
    id: 5,
    title: "Share on social media",
    description:
      "Post about us on your social media and tag us to help spread the word",
    verification: "link" as const,
    rewardAmount: 75,
    cashAmount: 7.5,
    category: "Social",
    icon: Smartphone,
    autoVerify: false,
    verificationQuestion: "Share the link to your social media post",
  },
  {
    id: 6,
    title: "Visit our website",
    description: "Check out our website and explore our content",
    verification: "simple" as const,
    rewardAmount: 30,
    cashAmount: 3,
    category: "Website",
    icon: Globe,
    autoVerify: true,
    verificationQuestion: "Have you visited our website?",
  },
  {
    id: 7,
    title: "Subscribe to newsletter",
    description: "Subscribe to our newsletter for updates",
    verification: "simple" as const,
    rewardAmount: 20,
    cashAmount: 2,
    category: "Subscribe",
    icon: Mail,
    autoVerify: true,
    verificationQuestion: "Have you subscribed to our newsletter?",
  },
  {
    id: 8,
    title: "Custom Quest",
    description: "Create your own custom quest",
    verification: "simple" as const,
    rewardAmount: 50,
    cashAmount: 5,
    category: "Custom",
    icon: Sparkles,
    autoVerify: true,
    verificationQuestion: "Have you completed the task?",
  },
];

// Helper function to properly format URLs
const formatUrl = (url: string): string => {
  if (!url) return "";

  // Remove any existing protocol and www
  let cleanUrl = url.replace(/^https?:\/\//, "").replace(/^www\./, "");

  // Add https:// and www. if not already present
  return `https://www.${cleanUrl}`;
};

export function CreateCampaignPage() {
  console.log("🚀 CreateCampaignPage: Component function called!");

  const { user } = useAuth();
  const navigate = useNavigate();
  const { showSuccess, showError, showWarning } = useNotificationContext();
  const [loading, setLoading] = useState(false);
  const [questEligibility, setQuestEligibility] =
    useState<CampaignEligibility | null>(null);
  const [availableQuests, setAvailableQuests] = useState<AvailableQuest[]>([]);
  const [eligibilityLoading, setEligibilityLoading] = useState(true);
  const [showQuestRequirement, setShowQuestRequirement] = useState(false);
  const [existingCampaigns, setExistingCampaigns] = useState<any[]>([]);
  const [confirmationModal, setConfirmationModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type?: 'danger' | 'warning' | 'info';
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });
  const [showLifetimeOG, setShowLifetimeOG] = useState(false);
  
  // Load existing campaigns when user is available
  useEffect(() => {
    const loadExistingCampaigns = async () => {
      if (user?.id) {
        try {
          const startupProfile = await profilesService.getStartupByOwner(user.id);
          if (startupProfile?.id) {
            const campaigns = await campaignsService.listByStartup(startupProfile.id);
            setExistingCampaigns(campaigns || []);
            
            // Show lifetime OG CTA if user has used their points quest
            const pointsQuests = campaigns?.filter(c => c.budgetPoints > 0) || [];
            if (pointsQuests.length >= 1) {
              setShowLifetimeOG(true);
            }
          }
        } catch (error) {
          console.error("Failed to load existing campaigns:", error);
        }
      }
    };

    loadExistingCampaigns();
  }, [user?.id]);

  const [questData, setQuestData] = useState({
    title: "",
    description: "",
    rewardType: "points" as "points" | "cash" | "custom" | "both",
    rewardAmount: 25, // Reduced from 50 to stay within trial limits
    cashAmount: 5, // $5 default
    distributionMethod: "fcfs" as "fcfs" | "lottery" | "equal",
    durationDays: 7, // Default 7 days for lottery/equal distribution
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
    enableCustomReward: false,
  });

  // Check quest eligibility on component mount and when component becomes visible
  const checkEligibility = async () => {
    if (!user) return;

    try {
      setEligibilityLoading(true);
      console.log("🔍 Checking quest eligibility for user:", user.id);

      // First check if user has a startup profile
      console.log("🔍 User ID being used for startup lookup:", user.id);
      console.log("🔍 User ID type:", typeof user.id);
      console.log("🔍 User ID length:", user.id?.length);

      const startupProfile = await profilesService.getStartupByOwner(user.id);
      if (!startupProfile) {
        console.log("❌ No startup profile found, redirecting to create one");
        showError(
          "Profile Required",
          "You need to create a startup profile first before creating quests. Redirecting..."
        );
        navigate("/startup/create");
        return;
      }

      console.log("✅ Startup profile found:", startupProfile);
      console.log("🔍 Startup ID:", startupProfile.id);
      console.log("🔍 Owner User ID:", startupProfile.ownerUserId);

      const [eligibility, quests] = await Promise.all([
        campaignsService.validateCampaignCreationEligibility(user.id),
        campaignsService.getAvailableQuestsForNewUser(user.id),
      ]);

      console.log("📊 Quest eligibility result:", eligibility);
      console.log("🎯 Available quests:", quests);
      console.log("🔍 Quest details:", {
        questCount: quests.length,
        eligibility: eligibility.isEligible,
        completedQuests: eligibility.questCompletion.completedQuestsCount,
      });

      setQuestEligibility(eligibility);
      setAvailableQuests(quests);

      // Show quest requirement step if user is not eligible
      if (!eligibility.isEligible) {
        setShowQuestRequirement(true);
      } else {
        // If user is now eligible, hide quest requirement step
        setShowQuestRequirement(false);
      }
    } catch (error) {
      console.error("❌ Failed to check quest eligibility:", error);
      // On error, allow campaign creation (graceful degradation)
      setQuestEligibility({
        userId: user.id,
        userRole: user.role || "unknown",
        questCompletion: {
          hasCompletedQuests: false,
          completedQuestsCount: 0,
          totalQuestsAttempted: 0,
          questDetails: [],
          canCreateCampaigns: true, // Allow on error
        },
        isEligible: true,
        requirementMessage:
          "Quest eligibility check failed. Proceeding with campaign creation.",
      });
    } finally {
      setEligibilityLoading(false);
    }
  };

  useEffect(() => {
    checkEligibility();
  }, [user]);

  // Refresh eligibility when component becomes visible (e.g., user returns from quest completion)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && user) {
        console.log("🔄 Page became visible, refreshing quest eligibility...");
        checkEligibility();
      }
    };

    const handleFocus = () => {
      if (user) {
        console.log("🔄 Window focused, refreshing quest eligibility...");
        checkEligibility();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !questData.title.trim()) {
      showError("Validation Error", "Please enter a quest title");
      return;
    }

    if (questData.rewardType === "custom" || questData.rewardType === "both") {
      if (!questData.customRewardTitle.trim()) {
        showError("Validation Error", "Please enter a custom reward title");
        return;
      }
      if (!questData.customRewardDescription.trim()) {
        showError(
          "Validation Error",
          "Please enter a custom reward description"
        );
        return;
      }
    }

    if (questData.rewardType === "points" || questData.rewardType === "both") {
      if (questData.rewardAmount < 1) {
        showError(
          "Validation Error",
          "Please enter a valid reward amount (minimum 1 point)"
        );
        return;
      }

      if (questData.maxParticipants < 1) {
        showError(
          "Validation Error",
          "Please enter a valid number of participants (minimum 1)"
        );
        return;
      }

      // BETA LIMIT: Maximum 500 points per quest
      if (questData.rewardAmount > 500) {
        showWarning(
          "Beta Limit",
          `Beta limit exceeded: Maximum 500 points per quest during the beta period. You entered ${questData.rewardAmount} points.`
        );
        return;
      }

      // Check trial limit for total budget
      const totalBudget = questData.rewardAmount * questData.maxParticipants;
      if (totalBudget > 500) {
        showWarning(
          "Budget Limit",
          `Total budget (${totalBudget.toLocaleString()} points) exceeds trial limit of 500 points. Please reduce the points per person or max participants.`
        );
        return;
      }
    }

    if (questData.rewardType === "cash") {
      if (questData.cashAmount < 0.01) {
        showError(
          "Validation Error",
          "Please enter a valid cash amount (minimum $0.01)"
        );
        return;
      }

      if (questData.maxParticipants < 1) {
        showError(
          "Validation Error",
          "Please enter a valid number of participants (minimum 1)"
        );
        return;
      }

      // Check for reasonable cash limits
      if (questData.cashAmount > 1000) {
        showWarning(
          "Cash Limit",
          `Cash amount per person is quite high: $${questData.cashAmount}. Please ensure this is intentional.`
        );
        return;
      }

      const totalCashBudget = questData.cashAmount * questData.maxParticipants;
      const totalWithFee = totalCashBudget * 1.06; // Include 6% platform fee

      if (totalCashBudget > 10000) {
        showWarning(
          "Budget Limit",
          `Total cash budget ($${totalCashBudget.toFixed(
            2
          )}) is quite high. Please ensure this is intentional.`
        );
        return;
      }

      if (totalWithFee > 15000) {
        showWarning(
          "Total Cost Limit",
          `Total cost including platform fee ($${totalWithFee.toFixed(
            2
          )}) is quite high. Please ensure this is intentional.`
        );
        return;
      }
    }

    setLoading(true);
    try {
      // Get user's startup profile first
      console.log("🔍 Looking for startup profile for user ID:", user.id);
      console.log("🔍 User ID type:", typeof user.id);
      console.log("🔍 User ID length:", user.id?.length);

      const startupProfile = await profilesService.getStartupByOwner(user.id);
      console.log("📋 Startup profile result:", startupProfile);

      if (!startupProfile) {
        console.log("❌ No startup profile found for user:", user.id);
        showError(
          "Profile Required",
          "Please create your startup profile first. You need a startup profile to create quests. Redirecting to profile creation..."
        );
        navigate("/startup/create");
        return;
      }

      // BETA LIMIT: Check quest creation limits
      console.log("🔍 Checking beta limits for startup:", startupProfile.id);
      const campaigns = await campaignsService.listByStartup(
        startupProfile.id
      );
      console.log("📊 Existing campaigns:", campaigns);
      setExistingCampaigns(campaigns || []);

      // Count points-only quests (budget_points > 0)
      const pointsQuests = campaigns?.filter(campaign => campaign.budgetPoints > 0) || [];
      const cashQuests = campaigns?.filter(campaign => campaign.budgetPoints <= 10) || [];

      console.log("📊 Quest counts:", { pointsQuests: pointsQuests.length, cashQuests: cashQuests.length });

      // If creating a points quest, check if user already has one
      if (questData.rewardType === "points" || questData.rewardType === "both") {
        if (pointsQuests.length >= 1) {
          console.log("❌ Beta limit reached: User already has a points quest");
          showWarning(
            "Points Quest Limit Reached",
            "You can only create 1 points quest during the beta period. Try creating a cash quest instead to unlock more opportunities!"
          );
          setLoading(false);
          return;
        }
      }

      // If creating a cash quest, show encouragement message
      if (questData.rewardType === "cash") {
        if (pointsQuests.length === 0) {
          showSuccess(
            "💡 Pro Tip",
            "You can create unlimited cash quests! This is a great way to attract more participants with real money rewards."
          );
        } else {
          showSuccess(
            "🎉 Unlock More Quests",
            "Great! You've used your points quest. Now you can create unlimited cash quests to keep engaging your audience!"
          );
        }
      }

      // BETA LIMIT: Check total points used across all POINTS quests (500 points total limit)
      // Only apply this limit to points quests, not cash quests
      if (questData.rewardType === "points" || questData.rewardType === "both") {
        const totalPointsUsed =
          pointsQuests.reduce(
            (sum, campaign) => sum + (campaign.budgetPoints || 0),
            0
          );
        const newQuestPoints = questData.rewardAmount;
        const totalPointsAfterNewQuest = totalPointsUsed + newQuestPoints;

        console.log("📊 Points check:", {
          totalPointsUsed,
          newQuestPoints,
          totalPointsAfterNewQuest,
          limit: 500,
        });

        if (totalPointsAfterNewQuest > 500) {
          console.log(
            "❌ Beta limit exceeded: Total points would be",
            totalPointsAfterNewQuest,
            "exceeding 500 point limit"
          );
          showWarning(
            "Beta Limit",
            `Beta limit exceeded: You have already used ${totalPointsUsed} points. Adding ${newQuestPoints} more would exceed the 500 point limit. Please reduce the reward amount or try a cash quest instead.`
          );
          setLoading(false);
          return;
        }
      }

      console.log("✅ Beta limits check passed:", {
        questCount: campaigns?.length || 0,
        pointsQuests: pointsQuests.length,
        cashQuests: cashQuests.length,
      });

      console.log("✅ Startup profile found:", startupProfile);
      console.log("🔍 Using startup ID:", startupProfile.id);
      console.log("🔍 Startup ID type:", typeof startupProfile.id);
      console.log("🔍 Owner User ID from profile:", startupProfile.ownerUserId);

      // Generate enhanced quest description with template-specific details
      const enhancedDescription = generateQuestDescription();

      // Handle different reward types
      if (questData.rewardType === "cash") {
        // For cash quests, redirect directly to payment page without creating campaign
        console.log("💰 Cash quest detected - redirecting to payment page");

        // Store quest data in sessionStorage for the payment page
        const questDataForPayment = {
          ...questData,
          startupId: startupProfile.id,
          enhancedDescription,
        };
        sessionStorage.setItem(
          "pendingCashQuest",
          JSON.stringify(questDataForPayment)
        );

        showSuccess(
          "Redirecting to Payment",
          `🎉 Quest "${questData.title}" ready! Complete payment to activate it.`
        );
        navigate(`/startup/quest-payment`);
      } else {
        // For points quests, create campaign and auto-publish immediately
        const campaign = await campaignsService.createCampaign({
          startupId: startupProfile.id,
          title: questData.title,
          summary: enhancedDescription,
          detailsMd: `${enhancedDescription}\n\n**Reward:** ${questData.rewardAmount} points per person\n**Distribution:** ${questData.distributionMethod === "fcfs" ? "First Come First Serve" : questData.distributionMethod === "lottery" ? "Lucky Draw" : "Equal Distribution"}\n**Max Participants:** ${questData.maxParticipants}${questData.distributionMethod !== "fcfs" ? `\n**Duration:** ${questData.durationDays} days` : ""}`,
          budgetPoints: questData.rewardAmount,
          distributionMethod: questData.distributionMethod,
          durationDays: questData.distributionMethod !== "fcfs" ? questData.durationDays : undefined,
          customRewardTitle: questData.customRewardTitle || undefined,
          customRewardDescription:
            questData.customRewardDescription || undefined,
          collectEmails: questData.collectEmail || false,
          emailCollectionPurpose: questData.collectEmail
            ? "Deliver custom reward to participants"
            : undefined,
        });

        // Create the quest task
        await campaignsService.createTask(campaign.id, {
          title: questData.title,
          type: "custom",
          instructionsMd: enhancedDescription,
          rewardPoints: questData.rewardAmount,
          maxCompletions: questData.maxParticipants,
          requiresProof: questData.verification !== "simple",
          proofType:
            questData.verification === "simple"
              ? "text"
              : questData.verification,
          orderIndex: 0,
        });

        // Auto-publish points quests immediately
        await campaignsService.publishCampaign(campaign.id);

        showSuccess(
          "Quest Created",
          `🎉 Quest "${questData.title}" created and published successfully! Participants will earn ${questData.rewardAmount} points each.`
        );
        navigate("/startup");
      }
    } catch (error: any) {
      console.error("❌ Failed to create quest:", error);

      // Provide more specific error messages
      let errorMessage = "Failed to create quest";

      if (
        error.message?.includes("Startup with ID") &&
        error.message?.includes("not found")
      ) {
        errorMessage =
          "Your startup profile was not found. Please create your startup profile first and try again.";
      } else if (error.message?.includes("Insufficient points")) {
        errorMessage =
          "You don't have enough points to create this quest. Please check your wallet balance.";
      } else if (error.message?.includes("Campaign creation failed")) {
        errorMessage =
          "Failed to create the quest. Please try again or contact support if the issue persists.";
      } else if (error.message) {
        errorMessage = error.message;
      }

      showError("Creation Failed", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateSelect = (templateId: number) => {
    const template = questTemplates.find((t) => t.id === templateId);
    if (template) {
      setQuestData((prev) => ({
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
        customInstructions: "",
      }));
    }
  };

  const updateQuestData = (field: keyof typeof questData, value: any) => {
    setQuestData((prev) => ({ ...prev, [field]: value }));
  };

  // Generate enhanced quest description with template-specific details
  const generateQuestDescription = () => {
    let description =
      questData.description || "Complete this quest to earn points!";

    if (questData.selectedTemplate) {
      const template = questTemplates.find(
        (t) => t.id === questData.selectedTemplate
      );
      if (template) {
        switch (questData.selectedTemplate) {
          case 1: // Sign up
            if (questData.productUrl) {
              description += `\n\n**🔗 Sign up for our product:**\n[Click here to sign up](${formatUrl(
                questData.productUrl
              )})\n\n**Steps:**\n1. Click the link above\n2. Create an account\n3. Complete the onboarding process\n4. Return here and click "Submit Proof" to claim your reward!`;
            }
            break;
          case 2: // Follow Twitter
            if (questData.twitterHandle) {
              const handle = questData.twitterHandle.startsWith("@")
                ? questData.twitterHandle
                : `@${questData.twitterHandle}`;
              const cleanHandle = handle.replace("@", "");
              description += `\n\n**🐦 Follow us on Twitter/X:**\n[Click here to follow @${cleanHandle}](https://twitter.com/${cleanHandle})\n\n**Steps:**\n1. Click the link above\n2. Follow our account\n3. Return here and click "Submit Proof" to claim your reward!`;
            }
            break;
          case 3: // Join Discord
            if (questData.discordInvite) {
              const cleanInvite = questData.discordInvite.replace(
                "https://discord.gg/",
                ""
              );
              description += `\n\n**💬 Join our Discord community:**\n[Click here to join our Discord](https://discord.gg/${cleanInvite})\n\n**Steps:**\n1. Click the link above\n2. Join our Discord server\n3. Introduce yourself in the welcome channel\n4. Return here and click "Submit Proof" to claim your reward!`;
            }
            break;
          case 4: // Write review
            if (questData.productUrl) {
              description += `\n\n**⭐ Try our product and write a review:**\n[Click here to visit our product](${formatUrl(
                questData.productUrl
              )})\n\n**Steps:**\n1. Click the link above\n2. Try our product\n3. Write an honest review\n4. Share the review link when you submit your task`;
            }
            break;
          case 5: // Share on social
            if (questData.twitterHandle) {
              const handle = questData.twitterHandle.startsWith("@")
                ? questData.twitterHandle
                : `@${questData.twitterHandle}`;
              const cleanHandle = handle.replace("@", "");
              description += `\n\n**📱 Share on social media and tag us:**\n\n**Our social media:**\n- Twitter/X: [@${cleanHandle}](https://twitter.com/${cleanHandle})\n\n**Steps:**\n1. Post about us on your social media (Twitter/X, LinkedIn, or Instagram)\n2. Share why you're excited to try our product\n3. Tag us: ${handle}\n4. Share the link to your post when you submit your task`;
            }
            break;
          case 6: // Visit website
            if (questData.productUrl) {
              description += `\n\n**🌐 Visit our website:**\n[Click here to visit our website](${formatUrl(
                questData.productUrl
              )})\n\n**Steps:**\n1. Click the link above\n2. Explore our website and content\n3. Return here and click "Submit Proof" to claim your reward!`;
            }
            break;
          case 7: // Subscribe to newsletter
            if (questData.newsletterUrl) {
              description += `\n\n**📧 Subscribe to our newsletter:**\n[Click here to subscribe](${formatUrl(
                questData.newsletterUrl
              )})\n\n**Steps:**\n1. Click the link above\n2. Enter your email address\n3. Confirm your subscription\n4. Return here and click "Submit Proof" to claim your reward!`;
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
    console.log(
      "✅ User completed quest requirement, continuing to campaign creation"
    );
    setShowQuestRequirement(false);
  };

  // Show loading if no user
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold text-white">
            Not Authenticated
          </h1>
          <p className="mb-6 text-gray-400">Please sign in to create quests.</p>
          <Button onClick={() => navigate("/auth/signin")}>Sign In</Button>
        </div>
      </div>
    );
  }

  // Show quest requirement step if needed
  if (showQuestRequirement && questEligibility && !eligibilityLoading) {
    return (
      <div
        className="w-full min-h-screen"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        <div className="max-w-4xl px-4 py-8 mx-auto">
          <div className="mb-8">
            <button
              onClick={() => navigate("/startup")}
              className="inline-flex items-center px-4 py-2 mb-4 text-sm font-semibold transition-all duration-200 border rounded-lg whitespace-nowrap"
              style={{
                color: "#83EFAA",
                borderColor: "rgba(0, 255, 136, 0.3)",
                backgroundColor: "rgba(0, 255, 136, 0.05)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
                e.currentTarget.style.backgroundColor =
                  "rgba(0, 255, 136, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.3)";
                e.currentTarget.style.backgroundColor =
                  "rgba(0, 255, 136, 0.05)";
              }}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              <span className="whitespace-nowrap">Back to Dashboard</span>
            </button>
            <h1 className="text-3xl font-bold text-white">
              Quest Completion Required
            </h1>
            <p className="mt-1 text-gray-300">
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

        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="mb-8">
            <button
              onClick={() => navigate("/startup")}
              className="inline-flex items-center px-4 py-2 mb-4 text-sm font-semibold transition-all duration-200 border rounded-lg whitespace-nowrap"
              style={{
                color: "#83EFAA",
                borderColor: "rgba(0, 255, 136, 0.3)",
                backgroundColor: "rgba(0, 255, 136, 0.05)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
                e.currentTarget.style.backgroundColor =
                  "rgba(0, 255, 136, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.3)";
                e.currentTarget.style.backgroundColor =
                  "rgba(0, 255, 136, 0.05)";
              }}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              <span className="whitespace-nowrap">Back to Dashboard</span>
            </button>
            <h1 className="text-3xl font-bold text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
              Create New Quest
            </h1>
            <p className="mt-1 text-gray-300">
              Checking quest completion requirements...
            </p>
          </div>
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div
                className="w-12 h-12 mx-auto mb-4 border-4 rounded-full animate-spin border-t-transparent"
                style={{ borderColor: "#83EFAA" }}
              ></div>
              <p className="text-gray-400">
                Verifying your quest completion status...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full min-h-screen px-3 sm:px-4 py-6 sm:py-8 mx-auto overflow-hidden lg:px-8"
      style={{ backgroundColor: "#0B0B0B" }}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute rounded-full -top-20 -right-20 w-40 h-40 sm:-top-40 sm:-right-40 sm:w-80 sm:h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.08,
          }}
        ></div>
        <div
          className="absolute rounded-full -bottom-20 -left-20 w-40 h-40 sm:-bottom-40 sm:-left-40 sm:w-80 sm:h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.06,
            animationDelay: "1s",
          }}
        ></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="mb-6 sm:mb-8">
          <button
            onClick={() => navigate("/startup")}
            className="inline-flex items-center px-3 py-2 sm:px-4 sm:py-2 mb-3 sm:mb-4 text-sm font-semibold transition-all duration-200 border rounded-lg sm:rounded-xl"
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
            <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Back to Dashboard</span>
            <span className="sm:hidden">Back</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
            Create New Quest
          </h1>
          <p className="mt-1 text-sm sm:text-base text-gray-300">
            Launch a quest and engage the community
          </p>

          {/* Quest completion success message */}
          {questEligibility?.isEligible &&
            questEligibility.questCompletion.completedQuestsCount > 0 && (
              <div
                className="p-3 sm:p-4 mt-3 sm:mt-4 border rounded-lg sm:rounded-xl"
                style={{
                  background: "rgba(0, 255, 136, 0.05)",
                  borderColor: "rgba(0, 255, 136, 0.2)",
                }}
              >
                <div className="flex items-start space-x-2 sm:space-x-3">
                  <CheckCircle
                    className="w-4 h-4 sm:w-5 sm:h-5 mt-0.5 flex-shrink-0"
                    style={{ color: "#83EFAA" }}
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className="font-medium text-sm sm:text-base"
                      style={{ color: "#83EFAA" }}
                    >
                      Quest requirement satisfied! You've completed{" "}
                      {questEligibility.questCompletion.completedQuestsCount}{" "}
                      quest
                      {questEligibility.questCompletion.completedQuestsCount > 1
                        ? "s"
                        : ""}
                      .
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-gray-300">
                      You understand the platform experience and can now create
                      engaging quests for others.
                    </p>
                  </div>
                </div>
              </div>
            )}
        </div>

        {/* Template Selection */}
        <div className="mb-6 sm:mb-8">
          <h2 className="mb-3 sm:mb-4 text-lg sm:text-xl font-semibold text-white">
            Choose a Template
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {questTemplates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => handleTemplateSelect(template.id)}
                className={`p-3 sm:p-4 rounded-lg sm:rounded-xl border text-left transition-all hover:scale-105 touch-manipulation min-h-[100px] sm:min-h-[120px] ${
                  questData.selectedTemplate === template.id
                    ? "border-blue-500 bg-blue-900/20 text-blue-300 ring-2 ring-blue-500/20"
                    : "border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-500 hover:bg-gray-700"
                }`}
              >
                <div className="flex items-center gap-2 sm:gap-3 mb-2">
                  <template.icon className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm sm:text-base truncate">
                      {template.title}
                    </div>
                    <div className="text-xs text-gray-400">
                      {template.category}
                    </div>
                  </div>
                </div>
                <p className="mb-2 sm:mb-3 text-xs sm:text-sm text-gray-400 line-clamp-2">
                  {template.description}
                </p>
                <div className="flex items-center justify-between">
                  <span
                    className="px-2 py-1 text-xs rounded"
                    style={{ backgroundColor: "#83EFAA", color: "#27272a" }}
                  >
                    {template.rewardAmount} points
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
        {questEligibility?.isEligible &&
          questEligibility.questCompletion.completedQuestsCount > 0 && (
            <div
              className="mb-6 sm:mb-8 p-4 sm:p-6 border rounded-xl sm:rounded-2xl backdrop-blur-sm"
              style={{
                backgroundColor: "rgba(17, 17, 17, 0.8)",
                borderColor: "rgba(59, 130, 246, 0.3)",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
              }}
            >
              <h3 className="flex items-center mb-3 sm:mb-4 text-base sm:text-lg font-semibold text-blue-400">
                💡 Quest Creation Tips from Your Experience
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <div className="flex items-start space-x-2 sm:space-x-3">
                    <div className="mt-1 text-green-400 text-sm">✓</div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-white text-sm sm:text-base">
                        Clear Instructions
                      </p>
                      <p className="text-xs sm:text-sm text-gray-300">
                        Based on your quest experience, make instructions
                        specific and easy to follow
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2 sm:space-x-3">
                    <div className="mt-1 text-green-400 text-sm">✓</div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-white text-sm sm:text-base">
                        Fair Rewards
                      </p>
                      <p className="text-xs sm:text-sm text-gray-300">
                        Set appropriate point values that match the effort
                        required
                      </p>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start space-x-2 sm:space-x-3">
                    <div className="mt-1 text-green-400 text-sm">✓</div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-white text-sm sm:text-base">
                        Quick Verification
                      </p>
                      <p className="text-xs sm:text-sm text-gray-300">
                        Use auto-verification when possible to improve user
                        experience
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2 sm:space-x-3">
                    <div className="mt-1 text-green-400 text-sm">✓</div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-white text-sm sm:text-base">
                        Engaging Content
                      </p>
                      <p className="text-xs sm:text-sm text-gray-300">
                        Create quests that are genuinely interesting and
                        valuable
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        <div
          className="p-4 sm:p-6 lg:p-8 border rounded-xl sm:rounded-2xl backdrop-blur-sm"
          style={{
            backgroundColor: "rgba(17, 17, 17, 0.8)",
            borderColor: "rgba(0, 255, 136, 0.2)",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
          }}
        >
          <form onSubmit={handleSubmit}>
            <div className="space-y-6 sm:space-y-8">
              {/* Beta Limits Status */}
              <div
                className="p-4 rounded-lg border"
                style={{
                  backgroundColor: "rgba(131, 239, 170, 0.05)",
                  borderColor: "rgba(131, 239, 170, 0.2)",
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: "#83EFAA" }}
                  ></div>
                  <h3 className="font-semibold text-white text-sm">
                    Beta Limits Status
                  </h3>
                </div>
                <div className="text-xs text-gray-300">
                  <p>• 1 points quest + unlimited cash quests during beta</p>
                  <p>• Maximum 500 points total for points quests</p>
                  <p>• Cash rewards include 6% platform fee</p>
                  <p>• These limits will be removed after the beta period</p>
                </div>
              </div>

              {/* Lifetime OG CTA Banner */}
              {showLifetimeOG && (
                <LifetimeOGCTA
                  variant="banner"
                  onSubscribe={() => {
                    showSuccess("Coming Soon!", "Lifetime OG subscription will be available soon!");
                    setShowLifetimeOG(false);
                  }}
                  onDismiss={() => setShowLifetimeOG(false)}
                />
              )}

              {/* Quest Title */}
              <div>
                <label className="block mb-2 text-base sm:text-lg font-semibold text-white">
                  Quest Title *
                </label>
                <Input
                  value={questData.title}
                  onChange={(e) => updateQuestData("title", e.target.value)}
                  placeholder="Enter your quest title"
                  className="py-2 sm:py-3 text-sm sm:text-lg text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                  required
                />
              </div>

              {/* Quest Description */}
              <div>
                <label className="block mb-2 text-base sm:text-lg font-semibold text-white">
                  Instructions
                </label>
                <Textarea
                  value={questData.description}
                  onChange={(e) =>
                    updateQuestData("description", e.target.value)
                  }
                  placeholder="Describe what participants need to do to complete this quest. Be clear and specific!"
                  rows={3}
                  className="text-sm sm:text-base text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                />
              </div>

              {/* Template-Specific Details */}
              {questData.selectedTemplate && (
                <div className="p-4 sm:p-6 border border-gray-600 rounded-lg bg-gray-700/50">
                  <h3 className="mb-3 sm:mb-4 text-base sm:text-lg font-semibold text-white">
                    🔗 Quest Details
                  </h3>

                  {/* Product URL for signup/review quests */}
                  {(questData.selectedTemplate === 1 ||
                    questData.selectedTemplate === 4) && (
                    <div className="mb-4">
                      <label className="block mb-2 text-sm font-medium text-gray-300">
                        Product/Website URL *
                      </label>
                      <div className="flex items-center">
                        <div className="flex items-center px-3 py-2 text-sm text-gray-400 bg-gray-700 border border-r-0 border-gray-600 rounded-l-md">
                          https://
                        </div>
                        <Input
                          type="text"
                          value={questData.productUrl}
                          onChange={(e) => {
                            let value = e.target.value;
                            // Remove any protocol if user accidentally includes it
                            value = value.replace(/^https?:\/\/(www\.)?/, "");
                            updateQuestData("productUrl", value);
                          }}
                          placeholder="example.com"
                          className="text-white placeholder-gray-400 bg-gray-700 border-l-0 border-gray-600 rounded-l-none"
                          required
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-400">
                        💡 Enter just the domain (e.g., example.com). We'll add
                        https://www. automatically
                      </p>
                    </div>
                  )}

                  {/* Website URL for website visit quests */}
                  {questData.selectedTemplate === 6 && (
                    <div className="mb-4">
                      <label className="block mb-2 text-sm font-medium text-gray-300">
                        Website URL *
                      </label>
                      <div className="flex items-center">
                        <div className="flex items-center px-3 py-2 text-sm text-gray-400 bg-gray-700 border border-r-0 border-gray-600 select-none rounded-l-md">
                          https://
                        </div>
                        <Input
                          type="text"
                          value={questData.productUrl}
                          onChange={(e) => {
                            let value = e.target.value;
                            // Remove any protocol if user accidentally includes it
                            value = value.replace(/^https?:\/\/(www\.)?/, "");
                            updateQuestData("productUrl", value);
                          }}
                          placeholder="example.com"
                          className="text-white placeholder-gray-400 bg-gray-700 border-l-0 border-gray-600 rounded-l-none"
                          required
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-400">
                        💡 Enter just the domain (e.g., example.com). We'll add
                        https://www. automatically
                      </p>
                    </div>
                  )}

                  {/* Twitter Handle for social quests */}
                  {(questData.selectedTemplate === 2 ||
                    questData.selectedTemplate === 5) && (
                    <div className="mb-4">
                      <label className="block mb-2 text-sm font-medium text-gray-300">
                        Twitter/X Handle *
                      </label>
                      <Input
                        value={questData.twitterHandle}
                        onChange={(e) =>
                          updateQuestData("twitterHandle", e.target.value)
                        }
                        placeholder="@yourhandle or yourhandle"
                        className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                        required
                      />
                    </div>
                  )}

                  {/* Discord Invite for community quests */}
                  {questData.selectedTemplate === 3 && (
                    <div className="mb-4">
                      <label className="block mb-2 text-sm font-medium text-gray-300">
                        Discord Invite Link *
                      </label>
                      <div className="flex items-center">
                        <div className="flex items-center px-3 py-2 text-sm text-gray-400 bg-gray-700 border border-r-0 border-gray-600 select-none rounded-l-md">
                          https://discord.gg/
                        </div>
                        <Input
                          type="text"
                          value={questData.discordInvite}
                          onChange={(e) => {
                            let value = e.target.value;
                            // Remove any protocol if user accidentally includes it
                            value = value.replace(
                              /^https?:\/\/discord\.gg\//,
                              ""
                            );
                            updateQuestData("discordInvite", value);
                          }}
                          placeholder="yourinvite"
                          className="text-white placeholder-gray-400 bg-gray-700 border-l-0 border-gray-600 rounded-l-none"
                          required
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-400">
                        💡 This invite link will be shown to participants in the
                        quest
                      </p>
                    </div>
                  )}

                  {/* Newsletter URL for subscription quests */}
                  {questData.selectedTemplate === 7 && (
                    <div className="mb-4">
                      <label className="block mb-2 text-sm font-medium text-gray-300">
                        Newsletter Signup URL *
                      </label>
                      <div className="flex items-center">
                        <div className="flex items-center px-3 py-2 text-sm text-gray-400 bg-gray-700 border border-r-0 border-gray-600 rounded-l-md">
                          https://
                        </div>
                        <Input
                          type="text"
                          value={questData.newsletterUrl}
                          onChange={(e) => {
                            let value = e.target.value;
                            // Remove any protocol if user accidentally includes it
                            value = value.replace(/^https?:\/\/(www\.)?/, "");
                            updateQuestData("newsletterUrl", value);
                          }}
                          placeholder="example.com/subscribe"
                          className="text-white placeholder-gray-400 bg-gray-700 border-l-0 border-gray-600 rounded-l-none"
                          required
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-400">
                        💡 Enter just the domain (e.g., example.com). We'll add
                        https://www. automatically
                      </p>
                    </div>
                  )}

                  {/* Custom Instructions for custom quests */}
                  {questData.selectedTemplate === 8 && (
                    <div className="mb-4">
                      <label className="block mb-2 text-sm font-medium text-gray-300">
                        Custom Instructions *
                      </label>
                      <Textarea
                        value={questData.customInstructions}
                        onChange={(e) =>
                          updateQuestData("customInstructions", e.target.value)
                        }
                        placeholder="Provide detailed instructions for your custom quest..."
                        rows={3}
                        className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                        required
                      />
                    </div>
                  )}

                  <div className="text-xs text-gray-400">
                    💡 Custom instructions will be added to the quest for
                    participants
                  </div>
                </div>
              )}

              {/* Reward Configuration */}
              <div className="p-4 sm:p-6 border border-gray-600 rounded-lg bg-gray-700/50">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 sm:mb-4 gap-2 sm:gap-0">
                  <h3 className="text-base sm:text-lg font-semibold text-white">
                    💰 Reward Configuration
                  </h3>
                  <div className="px-2 sm:px-3 py-1 text-xs text-gray-400 border rounded-full bg-blue-900/30 border-blue-500/30 self-start sm:self-auto">
                    {questData.rewardType === "cash"
                      ? "💵 Real Money Rewards"
                      : "🎯 Trial Limit: 500 points"}
                  </div>
                </div>

                {/* Show cash quest encouragement if user has used points quest */}
                {existingCampaigns && existingCampaigns.filter(c => c.budgetPoints > 0).length >= 1 && (
                  <div className="mb-4 p-3 bg-gradient-to-r from-green-900/20 to-emerald-900/20 border border-green-500/30 rounded-lg">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-green-400 text-lg">🎉</span>
                      <span className="text-green-300 font-semibold text-sm">Unlock More Quests!</span>
                    </div>
                    <p className="text-green-200 text-xs">
                      You've used your points quest. Create unlimited cash quests to keep engaging your audience!
                    </p>
                  </div>
                )}

                {/* Reward Type */}
                <div className="mb-3 sm:mb-4">
                  <label className="block mb-2 sm:mb-3 text-sm font-medium text-gray-300">
                    Reward Type
                  </label>
                  <div className="grid grid-cols-1 gap-2 sm:gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <button
                      type="button"
                      onClick={() => {
                        updateQuestData("rewardType", "points");
                        updateQuestData("enablePoints", true);
                        updateQuestData("enableCustomReward", false);
                      }}
                      disabled={existingCampaigns && existingCampaigns.filter(c => c.budgetPoints > 0).length >= 1}
                      className={`p-3 sm:p-4 rounded-lg border text-center transition-all touch-manipulation min-h-[70px] sm:min-h-[80px] ${
                        questData.rewardType === "points"
                          ? "border-gray-600 bg-gray-700 text-gray-300"
                          : existingCampaigns && existingCampaigns.filter(c => c.budgetPoints > 0).length >= 1
                          ? "border-gray-600 bg-gray-800/50 text-gray-500 cursor-not-allowed"
                          : "border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500"
                      }`}
                      style={
                        questData.rewardType === "points"
                          ? {
                              borderColor: "rgba(0, 255, 136, 0.5)",
                              backgroundColor: "rgba(0, 255, 136, 0.1)",
                              color: "#83EFAA",
                            }
                          : {}
                      }
                    >
                      <div className="mb-1 sm:mb-2 text-xl sm:text-2xl">🎯</div>
                      <div className="text-sm sm:text-base font-medium">
                        Points Only
                      </div>
                      <div className="text-xs text-gray-400">
                        {existingCampaigns && existingCampaigns.filter(c => c.budgetPoints > 0).length >= 1 
                          ? "Limit reached" 
                          : "Virtual currency"}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateQuestData("rewardType", "custom");
                        updateQuestData("enablePoints", false);
                        updateQuestData("enableCustomReward", true);
                      }}
                      className={`p-4 rounded-lg border text-center transition-all touch-manipulation min-h-[80px] ${
                        questData.rewardType === "custom"
                          ? "border-accent-500 bg-accent-900/20 text-accent-300"
                          : "border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500"
                      }`}
                    >
                      <div className="mb-2 text-2xl">🎁</div>
                      <div className="text-base font-medium">Custom Only</div>
                      <div className="text-xs text-gray-400">
                        Your own reward
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateQuestData("rewardType", "both");
                        updateQuestData("enablePoints", true);
                        updateQuestData("enableCustomReward", true);
                      }}
                      className={`p-4 rounded-lg border text-center transition-all touch-manipulation min-h-[80px] ${
                        questData.rewardType === "both"
                          ? "border-blue-500 bg-blue-900/20 text-blue-300"
                          : "border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500"
                      }`}
                    >
                      <div className="mb-2 text-2xl">🎯🎁</div>
                      <div className="text-base font-medium">Both</div>
                      <div className="text-xs text-gray-400">
                        Points + Custom
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateQuestData("rewardType", "cash");
                        updateQuestData("enablePoints", false);
                        updateQuestData("enableCustomReward", false);
                      }}
                      className={`p-4 rounded-lg border text-center transition-all touch-manipulation min-h-[80px] ${
                        questData.rewardType === "cash"
                          ? "border-yellow-500 bg-yellow-900/20 text-yellow-300"
                          : "border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500"
                      }`}
                    >
                      <div className="mb-2 text-2xl">💵</div>
                      <div className="text-base font-medium">Cash Only</div>
                      <div className="text-xs text-gray-400">
                        Real money rewards
                      </div>
                    </button>
                  </div>
                </div>

                {/* Distribution Method */}
                <div className="p-6 border border-gray-600 rounded-lg bg-gray-700/50 mb-6">
                  <h3 className="mb-4 text-lg font-semibold text-white">
                    🎲 Distribution Method
                  </h3>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuestData("distributionMethod", "fcfs")
                      }
                      className={`p-4 rounded-lg border text-left transition-all ${
                        questData.distributionMethod === "fcfs"
                          ? "border-blue-500 bg-blue-900/20 text-blue-300"
                          : "border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500"
                      }`}
                    >
                      <div className="mb-2 text-xl">🏃‍♂️</div>
                      <div className="font-medium">First Come First Serve</div>
                      <div className="mt-1 text-xs text-gray-400">
                        Rewards given instantly to first participants
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateQuestData("distributionMethod", "lottery")}
                      className={`p-4 rounded-lg border text-left transition-all ${
                        questData.distributionMethod === "lottery"
                          ? "border-purple-500 bg-purple-900/20 text-purple-300"
                          : "border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500"
                      }`}
                    >
                      <div className="mb-2 text-xl">🎰</div>
                      <div className="font-medium">Lucky Draw</div>
                      <div className="mt-1 text-xs text-gray-400">
                        Random selection from all participants
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateQuestData("distributionMethod", "equal")}
                      className={`p-4 rounded-lg border text-left transition-all ${
                        questData.distributionMethod === "equal"
                          ? "border-green-500 bg-green-900/20 text-green-300"
                          : "border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500"
                      }`}
                    >
                      <div className="mb-2 text-xl">⚖️</div>
                      <div className="font-medium">Equal Distribution</div>
                      <div className="mt-1 text-xs text-gray-400">
                        Rewards split equally among all participants
                      </div>
                    </button>
                  </div>
                </div>

                {/* Duration Configuration for Lottery and Equal Distribution */}
                {(questData.distributionMethod === "lottery" || questData.distributionMethod === "equal") && (
                  <div className="p-6 border border-gray-600 rounded-lg bg-gray-700/50 mb-6">
                    <h3 className="mb-4 text-lg font-semibold text-white">
                      ⏰ Quest Duration
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-300">
                          Duration (Days)
                        </label>
                        <Input
                          type="number"
                          min="1"
                          max="30"
                          value={questData.durationDays}
                          onChange={(e) => updateQuestData("durationDays", parseInt(e.target.value) || 7)}
                          className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                          required
                        />
                        <p className="mt-1 text-xs text-gray-400">
                          How long should participants have to join?
                        </p>
                      </div>
                      <div>
                        <label className="block mb-2 text-sm font-medium text-gray-300">
                          Quest Ends
                        </label>
                        <div className="p-3 bg-gray-800 border border-gray-600 rounded-lg">
                          <div className="text-white font-medium">
                            {(() => {
                              const endDate = new Date();
                              endDate.setDate(endDate.getDate() + questData.durationDays);
                              return endDate.toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              });
                            })()}
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {questData.distributionMethod === "lottery" 
                              ? "Random winners selected after this date"
                              : "Equal distribution calculated after this date"
                            }
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Reward Configuration */}
                {(questData.rewardType === "points" ||
                  questData.rewardType === "both") && (
                  <div className="p-6 border border-gray-600 rounded-lg bg-gray-700/50 mb-6">
                    <h3 className="mb-4 text-lg font-semibold text-white">
                      💰 Points Configuration
                    </h3>
                    
                    {questData.distributionMethod === "fcfs" && (
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Points per Person
                          </label>
                          <Input
                            type="number"
                            value={questData.rewardAmount}
                            onChange={(e) =>
                              updateQuestData(
                                "rewardAmount",
                                parseInt(e.target.value) || 0
                              )
                            }
                            min="1"
                            max="1000"
                            className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                            inputMode="numeric"
                            pattern="[0-9]*"
                          />
                          <div className="mt-1 text-xs text-gray-400">
                            💡 Each person gets this many points when they complete your quest
                          </div>
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Max Participants
                          </label>
                          <Input
                            type="number"
                            value={questData.maxParticipants}
                            onChange={(e) =>
                              updateQuestData(
                                "maxParticipants",
                                parseInt(e.target.value) || 1
                              )
                            }
                            min="1"
                            max="1000"
                            className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                            inputMode="numeric"
                            pattern="[0-9]*"
                          />
                          <div className="mt-1 text-xs text-gray-400">
                            💡 Maximum number of people who can complete your quest
                          </div>
                        </div>
                      </div>
                    )}

                    {questData.distributionMethod === "lottery" && (
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Points per Winner
                          </label>
                          <Input
                            type="number"
                            value={questData.rewardAmount}
                            onChange={(e) =>
                              updateQuestData(
                                "rewardAmount",
                                parseInt(e.target.value) || 0
                              )
                            }
                            min="1"
                            max="1000"
                            className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                            inputMode="numeric"
                            pattern="[0-9]*"
                          />
                          <div className="mt-1 text-xs text-gray-400">
                            💡 Each selected winner gets this many points (50% of participants will be selected)
                          </div>
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Max Participants
                          </label>
                          <Input
                            type="number"
                            value={questData.maxParticipants}
                            onChange={(e) =>
                              updateQuestData(
                                "maxParticipants",
                                parseInt(e.target.value) || 1
                              )
                            }
                            min="1"
                            max="1000"
                            className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                            inputMode="numeric"
                            pattern="[0-9]*"
                          />
                          <div className="mt-1 text-xs text-gray-400">
                            💡 Maximum number of people who can participate in the lottery
                          </div>
                        </div>
                      </div>
                    )}

                    {questData.distributionMethod === "equal" && (
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Total Points Budget
                          </label>
                          <Input
                            type="number"
                            value={questData.rewardAmount * questData.maxParticipants}
                            onChange={(e) => {
                              const totalBudget = parseInt(e.target.value) || 0;
                              const pointsPerPerson = Math.floor(totalBudget / questData.maxParticipants);
                              updateQuestData("rewardAmount", pointsPerPerson);
                            }}
                            min="1"
                            max="10000"
                            className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                            inputMode="numeric"
                            pattern="[0-9]*"
                          />
                          <div className="mt-1 text-xs text-gray-400">
                            💡 Total points to be split equally among all participants
                          </div>
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Max Participants
                          </label>
                          <Input
                            type="number"
                            value={questData.maxParticipants}
                            onChange={(e) => {
                              const newMax = parseInt(e.target.value) || 1;
                              updateQuestData("maxParticipants", newMax);
                              // Recalculate points per person
                              const totalBudget = questData.rewardAmount * questData.maxParticipants;
                              const pointsPerPerson = Math.floor(totalBudget / newMax);
                              updateQuestData("rewardAmount", pointsPerPerson);
                            }}
                            min="1"
                            max="1000"
                            className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                            inputMode="numeric"
                            pattern="[0-9]*"
                          />
                          <div className="mt-1 text-xs text-gray-400">
                            💡 Number of participants to split the budget among
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Budget Summary */}
                    <div className="p-4 bg-gray-800/50 rounded-lg">
                      <div className="text-sm font-medium text-gray-300 mb-2">📊 Budget Summary</div>
                      <div className="text-xs text-gray-400 space-y-1">
                        {questData.distributionMethod === "fcfs" && (
                          <>
                            <div>• Points per person: {questData.rewardAmount}</div>
                            <div>• Max participants: {questData.maxParticipants}</div>
                            <div>• Total budget: {questData.rewardAmount * questData.maxParticipants} points</div>
                          </>
                        )}
                        {questData.distributionMethod === "lottery" && (
                          <>
                            <div>• Points per winner: {questData.rewardAmount}</div>
                            <div>• Max participants: {questData.maxParticipants}</div>
                            <div>• Expected winners: {Math.floor(questData.maxParticipants * 0.5)}</div>
                            <div>• Total budget: {questData.rewardAmount * Math.floor(questData.maxParticipants * 0.5)} points</div>
                          </>
                        )}
                        {questData.distributionMethod === "equal" && (
                          <>
                            <div>• Total budget: {questData.rewardAmount * questData.maxParticipants} points</div>
                            <div>• Max participants: {questData.maxParticipants}</div>
                            <div>• Points per person: {questData.rewardAmount}</div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Cash Configuration */}
                {questData.rewardType === "cash" && (
                  <div className="p-6 border border-gray-600 rounded-lg bg-gray-700/50 mb-6">
                    <h3 className="mb-4 text-lg font-semibold text-white">
                      💵 Cash Configuration
                    </h3>
                    
                    {questData.distributionMethod === "fcfs" && (
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Cash Amount per Person ($)
                          </label>
                          <Input
                            type="number"
                            value={questData.cashAmount}
                            onChange={(e) =>
                              updateQuestData(
                                "cashAmount",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            min="0.01"
                            max="1000"
                            step="0.01"
                            className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                            inputMode="decimal"
                            pattern="[0-9]*\.?[0-9]*"
                          />
                          <div className="mt-1 text-xs text-gray-400">
                            💡 Each person gets this amount when they complete your quest
                          </div>
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Max Participants
                          </label>
                          <Input
                            type="number"
                            value={questData.maxParticipants}
                            onChange={(e) =>
                              updateQuestData(
                                "maxParticipants",
                                parseInt(e.target.value) || 1
                              )
                            }
                            min="1"
                            max="1000"
                            className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                            inputMode="numeric"
                            pattern="[0-9]*"
                          />
                          <div className="mt-1 text-xs text-gray-400">
                            💡 Maximum number of people who can complete your quest
                          </div>
                        </div>
                      </div>
                    )}

                    {questData.distributionMethod === "lottery" && (
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Cash Amount per Winner ($)
                          </label>
                          <Input
                            type="number"
                            value={questData.cashAmount}
                            onChange={(e) =>
                              updateQuestData(
                                "cashAmount",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            min="0.01"
                            max="1000"
                            step="0.01"
                            className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                            inputMode="decimal"
                            pattern="[0-9]*\.?[0-9]*"
                          />
                          <div className="mt-1 text-xs text-gray-400">
                            💡 Each selected winner gets this amount (50% of participants will be selected)
                          </div>
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Max Participants
                          </label>
                          <Input
                            type="number"
                            value={questData.maxParticipants}
                            onChange={(e) =>
                              updateQuestData(
                                "maxParticipants",
                                parseInt(e.target.value) || 1
                              )
                            }
                            min="1"
                            max="1000"
                            className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                            inputMode="numeric"
                            pattern="[0-9]*"
                          />
                          <div className="mt-1 text-xs text-gray-400">
                            💡 Maximum number of people who can participate in the lottery
                          </div>
                        </div>
                      </div>
                    )}

                    {questData.distributionMethod === "equal" && (
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Total Cash Budget ($)
                          </label>
                          <Input
                            type="number"
                            value={questData.cashAmount * questData.maxParticipants}
                            onChange={(e) => {
                              const totalBudget = parseFloat(e.target.value) || 0;
                              const cashPerPerson = totalBudget / questData.maxParticipants;
                              updateQuestData("cashAmount", cashPerPerson);
                            }}
                            min="0.01"
                            max="10000"
                            step="0.01"
                            className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                            inputMode="decimal"
                            pattern="[0-9]*\.?[0-9]*"
                          />
                          <div className="mt-1 text-xs text-gray-400">
                            💡 Total cash to be split equally among all participants
                          </div>
                        </div>
                        <div>
                          <label className="block mb-2 text-sm font-medium text-gray-300">
                            Max Participants
                          </label>
                          <Input
                            type="number"
                            value={questData.maxParticipants}
                            onChange={(e) => {
                              const newMax = parseInt(e.target.value) || 1;
                              updateQuestData("maxParticipants", newMax);
                              // Recalculate cash per person
                              const totalBudget = questData.cashAmount * questData.maxParticipants;
                              const cashPerPerson = totalBudget / newMax;
                              updateQuestData("cashAmount", cashPerPerson);
                            }}
                            min="1"
                            max="1000"
                            className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                            inputMode="numeric"
                            pattern="[0-9]*"
                          />
                          <div className="mt-1 text-xs text-gray-400">
                            💡 Number of participants to split the budget among
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Budget Summary */}
                    <div className="p-4 bg-gray-800/50 rounded-lg">
                      <div className="text-sm font-medium text-gray-300 mb-2">📊 Budget Summary</div>
                      <div className="text-xs text-gray-400 space-y-1">
                        {questData.distributionMethod === "fcfs" && (
                          <>
                            <div>• Cash per person: ${questData.cashAmount.toFixed(2)}</div>
                            <div>• Max participants: {questData.maxParticipants}</div>
                            <div>• Total budget: ${(questData.cashAmount * questData.maxParticipants).toFixed(2)}</div>
                            <div>• Platform fee (6%): ${(questData.cashAmount * questData.maxParticipants * 0.06).toFixed(2)}</div>
                            <div>• Total cost: ${(questData.cashAmount * questData.maxParticipants * 1.06).toFixed(2)}</div>
                          </>
                        )}
                        {questData.distributionMethod === "lottery" && (
                          <>
                            <div>• Cash per winner: ${questData.cashAmount.toFixed(2)}</div>
                            <div>• Max participants: {questData.maxParticipants}</div>
                            <div>• Expected winners: {Math.floor(questData.maxParticipants * 0.5)}</div>
                            <div>• Total budget: ${(questData.cashAmount * Math.floor(questData.maxParticipants * 0.5)).toFixed(2)}</div>
                            <div>• Platform fee (6%): ${(questData.cashAmount * Math.floor(questData.maxParticipants * 0.5) * 0.06).toFixed(2)}</div>
                            <div>• Total cost: ${(questData.cashAmount * Math.floor(questData.maxParticipants * 0.5) * 1.06).toFixed(2)}</div>
                          </>
                        )}
                        {questData.distributionMethod === "equal" && (
                          <>
                            <div>• Total budget: ${(questData.cashAmount * questData.maxParticipants).toFixed(2)}</div>
                            <div>• Max participants: {questData.maxParticipants}</div>
                            <div>• Cash per person: ${questData.cashAmount.toFixed(2)}</div>
                            <div>• Platform fee (6%): ${(questData.cashAmount * questData.maxParticipants * 0.06).toFixed(2)}</div>
                            <div>• Total cost: ${(questData.cashAmount * questData.maxParticipants * 1.06).toFixed(2)}</div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {(questData.rewardType === "custom" ||
                  questData.rewardType === "both") && (
                  <div className="mb-4 space-y-4">
                    <div>
                      <label className="block mb-2 text-sm font-medium text-gray-300">
                        Custom Reward Title
                      </label>
                      <Input
                        type="text"
                        value={questData.customRewardTitle}
                        onChange={(e) =>
                          updateQuestData("customRewardTitle", e.target.value)
                        }
                        placeholder="e.g., OG Access, 20% Discount, Free Premium"
                        className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                      />
                    </div>
                    <div>
                      <label className="block mb-2 text-sm font-medium text-gray-300">
                        Custom Reward Description
                      </label>
                      <Textarea
                        value={questData.customRewardDescription}
                        onChange={(e) =>
                          updateQuestData(
                            "customRewardDescription",
                            e.target.value
                          )
                        }
                        placeholder="Describe what participants will receive..."
                        rows={3}
                        className="text-white placeholder-gray-400 bg-gray-700 border-gray-600"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="collectEmail"
                        checked={questData.collectEmail}
                        onChange={(e) =>
                          updateQuestData("collectEmail", e.target.checked)
                        }
                        className="w-4 h-4 text-accent-600 bg-gray-700 border-gray-600 rounded focus:ring-accent-500"
                      />
                      <label
                        htmlFor="collectEmail"
                        className="text-sm text-gray-300"
                      >
                        Collect participant email for reward delivery
                      </label>
                    </div>
                  </div>
                )}

                {/* Total Budget Display */}
                {questData.rewardType === "points" && (
                  <div
                    className={`border rounded-lg p-4 mb-4 ${
                      questData.rewardAmount * questData.maxParticipants > 500
                        ? "bg-red-900/20 border-red-500/30"
                        : "bg-blue-900/20 border-blue-500/30"
                    }`}
                  >
                    <div
                      className={`text-sm ${
                        questData.rewardAmount * questData.maxParticipants > 500
                          ? "text-red-200"
                          : "text-blue-200"
                      }`}
                    >
                      <div className="mb-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">💰</span>
                          <span className="font-semibold">
                            Quest Budget Breakdown
                          </span>
                        </div>
                        <div className="mb-2 text-xs text-gray-300">
                          Each participant earns{" "}
                          <strong>{questData.rewardAmount} points</strong> when
                          they complete your quest
                        </div>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <span>
                          <strong>Total Budget:</strong>{" "}
                          {(
                            questData.rewardAmount * questData.maxParticipants
                          ).toLocaleString()}{" "}
                          points
                        </span>
                        <span className="text-xs">Trial Limit: 500 points</span>
                      </div>
                      <div className="w-full h-2 bg-gray-700 rounded-full">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${
                            questData.rewardAmount * questData.maxParticipants >
                            500
                              ? "bg-red-500"
                              : "bg-blue-500"
                          }`}
                          style={{
                            width: `${Math.min(
                              100,
                              ((questData.rewardAmount *
                                questData.maxParticipants) /
                                500) *
                                100
                            )}%`,
                          }}
                        ></div>
                      </div>
                      {questData.rewardAmount * questData.maxParticipants >
                        500 && (
                        <div className="flex items-center mt-2 text-xs text-red-300">
                          ⚠️{" "}
                          <span className="ml-1">
                            Exceeds trial limit! Reduce points per person or max
                            participants.
                          </span>
                        </div>
                      )}
                      {questData.rewardAmount * questData.maxParticipants <=
                        500 && (
                        <div className="flex items-center mt-2 text-xs text-green-300">
                          ✅{" "}
                          <span className="ml-1">
                            Within trial limits -{" "}
                            {500 -
                              questData.rewardAmount *
                                questData.maxParticipants}{" "}
                            points remaining
                          </span>
                        </div>
                      )}
                      <div className="p-2 mt-2 text-xs text-gray-400 border border-gray-600 rounded bg-gray-800/50">
                        💡 <strong>How it works:</strong> You set aside{" "}
                        {(
                          questData.rewardAmount * questData.maxParticipants
                        ).toLocaleString()}{" "}
                        points total. Each person who completes your quest gets{" "}
                        {questData.rewardAmount} points. Once{" "}
                        {questData.maxParticipants} people complete it, your
                        quest is full.
                      </div>
                    </div>
                  </div>
                )}

                {/* Cash Budget Display */}
                {questData.rewardType === "cash" && (
                  <div className="border rounded-lg p-4 mb-4 bg-yellow-900/20 border-yellow-500/30">
                    <div className="text-sm text-yellow-200">
                      <div className="mb-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">💵</span>
                          <span className="font-semibold">
                            Cash Quest Budget Breakdown
                          </span>
                        </div>
                        <div className="mb-2 text-xs text-gray-300">
                          {questData.distributionMethod === "fcfs" && (
                            <>Each participant earns <strong>${questData.cashAmount}</strong> when they complete your quest</>
                          )}
                          {questData.distributionMethod === "lottery" && (
                            <>Each selected winner gets <strong>${questData.cashAmount}</strong> (50% of participants will be selected)</>
                          )}
                          {questData.distributionMethod === "equal" && (
                            <>Each participant earns <strong>${questData.cashAmount}</strong> when they complete your quest</>
                          )}
                        </div>
                      </div>

                      {/* Budget Calculation */}
                      <div className="space-y-2 mb-3">
                        {questData.distributionMethod === "fcfs" && (
                          <>
                            <div className="flex items-center justify-between text-xs">
                              <span>Reward per participant:</span>
                              <span>${questData.cashAmount}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span>Max participants:</span>
                              <span>{questData.maxParticipants}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs border-t border-gray-600 pt-1">
                              <span>Subtotal rewards:</span>
                              <span>
                                $
                                {(
                                  questData.cashAmount * questData.maxParticipants
                                ).toFixed(2)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-xs text-orange-300">
                              <span>Platform fee (6%):</span>
                              <span>
                                $
                                {(
                                  questData.cashAmount *
                                  questData.maxParticipants *
                                  0.06
                                ).toFixed(2)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-xs font-semibold border-t border-gray-600 pt-1 text-yellow-300">
                              <span>Total you pay:</span>
                              <span>
                                $
                                {(
                                  questData.cashAmount *
                                  questData.maxParticipants *
                                  1.06
                                ).toFixed(2)}
                              </span>
                            </div>
                          </>
                        )}
                        
                        {questData.distributionMethod === "lottery" && (
                          <>
                            <div className="flex items-center justify-between text-xs">
                              <span>Reward per winner:</span>
                              <span>${questData.cashAmount}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span>Max participants:</span>
                              <span>{questData.maxParticipants}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span>Expected winners:</span>
                              <span>{Math.floor(questData.maxParticipants * 0.5)}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs border-t border-gray-600 pt-1">
                              <span>Total budget:</span>
                              <span>
                                $
                                {(
                                  questData.cashAmount * Math.floor(questData.maxParticipants * 0.5)
                                ).toFixed(2)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-xs text-orange-300">
                              <span>Platform fee (6%):</span>
                              <span>
                                $
                                {(
                                  questData.cashAmount * Math.floor(questData.maxParticipants * 0.5) * 0.06
                                ).toFixed(2)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-xs font-semibold border-t border-gray-600 pt-1 text-yellow-300">
                              <span>Total you pay:</span>
                              <span>
                                $
                                {(
                                  questData.cashAmount * Math.floor(questData.maxParticipants * 0.5) * 1.06
                                ).toFixed(2)}
                              </span>
                            </div>
                          </>
                        )}
                        
                        {questData.distributionMethod === "equal" && (
                          <>
                            <div className="flex items-center justify-between text-xs">
                              <span>Reward per participant:</span>
                              <span>${questData.cashAmount}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span>Max participants:</span>
                              <span>{questData.maxParticipants}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs border-t border-gray-600 pt-1">
                              <span>Subtotal rewards:</span>
                              <span>
                                $
                                {(
                                  questData.cashAmount * questData.maxParticipants
                                ).toFixed(2)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-xs text-orange-300">
                              <span>Platform fee (6%):</span>
                              <span>
                                $
                                {(
                                  questData.cashAmount *
                                  questData.maxParticipants *
                                  0.06
                                ).toFixed(2)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-xs font-semibold border-t border-gray-600 pt-1 text-yellow-300">
                              <span>Total you pay:</span>
                              <span>
                                $
                                {(
                                  questData.cashAmount *
                                  questData.maxParticipants *
                                  1.06
                                ).toFixed(2)}
                              </span>
                            </div>
                          </>
                        )}
                      </div>

                      <div className="w-full h-2 bg-gray-700 rounded-full">
                        <div
                          className="h-2 rounded-full transition-all duration-300 bg-yellow-500"
                          style={{
                            width: "100%",
                          }}
                        ></div>
                      </div>

                      <div className="flex items-center mt-2 text-xs text-yellow-300">
                        💰{" "}
                        <span className="ml-1">
                          Participants receive: $
                          {(
                            questData.cashAmount * questData.maxParticipants
                          ).toFixed(2)}{" "}
                          | Platform fee: $
                          {(
                            questData.cashAmount *
                            questData.maxParticipants *
                            0.06
                          ).toFixed(2)}
                        </span>
                      </div>

                      <div className="p-2 mt-2 text-xs text-gray-400 border border-gray-600 rounded bg-gray-800/50">
                        💡 <strong>How it works:</strong> You pay $
                        {(
                          questData.cashAmount *
                          questData.maxParticipants *
                          1.06
                        ).toFixed(2)}{" "}
                        total (including 6% platform fee). Each person who
                        completes your quest gets ${questData.cashAmount}. Once{" "}
                        {questData.maxParticipants} people complete it, your
                        quest is full.
                      </div>
                    </div>
                  </div>
                )}

                {questData.rewardType === "custom" && (
                  <div className="p-3 mb-4 border rounded-lg bg-purple-900/20 border-purple-500/30">
                    <div className="text-sm text-purple-200">
                      <strong>Custom Reward:</strong>{" "}
                      {questData.customRewardTitle || "Untitled Reward"}
                      {questData.collectEmail && (
                        <div className="mt-1 text-xs text-purple-300">
                          📧 Will collect participant emails for reward delivery
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {questData.rewardType === "both" && (
                  <div className="mb-4 space-y-3">
                    <div
                      className={`border rounded-lg p-4 ${
                        questData.rewardAmount * questData.maxParticipants > 500
                          ? "bg-red-900/20 border-red-500/30"
                          : "bg-blue-900/20 border-blue-500/30"
                      }`}
                    >
                      <div
                        className={`text-sm ${
                          questData.rewardAmount * questData.maxParticipants >
                          500
                            ? "text-red-200"
                            : "text-blue-200"
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg">💰</span>
                          <span className="font-semibold">Points Budget</span>
                        </div>
                        <div className="mb-2 text-xs text-gray-300">
                          Each participant earns{" "}
                          <strong>{questData.rewardAmount} points</strong> when
                          they complete your quest
                        </div>
                        <div className="mb-2">
                          <strong>Total Budget:</strong>{" "}
                          {(
                            questData.rewardAmount * questData.maxParticipants
                          ).toLocaleString()}{" "}
                          points
                        </div>
                        {questData.rewardAmount * questData.maxParticipants >
                          500 && (
                          <div className="mt-1 text-xs text-red-300">
                            ⚠️ Exceeds trial limit of 500 points
                          </div>
                        )}
                        <div className="p-2 mt-2 text-xs text-gray-400 border border-gray-600 rounded bg-gray-800/50">
                          💡 <strong>How it works:</strong> You set aside{" "}
                          {(
                            questData.rewardAmount * questData.maxParticipants
                          ).toLocaleString()}{" "}
                          points total. Each person who completes your quest
                          gets {questData.rewardAmount} points. Once{" "}
                          {questData.maxParticipants} people complete it, your
                          quest is full.
                        </div>
                      </div>
                    </div>
                    <div className="p-3 border rounded-lg bg-purple-900/20 border-purple-500/30">
                      <div className="text-sm text-purple-200">
                        <strong>Custom Reward:</strong>{" "}
                        {questData.customRewardTitle || "Untitled Reward"}
                        {questData.collectEmail && (
                          <div className="mt-1 text-xs text-purple-300">
                            📧 Will collect participant emails for reward
                            delivery
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>


              {/* Verification Method */}
              <div className="p-6 border border-gray-600 rounded-lg bg-gray-700/50">
                <h3 className="mb-4 text-lg font-semibold text-white">
                  ✅ Verification Method
                </h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => updateQuestData("verification", "simple")}
                    className={`p-4 rounded-lg border text-left transition-all ${
                      questData.verification === "simple"
                        ? "border-gray-600 bg-gray-700 text-gray-300"
                        : "border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500"
                    }`}
                    style={
                      questData.verification === "simple"
                        ? {
                            borderColor: "rgba(0, 255, 136, 0.5)",
                            backgroundColor: "rgba(0, 255, 136, 0.1)",
                            color: "#83EFAA",
                          }
                        : {}
                    }
                  >
                    <div className="mb-2 text-xl">🤝</div>
                    <div className="font-medium">Simple Yes/No</div>
                    <div className="mt-1 text-xs text-gray-400">
                      Ask participants if they completed the task
                    </div>
                    <div className="mt-1 text-xs text-green-400">
                      Instant approval
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateQuestData("verification", "link")}
                    className={`p-4 rounded-lg border text-left transition-all ${
                      questData.verification === "link"
                        ? "border-gray-600 bg-gray-700 text-gray-300"
                        : "border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500"
                    }`}
                    style={
                      questData.verification === "link"
                        ? {
                            borderColor: "rgba(0, 255, 136, 0.5)",
                            backgroundColor: "rgba(0, 255, 136, 0.1)",
                            color: "#83EFAA",
                          }
                        : {}
                    }
                  >
                    <div className="mb-2 text-xl">🔗</div>
                    <div className="font-medium">Link Proof</div>
                    <div className="mt-1 text-xs text-gray-400">
                      Participants provide a link as proof
                    </div>
                    <div className="mt-1 text-xs text-yellow-400">
                      Manual review
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuestData("verification", "screenshot")
                    }
                    className={`p-4 rounded-lg border text-left transition-all ${
                      questData.verification === "screenshot"
                        ? "border-gray-600 bg-gray-700 text-gray-300"
                        : "border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500"
                    }`}
                    style={
                      questData.verification === "screenshot"
                        ? {
                            borderColor: "rgba(0, 255, 136, 0.5)",
                            backgroundColor: "rgba(0, 255, 136, 0.1)",
                            color: "#83EFAA",
                          }
                        : {}
                    }
                  >
                    <div className="mb-2 text-xl">📸</div>
                    <div className="font-medium">Screenshot</div>
                    <div className="mt-1 text-xs text-gray-400">
                      Participants upload a screenshot
                    </div>
                    <div className="mt-1 text-xs text-yellow-400">
                      Manual review
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateQuestData("verification", "text")}
                    className={`p-4 rounded-lg border text-left transition-all ${
                      questData.verification === "text"
                        ? "border-gray-600 bg-gray-700 text-gray-300"
                        : "border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500"
                    }`}
                    style={
                      questData.verification === "text"
                        ? {
                            borderColor: "rgba(0, 255, 136, 0.5)",
                            backgroundColor: "rgba(0, 255, 136, 0.1)",
                            color: "#83EFAA",
                          }
                        : {}
                    }
                  >
                    <div className="mb-2 text-xl">📝</div>
                    <div className="font-medium">Text Response</div>
                    <div className="mt-1 text-xs text-gray-400">
                      Participants write a response
                    </div>
                    <div className="mt-1 text-xs text-yellow-400">
                      Manual review
                    </div>
                  </button>
                </div>
              </div>

              {/* Quest Preview */}
              {questData.title && (
                <div className="p-6 border border-gray-600 rounded-lg bg-gray-700/50">
                  <h3 className="mb-4 text-lg font-semibold text-white">
                    👀 Quest Preview
                  </h3>
                  <div className="p-4 bg-gray-800 border border-gray-600 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-white">
                        {questData.title}
                      </h4>
                      <div className="flex items-center gap-2">
                        <span
                          className="px-2 py-1 text-xs font-medium rounded"
                          style={
                            questData.rewardType === "cash"
                              ? {
                                  backgroundColor: "#FCD34D",
                                  color: "#27272a",
                                }
                              : {
                                  backgroundColor: "#83EFAA",
                                  color: "#27272a",
                                }
                          }
                        >
                          {questData.rewardType === "cash"
                            ? `$${questData.cashAmount}`
                            : `${questData.rewardAmount} points`}
                        </span>
                      </div>
                    </div>
                    <div className="mb-3 text-sm text-gray-300 whitespace-pre-line">
                      {generateQuestDescription()}
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>{questData.maxParticipants} spots available</span>
                      <span>
                        {questData.distributionMethod === "fcfs"
                          ? "First Come First Serve"
                          : questData.distributionMethod === "lottery"
                          ? "Lucky Draw"
                          : "Equal Distribution"}
                      </span>
                      <span>
                        {questData.verification === "simple"
                          ? "Instant verify"
                          : "Manual review"}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 sm:gap-4 pt-4 sm:pt-6">
                <button
                  type="button"
                  onClick={() => navigate("/startup")}
                  className="px-6 sm:px-8 py-2 sm:py-3 font-semibold transition-all duration-200 border rounded-lg sm:rounded-xl text-sm sm:text-base"
                  style={{
                    color: "#d1d5db",
                    borderColor: "rgba(60, 60, 60, 0.5)",
                    backgroundColor: "rgba(17, 17, 17, 0.8)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = "#83EFAA";
                    e.currentTarget.style.borderColor =
                      "rgba(0, 255, 136, 0.5)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = "#d1d5db";
                    e.currentTarget.style.borderColor = "rgba(60, 60, 60, 0.5)";
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !questData.title.trim()}
                  className="flex items-center justify-center flex-1 px-6 sm:px-8 py-2 sm:py-3 text-base sm:text-lg font-semibold transition-all duration-200 rounded-lg sm:rounded-xl"
                  style={{
                    background:
                      loading || !questData.title.trim()
                        ? "rgba(0, 255, 136, 0.5)"
                        : "#83EFAA",
                    color: "#27272a",
                    boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                    cursor:
                      loading || !questData.title.trim()
                        ? "not-allowed"
                        : "pointer",
                  }}
                  onMouseEnter={(e) => {
                    if (!loading && questData.title.trim()) {
                      e.currentTarget.style.boxShadow =
                        "0 4px 20px rgba(0, 255, 136, 0.5)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow =
                      "0 2px 10px rgba(0, 255, 136, 0.3)";
                  }}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 sm:w-5 sm:h-5 mr-2 border-2 border-black rounded-full animate-spin border-t-transparent"></div>
                      <span className="hidden sm:inline">
                        Creating Quest...
                      </span>
                      <span className="sm:hidden">Creating...</span>
                    </>
                  ) : (
                    <>
                      <Rocket className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                      <span className="hidden sm:inline">
                        Create & Launch Quest
                      </span>
                      <span className="sm:hidden">Create Quest</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        onClose={() => setConfirmationModal(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmationModal.onConfirm}
        title={confirmationModal.title}
        message={confirmationModal.message}
        type={confirmationModal.type}
      />

      {/* Lifetime OG CTA Modal */}
      {showLifetimeOG && (
        <LifetimeOGCTA
          variant="modal"
          onSubscribe={() => {
            // TODO: Implement lifetime OG subscription
            showSuccess("Coming Soon!", "Lifetime OG subscription will be available soon!");
            setShowLifetimeOG(false);
          }}
          onDismiss={() => setShowLifetimeOG(false)}
        />
      )}
    </div>
  );
}
