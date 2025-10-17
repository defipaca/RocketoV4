import React from 'react';
import type { Wallet } from '@rocketo/domain';
import { Wallet as WalletIcon } from 'lucide-react';

export interface WalletBadgeProps {
  wallet: Wallet;
  onClick?: () => void;
}

export function WalletBadge({ wallet, onClick }: WalletBadgeProps) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-emerald-500 text-white px-4 py-2 rounded-lg font-medium hover:from-blue-600 hover:to-emerald-600 transition-all duration-200 shadow-md hover:shadow-lg"
    >
      <WalletIcon className="h-4 w-4" />
      <span>{wallet.points.toLocaleString()} points</span>
    </button>
  );
}