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
  difficulty: "Easy" | "Medium" | "Hard";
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
  difficulty,
  platform,
  category,
  onViewDetails,
  onJoin,
  showJoinButton = false,
  isQuestFull = false,
  totalSlots = 0,
}: QuestCardProps) {
  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy': return 'from-emerald-500/20 to-green-500/20 border-emerald-500/50';
      case 'Medium': return 'from-yellow-500/20 to-orange-500/20 border-yellow-500/50';
      case 'Hard': return 'from-red-500/20 to-pink-500/20 border-red-500/50';
      default: return 'from-blue-500/20 to-purple-500/20 border-blue-500/50';
    }
  };

  const getDifficultyIcon = (diff: string) => {
    switch (diff) {
      case 'Easy': return '🟢';
      case 'Medium': return '🟡';
      case 'Hard': return '🔴';
      default: return '⭐';
    }
  };

  return (
    <Card
      hover
      className={`overflow-hidden h-full group bg-gradient-to-br ${getDifficultyColor(difficulty)} backdrop-blur-sm border hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/25 transition-all duration-500 cursor-pointer relative ${
        isQuestFull ? 'opacity-75 grayscale-[0.3]' : ''
      }`}
    >
      {/* Gaming Glow Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      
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
              {/* Quest Level Badge */}
              <div className="flex items-center gap-2 mb-2">
                <div className="text-lg">{getDifficultyIcon(difficulty)}</div>
                <Badge
                  variant={
                    difficulty === "Easy"
                      ? "success"
                      : difficulty === "Medium"
                      ? "warning"
                      : "error"
                  }
                  className="text-xs font-bold px-2 py-1"
                >
                  LVL {difficulty.toUpperCase()}
                </Badge>
                <div className="flex items-center gap-1">
                  {[...Array(difficulty === 'Hard' ? 3 : difficulty === 'Medium' ? 2 : 1)].map((_, i) => (
                    <Star key={i} className="h-3 w-3 text-yellow-400 fill-current" />
                  ))}
                </div>
              </div>
              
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
            <div className="flex items-center gap-2 text-purple-300 bg-purple-900/30 rounded-lg px-3 py-2 border border-purple-500/30">
              <Clock className="h-4 w-4 text-purple-400" />
              <span className="font-bold">{endsIn}</span>
            </div>
          </div>

          {/* Gaming Tags */}
          <div className="flex gap-2 mb-4 flex-wrap">
            <Badge
              variant="dark"
              size="sm"
              className="bg-purple-500/20 text-purple-300 border-purple-500/30 font-bold"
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
        <div className="px-6 py-4 bg-gradient-to-r from-gray-800/80 to-gray-900/80 backdrop-blur-sm border-t border-purple-500/30">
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
                className="group hover:scale-110 transition-all duration-300 bg-gradient-to-r from-emerald-500 via-cyan-500 to-purple-500 hover:from-emerald-400 hover:via-cyan-400 hover:to-purple-400 text-white shadow-lg hover:shadow-2xl hover:shadow-cyan-500/50 font-bold"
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
