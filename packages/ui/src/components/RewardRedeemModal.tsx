import React, { useState } from 'react';
import type { Reward, Wallet } from '@rocketo/domain';
import { Modal } from './Modal';
import { Button } from './Button';
import { Badge } from './Badge';
import { Gift, AlertCircle } from 'lucide-react';

export interface RewardRedeemModalProps {
  isOpen: boolean;
  onClose: () => void;
  reward: Reward | null;
  wallet: Wallet;
  onRedeem: (rewardId: string) => Promise<void>;
}

export function RewardRedeemModal({ 
  isOpen, 
  onClose, 
  reward, 
  wallet, 
  onRedeem 
}: RewardRedeemModalProps) {
  const [loading, setLoading] = useState(false);

  if (!reward) return null;

  const canAfford = wallet.points >= reward.pointsCost;
  const hasStock = !reward.stockQuantity || reward.stockQuantity > 0;

  const handleRedeem = async () => {
    if (!canAfford || !hasStock) return;

    setLoading(true);
    try {
      await onRedeem(reward.id);
      onClose();
    } catch (error) {
      console.error('Failed to redeem reward:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Redeem Reward">
      <div className="space-y-6">
        <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-blue-50 to-emerald-50 rounded-lg">
          <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm">
            {reward.imageUrl ? (
              <img src={reward.imageUrl} alt={reward.title} className="w-8 h-8 rounded" />
            ) : (
              <Gift className="h-6 w-6 text-blue-600" />
            )}
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{reward.title}</h3>
            <p className="text-gray-600 text-sm mb-2">{reward.description}</p>
            <div className="flex items-center gap-2">
              <Badge variant="info">{reward.pointsCost.toLocaleString()} points</Badge>
              {reward.stockQuantity && (
                <Badge variant="default">{reward.stockQuantity} left</Badge>
              )}
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">Your Wallet</h4>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Current Balance:</span>
            <span className="font-semibold text-gray-900">{wallet.points.toLocaleString()} points</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">After Redemption:</span>
            <span className={`font-semibold ${canAfford ? 'text-gray-900' : 'text-red-600'}`}>
              {(wallet.points - reward.pointsCost).toLocaleString()} points
            </span>
          </div>
        </div>

        {!canAfford && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <p className="text-sm text-red-700">
              You need {(reward.pointsCost - wallet.points).toLocaleString()} more points to redeem this reward.
            </p>
          </div>
        )}

        {!hasStock && (
          <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            <p className="text-sm text-amber-700">
              This reward is currently out of stock.
            </p>
          </div>
        )}

        <div className="flex gap-3 pt-4">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleRedeem}
            loading={loading}
            disabled={!canAfford || !hasStock}
            className="flex-1"
          >
            Redeem Reward
          </Button>
        </div>
      </div>
    </Modal>
  );
}