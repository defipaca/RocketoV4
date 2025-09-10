import { Award, CheckCircle, Clock, Eye, Play, Users } from "lucide-react";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Card, CardContent } from "./Card";

export interface QuestCardProps {
  id: string;
  title: string;
  startupName: string;
  actionsRequired: number;
  rewardPoints: number;
  spotsLeft: number;
  endsIn: string;
  difficulty: "Easy" | "Medium" | "Hard";
  platform: string;
  category: string;
  onViewDetails: (questId: string) => void;
  onJoin?: (questId: string) => void;
  showJoinButton?: boolean;
}

export function QuestCard({
  id,
  title,
  startupName,
  actionsRequired,
  rewardPoints,
  spotsLeft,
  endsIn,
  difficulty,
  platform,
  category,
  onViewDetails,
  onJoin,
  showJoinButton = false,
}: QuestCardProps) {
  return (
    <Card
      hover
      className="overflow-hidden h-full group bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 hover:bg-gray-800/60 hover:border-gray-600 transition-all duration-300"
    >
      <CardContent className="p-0">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors duration-200">
                {title}
              </h3>
              <p className="text-sm text-gray-300 mb-3">by {startupName}</p>
            </div>
            <Badge
              variant="info"
              size="sm"
              className="animate-pulse bg-blue-500/20 text-blue-300 border-blue-500/30"
            >
              Live
            </Badge>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
            <div className="flex items-center gap-1 text-gray-300">
              <CheckCircle className="h-4 w-4" />
              <span>{actionsRequired} tasks</span>
            </div>
            <div className="flex items-center gap-1 text-gray-300">
              <Award className="h-4 w-4" />
              <span>{rewardPoints.toLocaleString()} pts</span>
            </div>
            <div className="flex items-center gap-1 text-gray-300">
              <Users className="h-4 w-4" />
              <span>{spotsLeft} spots left</span>
            </div>
            <div className="flex items-center gap-1 text-gray-300">
              <Clock className="h-4 w-4" />
              <span>{endsIn}</span>
            </div>
          </div>

          {/* Tags */}
          <div className="flex gap-2 mb-4">
            <Badge
              variant="dark"
              size="sm"
              className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
            >
              {difficulty}
            </Badge>
            <Badge
              variant="dark"
              size="sm"
              className="bg-gray-600/50 text-gray-200 border-gray-500/50"
            >
              {platform}
            </Badge>
            <Badge
              variant="dark"
              size="sm"
              className="bg-blue-500/20 text-blue-300 border-blue-500/30"
            >
              {category}
            </Badge>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 bg-gray-800/60 backdrop-blur-sm border-t border-gray-700/50">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 hover:scale-105 transition-all duration-200 border-gray-500 text-white hover:border-blue-400 hover:text-white hover:bg-gray-700/50"
              onClick={() => onViewDetails(id)}
            >
              <Eye className="h-4 w-4 mr-1" />
              View Quest
            </Button>
            {showJoinButton && onJoin && (
              <Button
                size="sm"
                className="hover:scale-105 transition-all duration-200 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white shadow-lg hover:shadow-xl"
                onClick={() => onJoin(id)}
              >
                <Play className="h-4 w-4 mr-1" />
                Join
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
