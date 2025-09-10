import React from 'react';
import type { SiteStats } from '@rocketo/domain';

export interface MetricsBarProps {
  stats: SiteStats;
}

export function MetricsBar({ stats }: MetricsBarProps) {
  const metrics = [
    { label: 'Community Members', value: stats.totalMembers.toLocaleString() },
    { label: 'Active Quests', value: stats.activeCampaigns.toLocaleString() },
    { label: 'Verified Startups', value: stats.verifiedStartups.toLocaleString() },
    { label: 'Rewards Paid', value: `${(stats.totalRewardsPaid / 100).toLocaleString()} pts` },
  ];

  return (
    <div className="bg-gray-900 text-white py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {metrics.map((metric, index) => (
            <div key={index} className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-blue-400 mb-1">
                {metric.value}
              </div>
              <div className="text-sm text-gray-300">
                {metric.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}