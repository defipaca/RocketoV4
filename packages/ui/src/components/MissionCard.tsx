import type { Mission, MissionSubmission } from "@rocketo/domain";
import { Award, Eye, FileText, Play, Users, Zap } from "lucide-react";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Card, CardContent } from "./Card";

export interface MissionCardProps {
  mission: Mission;
  submission?: MissionSubmission;
  onViewDetails: (missionId: string) => void;
  onSubmit?: (missionId: string) => void;
  onConnect?: (provider: string) => void;
  showConnectButton?: boolean;
  connectedProvider?: boolean;
  showSubmitButton?: boolean;
}

export function MissionCard({
  mission,
  submission,
  onViewDetails,
  onSubmit,
  onConnect,
  showConnectButton = false,
  connectedProvider = false,
  showSubmitButton = false,
}: MissionCardProps) {
  const getVerificationBadge = () => {
    if (mission.verification === "social_api") {
      return (
        <Badge variant="info" size="sm" className="flex items-center gap-1">
          <Zap className="h-3 w-3" />
          API-verified
        </Badge>
      );
    }
    return (
      <Badge variant="default" size="sm" className="flex items-center gap-1">
        <FileText className="h-3 w-3" />
        Manual proof
      </Badge>
    );
  };

  const getStatusBadge = () => {
    if (!submission) {
      return <Badge variant="default">Available</Badge>;
    }

    switch (submission.status) {
      case "pending":
        return <Badge variant="warning">Under Review</Badge>;
      case "verified":
        return <Badge variant="success">Completed</Badge>;
      case "rejected":
        return <Badge variant="error">Rejected</Badge>;
      default:
        return <Badge variant="default">Unknown</Badge>;
    }
  };

  const getProviderIcon = () => {
    const provider = mission.verificationMeta?.provider;
    switch (provider) {
      case "twitter":
        return "🐦";
      case "instagram":
        return "📷";
      case "discord":
        return "💬";
      case "github":
        return "⚡";
      default:
        return "🎯";
    }
  };

  const getPayoutDisplay = () => {
    const parts = [];
    if (mission.points > 0) {
      parts.push(`${mission.points} points`);
    }
    if (mission.payoutCents > 0) {
      parts.push(`$${(mission.payoutCents / 100).toFixed(2)}`);
    }
    return parts.join(" + ") || "0 points";
  };

  return (
    <Card
      hover
      className="overflow-hidden h-full group bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-gray-700/50"
    >
      <CardContent className="p-0">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-5">
            <div className="flex items-start gap-4 flex-1">
              <div className="text-3xl p-2 bg-gray-800/50 rounded-lg border border-gray-700/50">
                {getProviderIcon()}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors duration-300">
                  {mission.title}
                </h3>
                <p className="text-sm text-gray-400 mb-3 line-clamp-2 leading-relaxed">
                  {mission.description}
                </p>
              </div>
            </div>
            <div className="ml-3">{getStatusBadge()}</div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="flex items-center gap-2 text-gray-300 bg-gray-800/30 px-3 py-2 rounded-lg border border-gray-700/30">
              <Award className="h-4 w-4 text-yellow-400" />
              <span className="text-sm font-medium">{getPayoutDisplay()}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-300 bg-gray-800/30 px-3 py-2 rounded-lg border border-gray-700/30">
              <Users className="h-4 w-4 text-blue-400" />
              <span className="text-sm font-medium">{mission.slots} slots</span>
            </div>
          </div>

          {/* Verification Badge */}
          <div className="mb-5">{getVerificationBadge()}</div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 bg-gray-800/50 border-t border-gray-700/50 backdrop-blur-sm">
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 border-gray-600 text-white hover:bg-gray-700 hover:text-white hover:border-gray-500 transition-all duration-200"
              onClick={() => onViewDetails(mission.id)}
            >
              <Eye className="h-4 w-4 mr-2" />
              View Details
            </Button>

            {showConnectButton && !connectedProvider && onConnect && (
              <Button
                size="sm"
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white border-0 shadow-lg hover:shadow-blue-500/25 transition-all duration-200"
                onClick={() =>
                  onConnect(mission.verificationMeta?.provider || "")
                }
              >
                Connect {mission.verificationMeta?.provider}
              </Button>
            )}

            {showSubmitButton &&
              connectedProvider &&
              onSubmit &&
              !submission && (
                <Button
                  size="sm"
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white border-0 shadow-lg hover:shadow-emerald-500/25 transition-all duration-200"
                  onClick={() => onSubmit(mission.id)}
                >
                  <Play className="h-4 w-4 mr-2" />
                  Submit Quest
                </Button>
              )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
