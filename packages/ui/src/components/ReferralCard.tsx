import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from './Card';
import { Button } from './Button';
import { Input } from './Input';
import { Badge } from './Badge';
import { Copy, Share2, Users, Award, TrendingUp, ExternalLink } from 'lucide-react';

export interface ReferralCardProps {
  referralCode: string;
  stats: {
    clicks: number;
    successfulReferrals: number;
    totalPointsEarned: number;
  };
  onRefresh?: () => void;
}

export function ReferralCard({ referralCode, stats, onRefresh }: ReferralCardProps) {
  const [copied, setCopied] = useState(false);
  const referralUrl = `https://www.rocketo.co/?ref=${referralCode}`;

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareReferralLink = async () => {
    const shareData = {
      title: 'Join Rocketo - Earn Rewards!',
      text: `Join Rocketo and earn points by helping startups grow! Use my referral code: ${referralCode}`,
      url: referralUrl,
    };

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.log('Share cancelled or failed:', error);
        // Fallback to copy
        copyToClipboard(referralUrl);
      }
    } else {
      // Fallback to copy
      copyToClipboard(referralUrl);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-purple-900/20 to-blue-900/20 border-purple-500/30">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
            <Share2 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Referral Program</h3>
            <p className="text-purple-300 text-sm">Earn 500 points per referral</p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Referral Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-purple-900/30 rounded-lg border border-purple-500/30">
            <div className="text-2xl font-bold text-purple-400">{stats.clicks}</div>
            <div className="text-xs text-purple-300">Link Clicks</div>
          </div>
          <div className="text-center p-3 bg-emerald-900/30 rounded-lg border border-emerald-500/30">
            <div className="text-2xl font-bold text-emerald-400">{stats.successfulReferrals}</div>
            <div className="text-xs text-emerald-300">Successful</div>
          </div>
          <div className="text-center p-3 bg-yellow-900/30 rounded-lg border border-yellow-500/30">
            <div className="text-2xl font-bold text-yellow-400">{stats.totalPointsEarned}</div>
            <div className="text-xs text-yellow-300">Points Earned</div>
          </div>
        </div>

        {/* Referral Code */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Your Referral Code
          </label>
          <div className="flex gap-2">
            <Input
              value={referralCode}
              readOnly
              className="bg-gray-800 border-gray-600 text-white font-mono"
            />
            <Button
              onClick={() => copyToClipboard(referralCode)}
              variant="outline"
              className={`${copied ? 'bg-green-600 border-green-500' : 'border-purple-500/50 text-purple-400'}`}
            >
              {copied ? '✓' : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Referral Link */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Your Referral Link
          </label>
          <div className="flex gap-2">
            <Input
              value={referralUrl}
              readOnly
              className="bg-gray-800 border-gray-600 text-white text-sm"
            />
            <Button
              onClick={() => copyToClipboard(referralUrl)}
              variant="outline"
              className={`${copied ? 'bg-green-600 border-green-500' : 'border-purple-500/50 text-purple-400'}`}
            >
              {copied ? '✓' : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Share Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={shareReferralLink}
            className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
          >
            <Share2 className="h-4 w-4 mr-2" />
            Share Link
          </Button>
          {onRefresh && (
            <Button
              onClick={onRefresh}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              <TrendingUp className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* How it Works */}
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
            <Award className="h-4 w-4 text-yellow-400" />
            How it Works
          </h4>
          <div className="space-y-2 text-sm text-gray-300">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold">1</span>
              <span>Share your referral link with friends</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold">2</span>
              <span>They sign up using your link</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold">3</span>
              <span>You both earn points instantly!</span>
            </div>
          </div>
        </div>

        {/* Rewards Info */}
        <div className="bg-gradient-to-r from-emerald-900/30 to-blue-900/30 rounded-lg p-4 border border-emerald-500/30">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-emerald-400 font-bold">You earn: 500 points</div>
              <div className="text-blue-400 font-bold">They earn: 250 points</div>
            </div>
            <div className="text-2xl">🎁</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
