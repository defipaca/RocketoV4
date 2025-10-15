import { Award, Clock, Eye, Users, Zap, Target, Trophy, Star } from "lucide-react";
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
  platform: string;
  category: string;
  onViewDetails: (questId: string) => void;
  onJoin?: (questId: string) => void;
  showJoinButton?: boolean;
  isQuestFull?: boolean;
  totalSlots?: number;
}

export function QuestCard({
  id,
  title,
  startupName,
  actionsRequired,
  rewardPoints,
  spotsLeft,
  endsIn,
  platform,
  category,
  onViewDetails,
  onJoin,
  showJoinButton = false,
  isQuestFull = false,
  totalSlots = 0,
}: QuestCardProps) {

  return (
    <Card
      hover
      className={`overflow-hidden h-full group bg-gradient-to-br from-primary-500/20 to-secondary-500/20 backdrop-blur-sm border border-primary-500/50 hover:scale-105 hover:shadow-2xl hover:shadow-primary-500/25 transition-all duration-500 cursor-pointer relative ${
        isQuestFull ? 'opacity-75 grayscale-[0.3]' : ''
      }`}
    >
      {/* Gaming Glow Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-secondary-500/10 to-accent-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      
      {/* Quest Completed Overlay */}
      {isQuestFull && (
        <div className="absolute top-4 right-4 z-10">
          <div className="bg-red-600/90 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
            <span>✅</span>
            <span>Quest Completed</span>
          </div>
        </div>
      )}
      
      <CardContent className="p-0 relative">
        <div className="p-6">
          {/* Gaming Header */}
          <div className="mb-4">
            <div className="flex-1">
              
              <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-cyan-400 transition-colors duration-300">
                🎯 {title}
              </h3>
              <p className="text-sm text-gray-300 mb-3 flex items-center gap-2">
                <Trophy className="h-4 w-4 text-yellow-400" />
                by {startupName}
              </p>
            </div>
          </div>

          {/* Gamified Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
            <div className="flex items-center gap-2 text-cyan-300 bg-cyan-900/30 rounded-lg px-3 py-2 border border-cyan-500/30">
              <Target className="h-4 w-4 text-cyan-400" />
              <span className="font-bold">{actionsRequired} Missions</span>
            </div>
            <div className="flex items-center gap-2 text-yellow-300 bg-yellow-900/30 rounded-lg px-3 py-2 border border-yellow-500/30">
              <Award className="h-4 w-4 text-yellow-400 animate-pulse" />
              <span className="font-bold">{rewardPoints.toLocaleString()} points</span>
              <span className="text-xs text-yellow-200">per quest</span>
            </div>
            <div className={`flex items-center gap-2 rounded-lg px-3 py-2 border ${
              isQuestFull 
                ? 'text-red-300 bg-red-900/30 border-red-500/30' 
                : 'text-emerald-300 bg-emerald-900/30 border-emerald-500/30'
            }`}>
              <Users className={`h-4 w-4 ${isQuestFull ? 'text-red-400' : 'text-emerald-400'}`} />
              <span className="font-bold">
                {isQuestFull 
                  ? `🔴 Quest Full (${totalSlots}/${totalSlots})` 
                  : `${spotsLeft} Slots Left`
                }
              </span>
            </div>
            <div className="flex items-center gap-2 text-accent-300 bg-accent-900/30 rounded-lg px-3 py-2 border border-accent-500/30">
              <Clock className="h-4 w-4 text-accent-400" />
              <span className="font-bold">{endsIn}</span>
            </div>
          </div>

          {/* Gaming Tags */}
          <div className="flex gap-2 mb-4 flex-wrap">
            <Badge
              variant="dark"
              size="sm"
              className="bg-accent-500/20 text-accent-300 border-accent-500/30 font-bold"
            >
              📱 {platform}
            </Badge>
            <Badge
              variant="dark"
              size="sm"
              className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 font-bold"
            >
              🏷️ {category}
            </Badge>
          </div>
        </div>

        {/* Gaming Action Bar */}
        <div className="px-6 py-4 bg-gradient-to-r from-gray-800/80 to-gray-900/80 backdrop-blur-sm border-t border-primary-500/30">
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 group hover:scale-105 transition-all duration-300 border-cyan-500/50 text-cyan-300 hover:border-cyan-400 hover:text-white hover:bg-cyan-500/20 font-bold"
              onClick={() => onViewDetails(id)}
            >
              <Eye className="h-4 w-4 mr-2 group-hover:animate-pulse" />
              🔍 Scout Quest
            </Button>
            {showJoinButton && onJoin && (
              <Button
                size="sm"
                className="group hover:scale-110 transition-all duration-300 bg-gradient-to-r from-primary-600 via-secondary-600 to-accent-600 hover:from-primary-500 hover:via-secondary-500 hover:to-accent-500 text-white shadow-lg hover:shadow-2xl hover:shadow-primary-500/50 font-bold"
                onClick={() => onJoin(id)}
              >
                <Zap className="h-4 w-4 mr-2 group-hover:animate-bounce" />
                ⚡ START QUEST
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
