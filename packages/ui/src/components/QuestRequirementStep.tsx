import type { AvailableQuest, CampaignEligibility } from "@rocketo/domain";
import { ArrowRight, Award, CheckCircle, Target, Users } from "lucide-react";

interface QuestRequirementStepProps {
  eligibility: CampaignEligibility;
  availableQuests: AvailableQuest[];
  onCompleteQuest: (campaignId: string) => void;
  onSkipRequirement?: () => void;
  onContinue: () => void;
}

export function QuestRequirementStep({
  eligibility,
  availableQuests,
  onCompleteQuest,
  onSkipRequirement,
  onContinue,
}: QuestRequirementStepProps) {
  const { questCompletion, isEligible, requirementMessage } = eligibility;

  if (isEligible) {
    return (
      <div className="space-y-4 sm:space-y-6">
        {/* Success State */}
        <div
          className="p-4 sm:p-6 border rounded-xl sm:rounded-2xl backdrop-blur-sm"
          style={{
            backgroundColor: "rgba(17, 17, 17, 0.8)",
            borderColor: "rgba(0, 255, 136, 0.3)",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
          }}
        >
          <div className="flex items-start space-x-2 sm:space-x-3">
            <CheckCircle className="h-6 w-6 sm:h-8 sm:w-8 text-green-400 flex-shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <h3 className="text-base sm:text-lg font-semibold text-green-400">
                Quest Requirement Met! ✅
              </h3>
              <p className="text-sm sm:text-base text-gray-300 mt-1">
                {requirementMessage}
              </p>
            </div>
          </div>
        </div>

        {/* Quest Completion Summary */}
        <div
          className="p-4 sm:p-6 border rounded-xl sm:rounded-2xl backdrop-blur-sm"
          style={{
            backgroundColor: "rgba(17, 17, 17, 0.8)",
            borderColor: "rgba(0, 255, 136, 0.2)",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
          }}
        >
          <div className="mb-4 sm:mb-6">
            <h3 className="text-base sm:text-lg font-semibold text-white flex items-center">
              <Award className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-yellow-400" />
              Your Quest Journey
            </h3>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div
                className="p-3 sm:p-4 rounded-lg sm:rounded-xl"
                style={{
                  backgroundColor: "rgba(0, 255, 136, 0.1)",
                  borderColor: "rgba(0, 255, 136, 0.2)",
                }}
              >
                <div className="text-xl sm:text-2xl font-bold text-green-400">
                  {questCompletion.completedQuestsCount}
                </div>
                <div className="text-xs sm:text-sm text-gray-400">
                  Quests Completed
                </div>
              </div>
              <div
                className="p-3 sm:p-4 rounded-lg sm:rounded-xl"
                style={{
                  backgroundColor: "rgba(0, 255, 170, 0.1)",
                  borderColor: "rgba(0, 255, 170, 0.2)",
                }}
              >
                <div
                  className="text-xl sm:text-2xl font-bold"
                  style={{ color: "#83EFAA" }}
                >
                  {questCompletion.totalQuestsAttempted}
                </div>
                <div className="text-xs sm:text-sm text-gray-400">
                  Total Attempted
                </div>
              </div>
            </div>

            {questCompletion.questDetails.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-2 sm:mb-3">
                  Recent Completions:
                </h4>
                <div className="space-y-2 sm:space-y-3">
                  {questCompletion.questDetails
                    .slice(0, 3)
                    .map((quest, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 sm:p-4 rounded-lg sm:rounded-xl"
                        style={{
                          backgroundColor: "rgba(60, 60, 60, 0.3)",
                          borderColor: "rgba(60, 60, 60, 0.2)",
                        }}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-sm sm:text-base font-medium text-white truncate">
                            {quest.campaignTitle}
                          </div>
                          <div className="text-xs sm:text-sm text-gray-400 truncate">
                            {quest.startupName}
                          </div>
                        </div>
                        <div className="text-right ml-2 sm:ml-4 flex-shrink-0">
                          <div className="text-sm sm:text-base font-medium text-yellow-400">
                            +{quest.rewardPoints} points
                          </div>
                          <div className="text-xs text-gray-400">
                            {new Date(quest.completedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={onContinue}
            className="px-4 sm:px-6 py-2 sm:py-3 font-semibold transition-all duration-200 rounded-lg sm:rounded-xl text-sm sm:text-base flex items-center"
            style={{
              background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
              color: "#000",
              boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow =
                "0 4px 20px rgba(0, 255, 136, 0.5)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow =
                "0 2px 10px rgba(0, 255, 136, 0.3)";
            }}
          >
            <span className="hidden sm:inline">
              Continue to Campaign Creation
            </span>
            <span className="sm:hidden">Continue</span>
            <ArrowRight className="h-4 w-4 ml-2" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Requirement Not Met */}

      {/* Why This Requirement Exists */}
      <div
        className="p-4 sm:p-6 border rounded-xl sm:rounded-2xl backdrop-blur-sm"
        style={{
          backgroundColor: "rgba(17, 17, 17, 0.8)",
          borderColor: "rgba(0, 255, 136, 0.2)",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
        }}
      >
        <div className="mb-4 sm:mb-6">
          <h3 className="text-base sm:text-lg font-semibold text-white flex items-center">
            <Target className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-blue-400" />
            Why Explore Other Projects First?
          </h3>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div
              className="p-3 sm:p-4 rounded-lg sm:rounded-xl"
              style={{
                backgroundColor: "rgba(0, 255, 136, 0.1)",
                borderColor: "rgba(0, 255, 136, 0.2)",
              }}
            >
              <div
                className="text-xl sm:text-2xl mb-2"
                style={{ color: "#83EFAA" }}
              >
                🎯
              </div>
              <h4 className="font-medium text-white mb-1 text-sm sm:text-base">
                See What Works
              </h4>
              <p className="text-xs sm:text-sm text-gray-400">
                Discover successful quest patterns and see what engages users
                most
              </p>
            </div>
            <div
              className="p-3 sm:p-4 rounded-lg sm:rounded-xl"
              style={{
                backgroundColor: "rgba(0, 255, 170, 0.1)",
                borderColor: "rgba(0, 255, 170, 0.2)",
              }}
            >
              <div
                className="text-xl sm:text-2xl mb-2"
                style={{ color: "#83EFAA" }}
              >
                💡
              </div>
              <h4 className="font-medium text-white mb-1 text-sm sm:text-base">
                Design Better Quests
              </h4>
              <p className="text-xs sm:text-sm text-gray-400">
                Create more engaging quests based on real user experience
              </p>
            </div>
            <div
              className="p-3 sm:p-4 rounded-lg sm:rounded-xl sm:col-span-2 lg:col-span-1"
              style={{
                backgroundColor: "rgba(0, 255, 85, 0.1)",
                borderColor: "rgba(0, 255, 85, 0.2)",
              }}
            >
              <div
                className="text-xl sm:text-2xl mb-2"
                style={{ color: "#83EFAA" }}
              >
                🤝
              </div>
              <h4 className="font-medium text-white mb-1 text-sm sm:text-base">
                Join the Community
              </h4>
              <p className="text-xs sm:text-sm text-gray-400">
                Participate in the ecosystem before contributing to it
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Available Quests */}
      <div
        className="p-4 sm:p-6 border rounded-xl sm:rounded-2xl backdrop-blur-sm"
        style={{
          backgroundColor: "rgba(17, 17, 17, 0.8)",
          borderColor: "rgba(0, 255, 136, 0.2)",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
        }}
      >
        <div className="mb-4 sm:mb-6">
          <h3 className="text-base sm:text-lg font-semibold text-white flex items-center">
            <Users className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-green-400" />
            🚀 Explore These Active Projects
          </h3>
          <p className="text-gray-400 text-xs sm:text-sm mt-1 sm:mt-2">
            Click on any quest below to explore and complete it. You only need
            to complete 1 quest to unlock quest creation! Showing latest quests first.
          </p>
        </div>
        <div>
          {availableQuests.length > 0 ? (
            <div className="space-y-3 sm:space-y-4">
              {availableQuests.slice(0, 8).map((quest) => (
                <div
                  key={quest.taskId}
                  className="p-3 sm:p-4 rounded-lg sm:rounded-xl hover:scale-[1.02] transition-all duration-200 cursor-pointer border"
                  style={{
                    backgroundColor: "rgba(60, 60, 60, 0.3)",
                    borderColor: "rgba(60, 60, 60, 0.2)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(59, 130, 246, 0.5)";
                    e.currentTarget.style.backgroundColor =
                      "rgba(60, 60, 60, 0.5)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "rgba(60, 60, 60, 0.2)";
                    e.currentTarget.style.backgroundColor =
                      "rgba(60, 60, 60, 0.3)";
                  }}
                  onClick={() => onCompleteQuest(quest.campaignId)}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 sm:space-x-3">
                        {quest.startupLogo && (
                          <img
                            src={quest.startupLogo}
                            alt={quest.startupName}
                            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover border-2 border-gray-600 flex-shrink-0"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <h4 className="font-medium text-white text-sm sm:text-base sm:text-lg truncate">
                            {quest.title}
                          </h4>
                          <p className="text-xs sm:text-sm text-gray-400 truncate">
                            by{" "}
                            <span className="text-blue-400 font-medium">
                              {quest.startupName}
                            </span>{" "}
                            • {quest.campaignTitle}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-300 mt-2 line-clamp-2">
                        {quest.instructions}
                      </p>
                      <div className="flex items-center space-x-3 sm:space-x-4 mt-2 sm:mt-3">
                        <div className="flex items-center space-x-1 text-xs text-gray-400">
                          <span>🎯</span>
                          <span>
                            {quest.requiresProof
                              ? "Proof Required"
                              : "Auto-Verify"}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1 text-xs text-gray-400">
                          <span>👥</span>
                          <span>{quest.maxCompletions} slots</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end space-x-3 sm:space-x-4 sm:ml-4">
                      <div className="text-right">
                        <div
                          className="text-lg sm:text-xl font-bold"
                          style={{ color: "#83EFAA" }}
                        >
                          +{quest.rewardPoints}
                        </div>
                        <div className="text-xs text-gray-400">points</div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onCompleteQuest(quest.campaignId);
                        }}
                        className="px-3 sm:px-6 py-2 sm:py-3 font-medium transition-all duration-200 rounded-lg sm:rounded-xl text-xs sm:text-sm flex items-center"
                        style={{
                          background:
                            "linear-gradient(135deg, #83EFAA, #83EFAA)",
                          color: "#000",
                          boxShadow: "0 2px 8px rgba(0, 255, 136, 0.3)",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.boxShadow =
                            "0 4px 16px rgba(0, 255, 136, 0.5)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.boxShadow =
                            "0 2px 8px rgba(0, 255, 136, 0.3)";
                        }}
                      >
                        <span className="hidden sm:inline">Explore Quest</span>
                        <span className="sm:hidden">Explore</span>
                        <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1 sm:ml-2" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 sm:py-8">
              <div className="text-gray-400 text-base sm:text-lg mb-2">
                🔍 No Active Quests Found
              </div>
              <p className="text-gray-500 text-xs sm:text-sm mb-3 sm:mb-4">
                We're working on getting more exciting projects for you to
                explore!
              </p>
              <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm text-gray-400">
                <p>• Check back in a few hours for new quests</p>
                <p>
                  • Visit the{" "}
                  <a href="/browse" className="text-blue-400 hover:underline">
                    Browse Quests
                  </a>{" "}
                  page
                </p>
                <p>• Contact support if you believe this is an error</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Alternative Actions */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">
        <div className="text-xs sm:text-sm text-gray-400">
          Need help? Contact support if you believe this is an error
        </div>
        {onSkipRequirement && (
          <button
            onClick={onSkipRequirement}
            className="px-4 sm:px-6 py-2 sm:py-3 font-semibold transition-all duration-200 border rounded-lg sm:rounded-xl text-xs sm:text-sm self-start sm:self-auto"
            style={{
              color: "#d1d5db",
              borderColor: "rgba(60, 60, 60, 0.5)",
              backgroundColor: "rgba(17, 17, 17, 0.8)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "#83EFAA";
              e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "#d1d5db";
              e.currentTarget.style.borderColor = "rgba(60, 60, 60, 0.5)";
            }}
          >
            Skip Requirement
          </button>
        )}
      </div>
    </div>
  );
}
