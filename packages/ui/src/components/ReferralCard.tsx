/** @format */

import {
  Award,
  CheckCircle,
  Copy,
  Gift,
  Share2,
  Star,
  TrendingUp,
  Twitter,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "./Button";
import { Card, CardContent, CardHeader } from "./Card";
import { Input } from "./Input";

export interface ReferralCardProps {
  referralCode: string;
  stats: {
    clicks: number;
    successfulReferrals: number;
    totalPointsEarned: number;
  };
  onRefresh?: () => void;
  onError?: (message: string) => void;
}

export function ReferralCard({
  referralCode,
  stats,
  onRefresh,
  onError,
}: ReferralCardProps) {
  const [copied, setCopied] = useState(false);
  const referralUrl = `https://rocketo.co/?ref=${referralCode}`;

  // Debug logging
  useEffect(() => {
    console.log("🔗 ReferralCard rendered with:", {
      referralCode,
      stats,
      referralUrl,
    });
  }, [referralCode, stats]);

  const copyToClipboard = async (text: string) => {
    console.log("📋 Attempting to copy text:", text);

    try {
      // Modern clipboard API
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        console.log("✅ Copied via clipboard API");
      } else {
        // Fallback for older browsers or non-HTTPS
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const successful = document.execCommand("copy");
        document.body.removeChild(textArea);

        if (!successful) {
          throw new Error("Copy command failed");
        }
        console.log("✅ Copied via fallback method");
      }

      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("❌ Failed to copy:", error);
      // Show user-friendly error
      if (onError) {
        onError(`Failed to copy. Please manually copy: ${text}`);
      } else {
        alert(`Failed to copy. Please manually copy: ${text}`);
      }
    }
  };

  const shareReferralLink = async () => {
    console.log("🔗 Share button clicked, referral code:", referralCode);

    const shareData = {
      title: "Join Rocketo - Earn Rewards!",
      text: `Join Rocketo and earn points by helping startups grow! Use my referral code: ${referralCode}`,
      url: referralUrl,
    };

    console.log("📱 Share data:", shareData);

    // Check if native sharing is available
    if (navigator.share && typeof navigator.canShare === "function") {
      try {
        if (navigator.canShare(shareData)) {
          console.log("📱 Using native share API");
          await navigator.share(shareData);
          return;
        }
      } catch (shareError) {
        console.log("⚠️ Native share failed:", shareError);
      }
    }

    // Fallback: Copy to clipboard
    console.log("📋 Falling back to copy");
    copyToClipboard(referralUrl);
  };

  const shareOnTwitter = () => {
    console.log("🐦 Twitter share clicked, code:", referralCode);

    const tweetText = `🚀 Join Rocketo and earn points by helping startups grow! 

Use my referral code: ${referralCode}

💎 You get 250 points to start
🎯 Complete quests and earn more
🏆 Help amazing projects succeed

Join the community:`;

    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      tweetText
    )}&url=${encodeURIComponent(referralUrl)}`;
    console.log("🔗 Opening Twitter URL:", twitterUrl);

    try {
      window.open(twitterUrl, "_blank", "width=550,height=420");
    } catch (error) {
      console.error("❌ Failed to open Twitter:", error);
      // Fallback: copy the tweet text
      copyToClipboard(`${tweetText}\n\n${referralUrl}`);
    }
  };

  return (
    <Card className="transition-all duration-300 bg-gray-800/60 backdrop-blur-md border-gray-700/50 rounded-2xl hover:border-emerald-500/50 hover:shadow-xl hover:shadow-emerald-500/10">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center w-12 h-12 rounded-xl"
            style={{
              background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
            }}
          >
            <Share2 className="w-6 h-6 text-black" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Referral Program</h3>
            <p className="text-sm text-gray-300">
              Earn 500 points per referral
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Referral Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 text-center transition-all duration-200 border border-gray-600 rounded-lg bg-gray-700/50 hover:border-emerald-500/30 hover:bg-gray-700/70">
            <div className="mb-1 text-2xl font-bold text-emerald-400">
              {stats.clicks}
            </div>
            <div className="text-xs text-gray-300">Link Clicks</div>
          </div>
          <div className="p-4 text-center transition-all duration-200 border border-gray-600 rounded-lg bg-gray-700/50 hover:border-emerald-500/30 hover:bg-gray-700/70">
            <div className="mb-1 text-2xl font-bold text-emerald-400">
              {stats.successfulReferrals}
            </div>
            <div className="text-xs text-gray-300">Successful</div>
          </div>
          <div className="p-4 text-center transition-all duration-200 border border-gray-600 rounded-lg bg-gray-700/50 hover:border-emerald-500/30 hover:bg-gray-700/70">
            <div className="mb-1 text-2xl font-bold text-emerald-400">
              {stats.totalPointsEarned.toLocaleString()}
            </div>
            <div className="text-xs text-gray-300">Points Earned</div>
          </div>
        </div>

        {/* Referral Code */}
        <div>
          <label className="block mb-3 text-sm font-medium text-gray-300">
            Your Referral Code
          </label>
          <div className="flex gap-2">
            <Input
              value={referralCode}
              readOnly
              className="font-mono text-white border-gray-600 rounded-lg bg-gray-800/80"
            />
            <Button
              onClick={() => copyToClipboard(referralCode)}
              variant="outline"
              className={`border-gray-600 text-gray-300 hover:bg-gray-700 hover:border-emerald-500/50 transition-all duration-200 ${
                copied ? "bg-emerald-600 border-emerald-500 text-white" : ""
              }`}
            >
              {copied ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Referral Link */}
        <div>
          <label className="block mb-3 text-sm font-medium text-gray-300">
            Your Referral Link
          </label>
          <div className="flex gap-2">
            <Input
              value={referralUrl}
              readOnly
              className="text-sm text-white border-gray-600 rounded-lg bg-gray-800/80"
            />
            <Button
              onClick={() => copyToClipboard(referralUrl)}
              variant="outline"
              className={`border-gray-600 text-gray-300 hover:bg-gray-700 hover:border-emerald-500/50 transition-all duration-200 ${
                copied ? "bg-emerald-600 border-emerald-500 text-white" : ""
              }`}
            >
              {copied ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Share Buttons */}
        <div className="space-y-3">
          {/* X (Twitter) Sharing */}
          <button
            onClick={shareOnTwitter}
            className="flex items-center justify-center w-full gap-2 px-4 py-3 text-sm font-medium text-white transition-all duration-200 bg-gray-800 border border-gray-600 rounded-lg hover:bg-gray-700 hover:border-emerald-500/50"
          >
            <Twitter className="w-4 h-4" />
            Share on X
          </button>

          {/* Quick Copy Button */}
          <button
            onClick={() => copyToClipboard(referralUrl)}
            className="flex items-center justify-center w-full gap-2 px-4 py-3 text-sm font-semibold text-black transition-all duration-200 rounded-lg"
            style={{
              background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
              boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow =
                "0 4px 20px rgba(0, 255, 136, 0.5)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow =
                "0 2px 10px rgba(0, 255, 136, 0.3)";
            }}
          >
            {copied ? (
              <CheckCircle className="w-4 h-4" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            {copied ? "✓ Copied!" : "Copy Referral Link"}
          </button>

          {onRefresh && (
            <button
              onClick={onRefresh}
              className="flex items-center justify-center w-full gap-2 px-4 py-3 text-sm font-medium text-gray-300 transition-all duration-200 border border-gray-600 rounded-lg hover:bg-gray-700 hover:border-emerald-500/50"
            >
              <TrendingUp className="w-4 h-4" />
              Refresh Stats
            </button>
          )}
        </div>

        {/* How it Works */}
        <div className="p-4 border border-gray-700 rounded-lg bg-gray-800/50">
          <h4 className="flex items-center gap-2 mb-3 font-semibold text-white">
            <Award className="w-5 h-5 text-emerald-400" />
            How it Works
          </h4>
          <div className="space-y-3 text-sm text-gray-300">
            <div className="flex items-center gap-3">
              <span
                className="flex items-center justify-center w-8 h-8 text-sm font-bold text-black rounded-full"
                style={{
                  background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                }}
              >
                1
              </span>
              <span>Share your referral link with friends</span>
            </div>
            <div className="flex items-center gap-3">
              <span
                className="flex items-center justify-center w-8 h-8 text-sm font-bold text-black rounded-full"
                style={{
                  background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                }}
              >
                2
              </span>
              <span>They sign up using your link</span>
            </div>
            <div className="flex items-center gap-3">
              <span
                className="flex items-center justify-center w-8 h-8 text-sm font-bold text-black rounded-full"
                style={{
                  background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                }}
              >
                3
              </span>
              <span>You both earn points instantly!</span>
            </div>
          </div>
        </div>

        {/* Rewards Info */}
        <div
          className="p-4 border border-gray-700 rounded-lg bg-gray-800/50"
          style={{
            borderColor: "rgba(0, 255, 136, 0.2)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Star className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-emerald-400">
                  You earn: 500 points
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-cyan-400">
                  They earn: 250 points
                </span>
              </div>
            </div>
            <div className="ml-4">
              <Award className="w-8 h-8 text-emerald-400" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
