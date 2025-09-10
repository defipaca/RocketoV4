import React from 'react';
import type { Task, Submission } from '@rocketo/domain';
import { Card, CardContent } from './Card';
import { Badge } from './Badge';
import { Button } from './Button';
import { Award, CheckCircle, Clock, ExternalLink, Zap, Play } from 'lucide-react';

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
  onQuickVerify
}: TaskItemProps) {
  const getStatusBadge = () => {
    if (showSignupPrompt) {
      return <Badge variant="default" className="bg-blue-600 text-white">Join to Start</Badge>;
    }
    
    if (!submission) {
      return <Badge variant="default" className="bg-gray-600 text-gray-200 border-gray-500">Not Started</Badge>;
    }

    switch (submission.status) {
      case 'pending':
        // For beta: Show instant success instead of pending
        return <Badge variant="success" className="bg-emerald-600 text-emerald-100 animate-pulse">🎉 Completed! (+{task.rewardPoints} pts)</Badge>;
      case 'approved':
        return <Badge variant="success" className="bg-emerald-600 text-emerald-100">✅ Completed (+{task.rewardPoints} pts)</Badge>;
      case 'rejected':
        return <Badge variant="error" className="bg-red-600 text-red-100">❌ Try Again</Badge>;
      default:
        return <Badge variant="default">Unknown</Badge>;
      }
    };
  
    const getTaskTypeIcon = () => {
    switch (task.type) {
      case 'visit':
        return <ExternalLink className="h-5 w-5 text-blue-400" />;
      case 'signup':
        return <CheckCircle className="h-5 w-5 text-emerald-400" />;
      case 'share':
        return <CheckCircle className="h-5 w-5 text-purple-400" />;
      default:
        return <Award className="h-5 w-5 text-yellow-400" />;
    }
  };

  const isCompleted = submission?.status === 'approved';
  const isPending = submission?.status === 'pending';
  const canInteract = !showSignupPrompt && !submission;

  return (
    <div id={`task-${task.id}`}>
      <Card className={`border-l-4 transition-all duration-300 hover:shadow-lg ${
        isCompleted 
          ? 'border-l-emerald-500 bg-emerald-900/10 shadow-emerald-500/20' 
          : isPending 
          ? 'border-l-yellow-500 bg-yellow-900/10 shadow-yellow-500/20' 
          : canInteract
          ? 'border-l-blue-500 bg-gray-800 hover:bg-gray-750 hover:border-l-blue-400' 
          : 'border-l-gray-500 bg-gray-800'
      } border-gray-700`}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start gap-4 flex-1">
              <div className={`p-3 rounded-lg transition-colors ${
                isCompleted 
                  ? 'bg-emerald-900/30 shadow-emerald-500/20' 
                  : isPending
                  ? 'bg-yellow-900/30 shadow-yellow-500/20'
                  : 'bg-blue-900/30'
              }`}>
                {getTaskTypeIcon()}
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-white mb-2 text-lg">{task.title}</h4>
                <p className="text-gray-300 mb-3 leading-relaxed">{task.instructionsMd}</p>
                <div className="flex items-center gap-6 text-sm text-gray-400">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-yellow-400" />
                    <span className="font-medium text-yellow-400">{task.rewardPoints} points</span>
                  </div>
                  {task.maxCompletions && (
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span>{task.maxCompletions} spots left</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              {getStatusBadge()}
            </div>
          </div>

          {submission?.status === 'rejected' && submission.reviewNote && (
            <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 mb-4">
              <p className="text-sm text-red-200">
                <strong>Rejection reason:</strong> {submission.reviewNote}
              </p>
            </div>
          )}

          {canInteract && (
            <div className="pt-4 border-t border-gray-700">
              <div className="flex flex-col gap-3">
                {/* Primary action buttons */}
                <div className="flex gap-3">
                  {quickVerifyEnabled && (task.type === 'share' || task.type === 'visit' || task.type === 'signup') && (
                    <Button
                      onClick={() => onQuickVerify && onQuickVerify(task.id)}
                      disabled={disabled}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 border-emerald-600 text-white font-medium py-3"
                    >
                      <Zap className="h-4 w-4 mr-2" />
                      Quick Complete ⚡
                    </Button>
                  )}
                  <Button
                    variant={quickVerifyEnabled ? "outline" : "primary"}
                    onClick={() => onSubmitProof(task.id)}
                    disabled={disabled}
                    className={`${quickVerifyEnabled ? 'flex-1' : 'flex-1'} py-3 font-medium ${
                      quickVerifyEnabled 
                        ? "text-gray-300 border-gray-600 hover:bg-gray-700" 
                        : "bg-blue-600 hover:bg-blue-700"
                    }`}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {quickVerifyEnabled ? "Submit Proof" : "Start Task"}
                  </Button>
                </div>
                
                {/* Help text */}
                {quickVerifyEnabled && (
                  <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-3">
                    <p className="text-xs text-blue-200 flex items-center gap-2">
                      <Zap className="h-3 w-3" />
                      <span>
                        <strong>Quick Complete:</strong> Click if you've already done this task. 
                        <strong> Submit Proof:</strong> Upload evidence if needed.
                      </span>
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

{isPending && (
            <div className="pt-4 border-t border-gray-700">
              <div className="bg-emerald-900/30 border border-emerald-700 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="h-4 w-4 bg-emerald-400 rounded-full flex items-center justify-center">
                    <span className="text-xs">✓</span>
                  </div>
                  <p className="text-sm text-emerald-200">
                    🎉 <strong>Awesome!</strong> You've earned <strong>{task.rewardPoints} points</strong> and they've been added to your wallet!
                  </p>
                </div>
              </div>
            </div>
          )}

          {isCompleted && (
            <div className="pt-4 border-t border-gray-700">
              <div className="bg-emerald-900/30 border border-emerald-700 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-emerald-400" />
                  <p className="text-sm text-emerald-200">
                    🎉 <strong>Task completed!</strong> You earned <strong>{task.rewardPoints} points</strong>!
                  </p>
                </div>
              </div>
            </div>
          )}

          {showSignupPrompt && (
            <div className="pt-4 border-t border-gray-700">
              <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-700 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-200 mb-2">
                      <strong>Join to earn {task.rewardPoints} points!</strong>
                    </p>
                    <p className="text-xs text-gray-300">
                      Sign up to complete this task and start earning rewards
                    </p>
                  </div>
                  <Button
                    onClick={onSignUp}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Join Now
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}