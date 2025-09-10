import React, { useState } from 'react';
import { Rocket, Users } from 'lucide-react';
import { Button } from './Button';

export interface HeroToggleProps {
  onStartupCTA: () => void;
  onCommunityCTA: () => void;
}

export function HeroToggle({ onStartupCTA, onCommunityCTA }: HeroToggleProps) {
  const [activeTab, setActiveTab] = useState<'startup' | 'community'>('startup');

  return (
    <div className="relative bg-gradient-to-br from-blue-50 via-white to-emerald-50 py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Welcome to <span className="text-blue-600">Rocketo</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            The community growth marketplace where startups launch campaigns and contributors earn rewards
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Tab Navigation */}
          <div className="flex justify-center mb-8">
            <div className="bg-white rounded-xl p-1 shadow-md">
              <button
                onClick={() => setActiveTab('startup')}
                className={`flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === 'startup'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Rocket className="h-5 w-5 mr-2" />
                For Startups
              </button>
              <button
                onClick={() => setActiveTab('community')}
                className={`flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === 'community'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Users className="h-5 w-5 mr-2" />
                For Community
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
            {activeTab === 'startup' ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Rocket className="h-8 w-8 text-blue-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Growth, powered by your community
                </h2>
                <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                  Launch targeted campaigns, engage your community with meaningful tasks, 
                  and track real-time metrics as your startup grows.
                </p>
                <Button size="lg" onClick={onStartupCTA}>
                  Launch a Campaign
                </Button>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Users className="h-8 w-8 text-emerald-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Help startups take off — and earn on the way
                </h2>
                <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                  Discover exciting missions from verified startups, complete tasks that matter, 
                  and earn points redeemable for real rewards.
                </p>
                <Button variant="secondary" size="lg" onClick={onCommunityCTA}>
                  Join Missions
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}