import React from 'react';
import { Crown, Sparkles, Zap, CheckCircle, X } from 'lucide-react';

interface LifetimeOGCTAProps {
  onSubscribe: () => void;
  onDismiss: () => void;
  variant?: 'modal' | 'banner' | 'inline';
  showDismiss?: boolean;
}

export function LifetimeOGCTA({ 
  onSubscribe, 
  onDismiss, 
  variant = 'banner',
  showDismiss = true 
}: LifetimeOGCTAProps) {
  const features = [
    'Unlimited quest creation',
    'Priority support',
    'Advanced analytics',
    'Custom branding',
    'Early access to features',
    'No platform fees on cash quests'
  ];

  if (variant === 'modal') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
        
        {/* Modal */}
        <div className="relative bg-gradient-to-br from-purple-900/90 to-blue-900/90 border border-purple-500/30 rounded-2xl shadow-2xl max-w-lg w-full mx-4 overflow-hidden">
          {/* Header */}
          <div className="relative p-8 text-center">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-blue-600/20" />
            <div className="relative">
              <div className="flex items-center justify-center mb-4">
                <Crown className="h-12 w-12 text-yellow-400" />
                <Sparkles className="h-8 w-8 text-purple-400 -ml-2" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">
                🚀 Go Lifetime OG
              </h2>
              <p className="text-purple-200 text-lg">
                Unlock unlimited potential for your startup
              </p>
            </div>
          </div>

          {/* Features */}
          <div className="px-8 pb-6">
            <div className="space-y-3">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-400 flex-shrink-0" />
                  <span className="text-gray-200">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="px-8 pb-8">
            <button
              onClick={onSubscribe}
              className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-black font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              <div className="flex items-center justify-center space-x-2">
                <Crown className="h-5 w-5" />
                <span>Subscribe for Lifetime OG - $99</span>
                <Zap className="h-5 w-5" />
              </div>
            </button>
            
            {showDismiss && (
              <button
                onClick={onDismiss}
                className="w-full mt-3 text-gray-400 hover:text-white transition-colors"
              >
                Maybe later
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'banner') {
    return (
      <div className="bg-gradient-to-r from-purple-900/20 to-blue-900/20 border border-purple-500/30 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Crown className="h-6 w-6 text-yellow-400" />
            <div>
              <h3 className="text-white font-semibold">🚀 Unlock Lifetime OG</h3>
              <p className="text-purple-200 text-sm">
                Create unlimited quests + exclusive perks
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={onSubscribe}
              className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-black font-semibold py-2 px-4 rounded-lg transition-all duration-300 text-sm"
            >
              Subscribe - $99
            </button>
            {showDismiss && (
              <button
                onClick={onDismiss}
                className="text-gray-400 hover:text-white transition-colors p-1"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Inline variant
  return (
    <div className="bg-gradient-to-r from-purple-900/10 to-blue-900/10 border border-purple-500/20 rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Crown className="h-5 w-5 text-yellow-400" />
          <div>
            <h4 className="text-white font-medium">🚀 Lifetime OG Access</h4>
            <p className="text-gray-300 text-sm">
              Unlimited quests + premium features
            </p>
          </div>
        </div>
        <button
          onClick={onSubscribe}
          className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-black font-semibold py-2 px-4 rounded-lg transition-all duration-300 text-sm"
        >
          Subscribe
        </button>
      </div>
    </div>
  );
}
