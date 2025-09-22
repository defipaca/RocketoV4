import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from './Card';
import { Button } from './Button';
import { Input } from './Input';
import { Badge } from './Badge';
import { Copy, Share2, Users, Award, TrendingUp, ExternalLink, Twitter, MessageCircle, Mail } from 'lucide-react';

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

  // Debug logging
  useEffect(() => {
    console.log('🔗 ReferralCard rendered with:', { referralCode, stats, referralUrl });
  }, [referralCode, stats]);

  const copyToClipboard = async (text: string) => {
    console.log('📋 Attempting to copy text:', text);
    
    try {
      // Modern clipboard API
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        console.log('✅ Copied via clipboard API');
      } else {
        // Fallback for older browsers or non-HTTPS
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        
        if (!successful) {
          throw new Error('Copy command failed');
        }
        console.log('✅ Copied via fallback method');
      }
      
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      
    } catch (error) {
      console.error('❌ Failed to copy:', error);
      // Show user-friendly error
      alert(`Failed to copy. Please manually copy: ${text}`);
    }
  };

  const shareReferralLink = async () => {
    console.log('🔗 Share button clicked, referral code:', referralCode);
    
    const shareData = {
      title: 'Join Rocketo - Earn Rewards!',
      text: `Join Rocketo and earn points by helping startups grow! Use my referral code: ${referralCode}`,
      url: referralUrl,
    };

    console.log('📱 Share data:', shareData);

    // Check if native sharing is available
    if (navigator.share && typeof navigator.canShare === 'function') {
      try {
        if (navigator.canShare(shareData)) {
          console.log('📱 Using native share API');
          await navigator.share(shareData);
          return;
        }
      } catch (shareError) {
        console.log('⚠️ Native share failed:', shareError);
      }
    }

    // Fallback: Copy to clipboard
    console.log('📋 Falling back to copy');
    copyToClipboard(referralUrl);
  };

  const shareOnTwitter = () => {
    console.log('🐦 Twitter share clicked, code:', referralCode);
    
    const tweetText = `🚀 Join Rocketo and earn points by helping startups grow! 

Use my referral code: ${referralCode}

💎 You get 250 points to start
🎯 Complete quests and earn more
🏆 Help amazing projects succeed

Join the community:`;
    
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(referralUrl)}`;
    console.log('🔗 Opening Twitter URL:', twitterUrl);
    
    try {
      window.open(twitterUrl, '_blank', 'width=550,height=420');
    } catch (error) {
      console.error('❌ Failed to open Twitter:', error);
      // Fallback: copy the tweet text
      copyToClipboard(`${tweetText}\n\n${referralUrl}`);
    }
  };

  const shareOnLinkedIn = () => {
    console.log('💼 LinkedIn share clicked');
    const linkedInText = `Join Rocketo - The community platform where you earn points by helping startups grow! Use my referral code: ${referralCode}`;
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralUrl)}&summary=${encodeURIComponent(linkedInText)}`;
    
    try {
      window.open(linkedInUrl, '_blank', 'width=550,height=420');
    } catch (error) {
      console.error('❌ Failed to open LinkedIn:', error);
      copyToClipboard(`${linkedInText}\n\n${referralUrl}`);
    }
  };

  const shareOnWhatsApp = () => {
    console.log('💬 WhatsApp share clicked');
    const whatsappText = `🚀 Hey! Join Rocketo and earn points by helping startups grow!

Use my referral code: ${referralCode}

💎 You get 250 points to start
🎯 Complete quests and earn more  
🏆 Help amazing projects succeed

${referralUrl}`;
    
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;
    
    try {
      window.open(whatsappUrl, '_blank');
    } catch (error) {
      console.error('❌ Failed to open WhatsApp:', error);
      copyToClipboard(whatsappText);
    }
  };

  const shareOnReddit = () => {
    console.log('🔴 Reddit share clicked');
    const redditTitle = `Join Rocketo - Earn points by helping startups grow!`;
    const redditUrl = `https://reddit.com/submit?url=${encodeURIComponent(referralUrl)}&title=${encodeURIComponent(redditTitle)}`;
    
    try {
      window.open(redditUrl, '_blank');
    } catch (error) {
      console.error('❌ Failed to open Reddit:', error);
      copyToClipboard(`${redditTitle}\n\nUse referral code: ${referralCode}\n\n${referralUrl}`);
    }
  };

  const shareViaEmail = () => {
    const subject = 'Join Rocketo - Earn Points by Helping Startups!';
    const body = `Hi!

I wanted to share Rocketo with you - it's a platform where you can earn points by helping startups grow through simple tasks.

🎯 What you can do:
• Complete quests for verified startups
• Earn points for every task
• Convert points to rewards or cash
• Help amazing projects succeed

💎 Special bonus: Use my referral code ${referralCode} and get 250 points to start!

Join here: ${referralUrl}

Hope to see you on the platform!`;

    const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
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

        {/* Enhanced Share Buttons */}
        <div className="space-y-4">
          {/* Social Media Sharing Grid */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={shareOnTwitter}
              className="bg-black hover:bg-gray-900 text-white border border-gray-600 hover:border-blue-400 transition-all"
            >
              <Twitter className="h-4 w-4 mr-2" />
              Share on X
            </Button>
            <Button
              onClick={shareViaEmail}
              variant="outline"
              className="bg-gray-800/50 border-gray-600 text-white hover:bg-gray-700 hover:border-blue-400"
            >
              <Mail className="h-4 w-4 mr-2" />
              Share via Email
            </Button>
          </div>
          
          {/* Additional Sharing Options */}
          <div className="grid grid-cols-3 gap-2">
            <Button
              onClick={shareOnLinkedIn}
              variant="outline"
              className="bg-blue-900/30 border-blue-600 text-blue-300 hover:bg-blue-800/50 hover:border-blue-400"
              title="Share on LinkedIn"
            >
              <Users className="h-4 w-4" />
            </Button>
            <Button
              onClick={shareOnWhatsApp}
              variant="outline"
              className="bg-green-900/30 border-green-600 text-green-300 hover:bg-green-800/50 hover:border-green-400"
              title="Share on WhatsApp"
            >
              <MessageCircle className="h-4 w-4" />
            </Button>
            <Button
              onClick={shareOnReddit}
              variant="outline"
              className="bg-orange-900/30 border-orange-600 text-orange-300 hover:bg-orange-800/50 hover:border-orange-400"
              title="Share on Reddit"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Quick Copy Button */}
          <Button
            onClick={() => copyToClipboard(referralUrl)}
            className="w-full bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700 text-white"
          >
            <Copy className="h-4 w-4 mr-2" />
            {copied ? '✓ Copied!' : 'Quick Copy Link'}
          </Button>
          
          {onRefresh && (
            <Button
              onClick={onRefresh}
              variant="outline"
              className="w-full border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Refresh Stats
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
