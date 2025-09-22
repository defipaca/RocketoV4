import React from 'react';
import { Button, Card, CardContent, CardHeader } from '@rocketo/ui';
import { CheckCircle, XCircle, ArrowRight, Target, Users, Award } from 'lucide-react';
import type { CampaignEligibility, AvailableQuest } from '@rocketo/domain';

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
  onContinue
}: QuestRequirementStepProps) {
  const { questCompletion, isEligible, requirementMessage } = eligibility;

  if (isEligible) {
    return (
      <div className="space-y-6">
        {/* Success State */}
        <Card className="bg-green-900/20 border-green-500/30">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <CheckCircle className="h-8 w-8 text-green-400" />
              <div>
                <h3 className="text-lg font-semibold text-green-400">
                  Quest Requirement Met! ✅
                </h3>
                <p className="text-gray-300 mt-1">
                  {requirementMessage}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quest Completion Summary */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <h3 className="text-lg font-semibold text-white flex items-center">
              <Award className="h-5 w-5 mr-2 text-yellow-400" />
              Your Quest Journey
            </h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-700/50 rounded-lg p-4">
                <div className="text-2xl font-bold text-green-400">
                  {questCompletion.completedQuestsCount}
                </div>
                <div className="text-sm text-gray-400">Quests Completed</div>
              </div>
              <div className="bg-gray-700/50 rounded-lg p-4">
                <div className="text-2xl font-bold text-blue-400">
                  {questCompletion.totalQuestsAttempted}
                </div>
                <div className="text-sm text-gray-400">Total Attempted</div>
              </div>
            </div>
            
            {questCompletion.questDetails.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-2">Recent Completions:</h4>
                <div className="space-y-2">
                  {questCompletion.questDetails.slice(0, 3).map((quest, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-700/30 rounded-lg p-3">
                      <div>
                        <div className="text-sm font-medium text-white">{quest.campaignTitle}</div>
                        <div className="text-xs text-gray-400">{quest.startupName}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-yellow-400">+{quest.rewardPoints} pts</div>
                        <div className="text-xs text-gray-400">
                          {new Date(quest.completedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            onClick={onContinue}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2"
          >
            Continue to Campaign Creation
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Requirement Not Met */}
      <Card className="bg-orange-900/20 border-orange-500/30">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3">
            <XCircle className="h-8 w-8 text-orange-400" />
            <div>
              <h3 className="text-lg font-semibold text-orange-400">
                🎯 Explore & Complete 1 Quest to Unlock Quest Creation
              </h3>
              <p className="text-gray-300 mt-1">
                Check out other projects and complete 1 quest to understand the platform experience before creating your own.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Why This Requirement Exists */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <h3 className="text-lg font-semibold text-white flex items-center">
            <Target className="h-5 w-5 mr-2 text-blue-400" />
            Why Explore Other Projects First?
          </h3>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="text-blue-400 text-2xl mb-2">🎯</div>
              <h4 className="font-medium text-white mb-1">See What Works</h4>
              <p className="text-sm text-gray-400">
                Discover successful quest patterns and see what engages users most
              </p>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="text-green-400 text-2xl mb-2">💡</div>
              <h4 className="font-medium text-white mb-1">Design Better Quests</h4>
              <p className="text-sm text-gray-400">
                Create more engaging quests based on real user experience
              </p>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="text-purple-400 text-2xl mb-2">🤝</div>
              <h4 className="font-medium text-white mb-1">Join the Community</h4>
              <p className="text-sm text-gray-400">
                Participate in the ecosystem before contributing to it
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Available Quests */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <h3 className="text-lg font-semibold text-white flex items-center">
            <Users className="h-5 w-5 mr-2 text-green-400" />
            🚀 Explore These Active Projects
          </h3>
          <p className="text-gray-400 text-sm">
            Click on any quest below to explore and complete it. You only need to complete 1 quest to unlock quest creation!
          </p>
        </CardHeader>
        <CardContent>
          {availableQuests.length > 0 ? (
            <div className="space-y-4">
              {availableQuests.slice(0, 5).map((quest) => (
                <div
                  key={quest.taskId}
                  className="bg-gray-700/50 rounded-lg p-4 hover:bg-gray-700/70 hover:scale-[1.02] transition-all duration-200 cursor-pointer border border-gray-600 hover:border-blue-500/50"
                  onClick={() => onCompleteQuest(quest.campaignId)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        {quest.startupLogo && (
                          <img
                            src={quest.startupLogo}
                            alt={quest.startupName}
                            className="w-10 h-10 rounded-full object-cover border-2 border-gray-600"
                          />
                        )}
                        <div>
                          <h4 className="font-medium text-white text-lg">{quest.title}</h4>
                          <p className="text-sm text-gray-400">
                            by <span className="text-blue-400 font-medium">{quest.startupName}</span> • {quest.campaignTitle}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-300 mt-2 line-clamp-2">
                        {quest.instructions}
                      </p>
                      <div className="flex items-center space-x-4 mt-3">
                        <div className="flex items-center space-x-1 text-xs text-gray-400">
                          <span>🎯</span>
                          <span>{quest.requiresProof ? 'Proof Required' : 'Auto-Verify'}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-xs text-gray-400">
                          <span>👥</span>
                          <span>{quest.maxCompletions} slots</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 ml-4">
                      <div className="text-right">
                        <div className="text-xl font-bold text-yellow-400">
                          +{quest.rewardPoints}
                        </div>
                        <div className="text-xs text-gray-400">points</div>
                      </div>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          onCompleteQuest(quest.campaignId);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 font-medium"
                      >
                        Explore Quest
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-gray-400 text-lg mb-2">🔍 No Active Quests Found</div>
              <p className="text-gray-500 text-sm mb-4">
                We're working on getting more exciting projects for you to explore!
              </p>
              <div className="space-y-2 text-sm text-gray-400">
                <p>• Check back in a few hours for new quests</p>
                <p>• Visit the <a href="/browse" className="text-blue-400 hover:underline">Browse Quests</a> page</p>
                <p>• Contact support if you believe this is an error</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Alternative Actions */}
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-400">
          Need help? Contact support if you believe this is an error
        </div>
        {onSkipRequirement && (
          <Button
            onClick={onSkipRequirement}
            variant="outline"
            className="border-gray-600 text-gray-300 hover:bg-gray-700"
          >
            Skip Requirement
          </Button>
        )}
      </div>
    </div>
  );
}
