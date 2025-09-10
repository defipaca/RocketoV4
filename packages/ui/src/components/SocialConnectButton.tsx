import React from 'react';
import { Button } from './Button';
import { Link, Unlink } from 'lucide-react';

export interface SocialConnectButtonProps {
  provider: 'twitter' | 'instagram' | 'discord' | 'github';
  connected: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  loading?: boolean;
}

export function SocialConnectButton({
  provider,
  connected,
  onConnect,
  onDisconnect,
  loading = false
}: SocialConnectButtonProps) {
  const getProviderIcon = () => {
    switch (provider) {
      case 'twitter':
        return '🐦';
      case 'instagram':
        return '📷';
      case 'discord':
        return '💬';
      case 'github':
        return '⚡';
      default:
        return '🔗';
    }
  };

  const getProviderName = () => {
    switch (provider) {
      case 'twitter':
        return 'Twitter/X';
      case 'instagram':
        return 'Instagram';
      case 'discord':
        return 'Discord';
      case 'github':
        return 'GitHub';
      default:
        return provider;
    }
  };

  const getProviderColor = () => {
    switch (provider) {
      case 'twitter':
        return 'from-blue-400 to-blue-600';
      case 'instagram':
        return 'from-pink-400 to-purple-600';
      case 'discord':
        return 'from-indigo-400 to-purple-600';
      case 'github':
        return 'from-gray-700 to-gray-900';
      default:
        return 'from-blue-500 to-emerald-500';
    }
  };

  return (
    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 bg-gradient-to-r ${getProviderColor()} rounded-lg flex items-center justify-center text-white text-lg`}>
          {getProviderIcon()}
        </div>
        <div>
          <div className="font-medium text-gray-900">{getProviderName()}</div>
          <div className="text-sm text-gray-500">
            {connected ? 'Connected' : 'Not connected'}
          </div>
        </div>
      </div>
      
      {connected ? (
        <Button
          variant="outline"
          size="sm"
          onClick={onDisconnect}
          loading={loading}
          className="text-red-600 border-red-300 hover:bg-red-50"
        >
          <Unlink className="h-4 w-4 mr-1" />
          Disconnect
        </Button>
      ) : (
        <Button
          size="sm"
          onClick={onConnect}
          loading={loading}
          className={`bg-gradient-to-r ${getProviderColor()} hover:opacity-90`}
        >
          <Link className="h-4 w-4 mr-1" />
          Connect
        </Button>
      )}
    </div>
  );
}