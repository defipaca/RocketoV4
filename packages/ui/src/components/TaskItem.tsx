import type { Submission, Task } from "@rocketo/domain";
import {
  Award,
  CheckCircle,
  Clock,
  ExternalLink,
  Github,
  Instagram,
  Play,
  Twitter,
  Zap,
} from "lucide-react";
import { Badge } from "./Badge";
import { MarkdownText } from "./MarkdownText";

// Discord Icon Component
const DiscordIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
  </svg>
);

export interface TaskItemProps {
  task: Task;
  submission?: Submission;
  onSubmitProof: (taskId: string) => void;
  disabled?: boolean;
  showSignupPrompt?: boolean;
  onSignUp?: () => void;
  quickVerifyEnabled?: boolean;
  onQuickVerify?: (taskId: string) => void;
}

export function TaskItem({
  task,
  submission,
  onSubmitProof,
  disabled = false,
  showSignupPrompt = false,
  onSignUp,
  quickVerifyEnabled = false,
  onQuickVerify,
}: TaskItemProps) {
  // Generate external links for social media tasks
  const getExternalLink = (task: Task) => {
    const title = task.title.toLowerCase();
    const instructions = task.instructionsMd.toLowerCase();

    // Extract URLs from markdown instructions using regex
    const urlRegex = /(https?:\/\/[^\s)]+)(?=\)|$|\s)/g;
    const urls = instructions.match(urlRegex);

    if (urls && urls.length > 0) {
      const url = urls[0];
      if (url.includes("twitter.com") || url.includes("x.com")) {
        return { url, platform: "Twitter", icon: Twitter };
      } else if (url.includes("github.com")) {
        return { url, platform: "GitHub", icon: Github };
      } else if (url.includes("discord.gg") || url.includes("discord.com")) {
        return { url, platform: "Discord", icon: DiscordIcon };
      } else if (url.includes("instagram.com")) {
        return { url, platform: "Instagram", icon: Instagram };
      } else {
        return { url, platform: "External", icon: ExternalLink };
      }
    }

    // Fallback to hardcoded patterns for demo data
    if (
      title.includes("twitter") ||
      title.includes("follow") ||
      title.includes("retweet")
    ) {
      if (title.includes("@acmeapp") || instructions.includes("@acmeapp")) {
        return {
          url: "https://twitter.com/AcmeApp",
          platform: "Twitter",
          icon: Twitter,
        };
      }
      return { url: "https://twitter.com", platform: "Twitter", icon: Twitter };
    }

    if (
      title.includes("github") ||
      title.includes("star") ||
      title.includes("repository")
    ) {
      if (
        title.includes("acme/devlens") ||
        instructions.includes("acme/devlens")
      ) {
        return {
          url: "https://github.com/acme/devlens",
          platform: "GitHub",
          icon: Github,
        };
      }
      return { url: "https://github.com", platform: "GitHub", icon: Github };
    }

    if (
      title.includes("discord") ||
      title.includes("join") ||
      title.includes("server")
    ) {
      return {
        url: "https://discord.gg/qqsBY9n7Kb",
        platform: "Discord",
        icon: DiscordIcon,
      };
    }

    if (title.includes("instagram") || title.includes("@acme.app")) {
      return {
        url: "https://instagram.com/acme.app",
        platform: "Instagram",
        icon: Instagram,
      };
    }

    return null;
  };

  const externalLink = getExternalLink(task);
  const getStatusBadge = () => {
    if (showSignupPrompt) {
      return (
        <Badge
          variant="info"
          className="bg-gradient-to-r from-accent-500/30 to-primary-500/30 text-accent-200 border-accent-400/50 shadow-accent-500/20 font-bold"
        >
          Sign Up Required
        </Badge>
      );
    }

    // Check if quest is full first
    if (isQuestFull && !submission) {
      return (
        <Badge
          variant="error"
          className="bg-red-500/20 text-red-300 border-red-400/50 shadow-red-500/20 font-bold"
        >
          Quest Full
        </Badge>
      );
    }

    if (!submission) {
      return (
        <Badge
          variant="default"
          className="bg-gray-700/50 text-gray-300 border-gray-500/50"
        >
          Not Started
        </Badge>
      );
    }

    switch (submission.status) {
      case "pending":
        // Show pending status with auto-approval note for beta
        return (
          <Badge
            variant="warning"
            className="bg-amber-500/20 text-amber-300 border-amber-400/50 shadow-amber-500/20 animate-pulse font-bold"
          >
            Processing... (+{task.rewardPoints} points)
          </Badge>
        );
      case "approved":
        return (
          <Badge
            variant="success"
            className="bg-emerald-500/20 text-emerald-300 border-emerald-400/50 shadow-emerald-500/20 font-bold"
          >
            Completed (+{task.rewardPoints} points)
          </Badge>
        );
      case "rejected":
        return (
          <Badge
            variant="error"
            className="bg-red-500/20 text-red-300 border-red-400/50 shadow-red-500/20 font-bold"
          >
            Try Again
          </Badge>
        );
      default:
        return <Badge variant="default">Unknown</Badge>;
    }
  };

  const getTaskTypeIcon = () => {
    switch (task.type) {
      case "visit":
        return (
          <ExternalLink className="h-5 w-5" style={{ color: "#83EFAA" }} />
        );
      case "signup":
        return <CheckCircle className="h-5 w-5" style={{ color: "#83EFAA" }} />;
      case "share":
        return <CheckCircle className="h-5 w-5" style={{ color: "#83EFAA" }} />;
      default:
        return <Award className="h-5 w-5" style={{ color: "#83EFAA" }} />;
    }
  };

  const isCompleted = submission?.status === "approved";
  const isPending = submission?.status === "pending";
  const canInteract = !showSignupPrompt && !submission;

  // Calculate quest status based on slots and points
  const remainingSlots =
    typeof task.remainingSlots === "number"
      ? task.remainingSlots
      : task.maxCompletions;
  const isQuestFull = remainingSlots <= 0;

  // Debug logging for quest status (only in development)
  if (process.env.NODE_ENV === "development") {
    console.log(`🔍 TaskItem ${task.id}:`, {
      title: task.title,
      maxCompletions: task.maxCompletions,
      remainingSlots: task.remainingSlots,
      calculatedRemainingSlots: remainingSlots,
      isQuestFull,
      submission: submission?.status,
    });
  }

  return (
    <div id={`task-${task.id}`} className="relative">
      {/* Quest Completed Overlay */}
      {isQuestFull && !isCompleted && (
        <div className="absolute top-4 right-4 z-20">
          <div className="bg-red-500/20 backdrop-blur-sm border border-red-400/50 text-red-300 px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 shadow-red-500/20">
            <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
            <span>Quest Full</span>
          </div>
        </div>
      )}

      <div
        className={`border-l-4 transition-all duration-300 hover:shadow-xl rounded-xl border ${
          isCompleted
            ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 shadow-lg opacity-60 grayscale-[0.2]"
            : isPending
            ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 shadow-lg"
            : isQuestFull
            ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 shadow-lg opacity-60 grayscale-[0.2]"
            : canInteract
            ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 hover:shadow-lg"
            : "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"
        } border-gray-600/30`}
        style={{
          borderLeftColor: isCompleted
            ? "#83EFAA"
            : isPending
            ? "#83EFAA"
            : isQuestFull
            ? "#ff0000"
            : canInteract
            ? "#83EFAA"
            : "#6b7280",
          boxShadow: isCompleted
            ? "0 2px 10px rgba(0, 255, 136, 0.1)"
            : isPending
            ? "0 2px 10px rgba(0, 255, 136, 0.1)"
            : isQuestFull
            ? "0 2px 10px rgba(255, 0, 0, 0.1)"
            : canInteract
            ? "0 2px 10px rgba(0, 255, 136, 0.1)"
            : "0 2px 10px rgba(0, 0, 0, 0.1)",
        }}
      >
        <div className="p-4 sm:p-6 lg:p-6">
          <div className="flex flex-col mb-4 gap-4">
            {/* Title and Content Section */}
            <div className="flex items-start gap-3 sm:gap-4 lg:gap-6 flex-1 min-w-0 w-full">
              <div
                className="p-3 sm:p-4 lg:p-4 rounded-xl transition-colors flex-shrink-0 backdrop-blur-sm border"
                style={{
                  backgroundColor: isCompleted
                    ? "rgba(0, 255, 136, 0.2)"
                    : isPending
                    ? "rgba(0, 255, 136, 0.2)"
                    : isQuestFull
                    ? "rgba(255, 0, 0, 0.2)"
                    : "rgba(0, 255, 136, 0.2)",
                  borderColor: isCompleted
                    ? "rgba(0, 255, 136, 0.3)"
                    : isPending
                    ? "rgba(0, 255, 136, 0.3)"
                    : isQuestFull
                    ? "rgba(255, 0, 0, 0.3)"
                    : "rgba(0, 255, 136, 0.3)",
                  boxShadow: isCompleted
                    ? "0 2px 10px rgba(0, 255, 136, 0.2)"
                    : isPending
                    ? "0 2px 10px rgba(0, 255, 136, 0.2)"
                    : isQuestFull
                    ? "0 2px 10px rgba(255, 0, 0, 0.2)"
                    : "0 2px 10px rgba(0, 255, 136, 0.2)",
                }}
              >
                {getTaskTypeIcon()}
              </div>
              <div className="flex-1 min-w-0 w-full">
                <h4 className="font-semibold text-white mb-3 text-lg sm:text-xl leading-tight">
                  {task.title}
                </h4>
                <div className="mb-4">
                  <MarkdownText className="text-gray-300 leading-relaxed text-base sm:text-lg max-w-full">
                    {task.instructionsMd}
                  </MarkdownText>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 lg:gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className="flex items-center gap-2 px-3 py-2 rounded-lg border"
                      style={{
                        backgroundColor: "rgba(0, 255, 136, 0.1)",
                        borderColor: "rgba(0, 255, 136, 0.2)",
                      }}
                    >
                      <Award className="h-4 w-4" style={{ color: "#83EFAA" }} />
                      <span
                        className="font-semibold text-sm"
                        style={{ color: "#83EFAA" }}
                      >
                        {task.rewardPoints} points
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">per task</span>
                  </div>
                  {task.maxCompletions && task.maxCompletions > 0 && (
                    <div className="flex items-center gap-2 bg-gray-700/30 px-3 py-2 rounded-lg border border-gray-600/30">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span
                        className={`${
                          isQuestFull
                            ? "text-red-300 font-medium"
                            : "text-gray-300"
                        } text-sm`}
                      >
                        {isQuestFull
                          ? "Quest Full"
                          : typeof task.remainingSlots === "number"
                          ? `${Math.max(0, task.remainingSlots)} spots left`
                          : `${task.maxCompletions} spots left`}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Status Badge - Now positioned below content to prevent text compression */}
            <div className="flex justify-start sm:justify-end">
              {getStatusBadge()}
            </div>
          </div>

          {submission?.status === "rejected" && submission.reviewNote && (
            <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 mb-4">
              <p className="text-sm text-red-200">
                <strong>Rejection reason:</strong> {submission.reviewNote}
              </p>
            </div>
          )}

          {canInteract && (
            <div className="pt-4 border-t border-gray-700">
              <div className="flex flex-col gap-3">
                {/* Prominent external link button - always visible for better UX */}
                {externalLink && (
                  <div
                    className="mb-4 p-4 sm:p-5 border rounded-xl backdrop-blur-sm"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(0, 255, 170, 0.1), transparent)",
                      borderColor: "rgba(0, 255, 136, 0.3)",
                    }}
                  >
                    <div className="mb-3">
                      <h5
                        className="text-sm font-bold mb-2 flex items-center gap-2"
                        style={{ color: "#83EFAA" }}
                      >
                        <div
                          className="w-2 h-2 rounded-full animate-pulse"
                          style={{ backgroundColor: "#83EFAA" }}
                        />
                        Action Required
                      </h5>
                      <p className="text-sm text-gray-300 leading-relaxed">
                        Click the button below to complete this task on{" "}
                        {externalLink.platform}
                      </p>
                    </div>
                    <a
                      href={externalLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-3 px-5 py-3 text-white rounded-lg font-semibold transition-all duration-300 transform hover:scale-[1.02] shadow-md w-full justify-center border text-sm"
                      style={{
                        background: "linear-gradient(135deg, #06b6d4, #10b981, #3b82f6)",
                        color: "#ffffff",
                        borderColor: "rgba(6, 182, 212, 0.3)",
                        boxShadow: "0 2px 8px rgba(6, 182, 212, 0.2)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow =
                          "0 4px 16px rgba(6, 182, 212, 0.3)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow =
                          "0 2px 8px rgba(6, 182, 212, 0.2)";
                      }}
                    >
                      <externalLink.icon className="h-5 w-5" />
                      <span>Go to {externalLink.platform}</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <p className="text-sm text-gray-400 mt-3 text-center leading-relaxed">
                      <span className="inline-flex items-center gap-1">
                        <div
                          className="w-1 h-1 rounded-full"
                          style={{ backgroundColor: "#83EFAA" }}
                        />
                        Complete the action, then return here to claim your{" "}
                        {task.rewardPoints} points!
                      </span>
                    </p>
                  </div>
                )}

                {/* Fallback CTA for tasks without detected external links */}
                {!externalLink && (
                  <div
                    className="mb-4 p-4 sm:p-5 border rounded-xl backdrop-blur-sm"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(0, 255, 170, 0.1), transparent)",
                      borderColor: "rgba(0, 255, 136, 0.3)",
                    }}
                  >
                    <div className="mb-3">
                      <h5
                        className="text-sm font-bold mb-2 flex items-center gap-2"
                        style={{ color: "#83EFAA" }}
                      >
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: "#83EFAA" }}
                        />
                        Task Instructions
                      </h5>
                      <p className="text-sm text-gray-300 leading-relaxed mb-3">
                        Follow the instructions above, then click "{quickVerifyEnabled ? "Submit Proof" : "Start Task"}"
                        to submit your proof
                      </p>
                      <div className="text-sm text-gray-400 text-center leading-relaxed">
                        <span className="inline-flex items-center gap-1">
                          <div
                            className="w-1 h-1 rounded-full"
                            style={{ backgroundColor: "#83EFAA" }}
                          />
                          Look for clickable links in the instructions above, or
                          follow the steps manually
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Primary action buttons */}
                <div className="flex flex-col gap-4">
                  {quickVerifyEnabled &&
                    (task.type === "share" ||
                      task.type === "visit" ||
                      task.type === "signup") && (
                      <button
                        onClick={() => onQuickVerify && onQuickVerify(task.id)}
                        disabled={disabled}
                        className="w-full py-4 font-bold text-base flex items-center justify-center transition-all duration-200 rounded-lg"
                        style={{
                          background:
                            "linear-gradient(135deg, #83EFAA, #83EFAA)",
                          color: "#000",
                          boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                        }}
                        onMouseEnter={(e) => {
                          if (!disabled) {
                            e.currentTarget.style.boxShadow =
                              "0 4px 20px rgba(0, 255, 136, 0.5)";
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.boxShadow =
                            "0 2px 10px rgba(0, 255, 136, 0.3)";
                        }}
                      >
                        <Zap className="h-4 w-4 mr-2" />
                        Quick Complete
                      </button>
                    )}
                  <button
                    onClick={() => onSubmitProof(task.id)}
                    disabled={disabled}
                    className="w-full py-4 font-bold text-base flex items-center justify-center transition-all duration-200 border rounded-lg"
                    style={{
                      color: disabled ? "#6b7280" : "#83EFAA",
                      borderColor: disabled
                        ? "rgba(107, 114, 128, 0.3)"
                        : "rgba(0, 255, 136, 0.3)",
                      backgroundColor: disabled
                        ? "rgba(17, 17, 17, 0.5)"
                        : "rgba(17, 17, 17, 0.8)",
                    }}
                    onMouseEnter={(e) => {
                      if (!disabled) {
                        e.currentTarget.style.borderColor =
                          "rgba(0, 255, 136, 0.5)";
                        e.currentTarget.style.backgroundColor =
                          "rgba(0, 255, 136, 0.1)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!disabled) {
                        e.currentTarget.style.borderColor =
                          "rgba(0, 255, 136, 0.3)";
                        e.currentTarget.style.backgroundColor =
                          "rgba(17, 17, 17, 0.8)";
                      }
                    }}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {quickVerifyEnabled ? "Submit Proof" : "Start Task"}
                  </button>
                </div>

                {/* Help text */}
                {quickVerifyEnabled && (
                  <div
                    className="border rounded-xl p-4 backdrop-blur-sm"
                    style={{
                      backgroundColor: "rgba(0, 255, 136, 0.1)",
                      borderColor: "rgba(0, 255, 136, 0.3)",
                    }}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Zap
                          className="h-4 w-4 flex-shrink-0"
                          style={{ color: "#83EFAA" }}
                        />
                        <p className="text-sm" style={{ color: "#83EFAA" }}>
                          <strong>Quick Complete:</strong> Click if you've
                          already done this task.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-4 w-4 flex-shrink-0"></div>
                        <p className="text-sm" style={{ color: "#83EFAA" }}>
                          <strong>Submit Proof:</strong> Upload evidence if
                          needed.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {isPending && (
            <div className="pt-4 border-t border-gray-600/30">
              <div
                className="border rounded-xl p-5 backdrop-blur-sm"
                style={{
                  backgroundColor: "rgba(0, 255, 136, 0.1)",
                  borderColor: "rgba(0, 255, 136, 0.3)",
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-5 w-5 rounded-full flex items-center justify-center animate-pulse"
                    style={{ backgroundColor: "#83EFAA" }}
                  >
                    <span
                      className="text-xs font-bold"
                      style={{ color: "#000" }}
                    >
                      ✓
                    </span>
                  </div>
                  <p className="text-sm" style={{ color: "#83EFAA" }}>
                    <strong>QUEST COMPLETE!</strong> You've earned{" "}
                    <strong>+{task.rewardPoints} points</strong> - Level up your
                    adventure!
                  </p>
                </div>
              </div>
            </div>
          )}

          {isCompleted && (
            <div className="pt-4 border-t border-gray-600/30">
              <div
                className="border rounded-xl p-5 backdrop-blur-sm"
                style={{
                  backgroundColor: "rgba(0, 255, 136, 0.1)",
                  borderColor: "rgba(0, 255, 136, 0.3)",
                }}
              >
                <div className="flex items-center gap-3">
                  <CheckCircle
                    className="h-5 w-5"
                    style={{ color: "#83EFAA" }}
                  />
                  <p className="text-sm" style={{ color: "#83EFAA" }}>
                    <strong>Task completed!</strong> You earned{" "}
                    <strong>{task.rewardPoints} points</strong>!
                  </p>
                </div>
              </div>
            </div>
          )}

          {showSignupPrompt && (
            <div className="pt-4 border-t border-gray-600/30">
              <div 
                className="border-2 rounded-2xl p-6 shadow-xl backdrop-blur-sm"
                style={{
                  background: "linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(0, 255, 170, 0.08))",
                  borderColor: "rgba(0, 255, 136, 0.3)",
                  boxShadow: "0 4px 16px rgba(0, 255, 136, 0.15)",
                }}
              >
                <div className="text-center">
                  <div className="mb-4">
                    <div 
                      className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-3 shadow-lg border"
                      style={{
                        background: "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
                        borderColor: "#83EFAA",
                        boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                      }}
                    >
                      <span className="text-2xl">⚡</span>
                    </div>
                    <h3 
                      className="text-lg font-bold mb-2"
                      style={{ color: "#83EFAA" }}
                    >
                      Ready to Earn {task.rewardPoints} Points?
                    </h3>
                    <p className="text-sm text-gray-300 mb-4">
                      Join our community to complete this quest and start
                      earning rewards
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={onSignUp}
                      className="px-8 py-4 font-bold text-base transition-all duration-300 transform hover:scale-105 border rounded-xl flex items-center justify-center text-gray-800 shadow-lg hover:shadow-xl"
                      style={{
                        background: "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
                        borderColor: "#83EFAA",
                        boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = "0 4px 20px rgba(0, 255, 136, 0.5)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = "0 2px 10px rgba(0, 255, 136, 0.3)";
                      }}
                    >
                      Join Community & Start Quest
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
