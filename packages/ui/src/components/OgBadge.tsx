import React from 'react';
import { Badge } from './Badge';
import { Crown } from 'lucide-react';

export interface OgBadgeProps {
  className?: string;
  size?: 'sm' | 'md';
}

export function OgBadge({ className = '', size = 'md' }: OgBadgeProps) {
  return (
    <Badge 
      variant="warning" 
      size={size}
      className={`flex items-center gap-1 bg-gradient-to-r from-amber-400 to-orange-500 text-white border-0 ${className}`}
    >
      <Crown className="h-3 w-3" />
      OG Member
    </Badge>
  );
}