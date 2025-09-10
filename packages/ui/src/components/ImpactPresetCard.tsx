import React from 'react';
import { Card, CardContent } from './Card';
import { Badge } from './Badge';
import { Button } from './Button';
import { DollarSign, Users, TrendingUp, Lock } from 'lucide-react';

export interface ImpactPresetProps {
  title: string;
  description: string;
  estimatedPayout: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  icon: React.ReactNode;
  comingSoon?: boolean;
  onSelect?: () => void;
}

export function ImpactPresetCard({
  title,
  description,
  estimatedPayout,
  difficulty,
  icon,
  comingSoon = false,
  onSelect
}: ImpactPresetProps) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'success';
      case 'Medium': return 'warning';
      case 'Hard': return 'error';
      default: return 'default';
    }
  };

  return (
    <Card className={`relative overflow-hidden h-full ${comingSoon ? 'opacity-75' : 'hover:shadow-lg hover:-translate-y-1'} transition-all duration-200`}>
      {comingSoon && (
        <div className="absolute top-4 right-4 z-10">
          <Badge variant="warning" size="sm" className="flex items-center gap-1">
            <Lock className="h-3 w-3" />
            Coming Soon
          </Badge>
        </div>
      )}
      
      <CardContent className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
            comingSoon ? 'bg-gray-100' : 'bg-gradient-to-r from-blue-500 to-emerald-500'
          }`}>
            <div className={comingSoon ? 'text-gray-400' : 'text-white'}>
              {icon}
            </div>
          </div>
          <div className="flex-1">
            <h3 className={`text-lg font-semibold mb-2 ${comingSoon ? 'text-gray-500' : 'text-gray-900'}`}>
              {title}
            </h3>
            <p className={`text-sm mb-3 ${comingSoon ? 'text-gray-400' : 'text-gray-600'}`}>
              {description}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <DollarSign className={`h-4 w-4 ${comingSoon ? 'text-gray-400' : 'text-emerald-600'}`} />
            <span className={`font-semibold ${comingSoon ? 'text-gray-500' : 'text-emerald-600'}`}>
              {estimatedPayout}
            </span>
          </div>
          <Badge variant={getDifficultyColor(difficulty)} size="sm">
            {difficulty}
          </Badge>
        </div>

        {comingSoon && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
            <p className="text-xs text-amber-700">
              We're validating API integrations for post-MVP.
            </p>
          </div>
        )}

        <Button 
          variant={comingSoon ? "outline" : "primary"}
          className="w-full"
          disabled={comingSoon}
          onClick={onSelect}
        >
          {comingSoon ? 'Coming Soon' : 'Select Preset'}
        </Button>
      </CardContent>
    </Card>
  );
}