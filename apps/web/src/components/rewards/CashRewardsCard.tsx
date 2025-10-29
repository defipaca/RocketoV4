import { useState } from "react";
import { DollarSign, TrendingUp, Clock, Shield, ArrowRight, CreditCard } from "lucide-react";
import { Card, CardContent, CardHeader } from "@rocketo/ui";
import { useAuth } from "../../contexts/AuthContext";
import { useNotificationContext } from "@rocketo/ui";

interface CashRewardsCardProps {
  wallet: {
    cashCents: number;
    points: number;
  } | null;
  onWithdraw?: () => void;
  onViewHistory?: () => void;
}

export function CashRewardsCard({ wallet, onWithdraw, onViewHistory }: CashRewardsCardProps) {
  const { user } = useAuth();
  const { showError } = useNotificationContext();
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  if (!user || !wallet) return null;

  const cashBalance = wallet.cashCents / 100;
  const withdrawableAmount = cashBalance * 0.92; // After 8% fee
  const canWithdraw = wallet.cashCents >= 5000; // $50 minimum

  const handleWithdraw = async () => {
    if (!canWithdraw) {
      showError(
        "Minimum Required",
        "You need at least $50.00 to make a withdrawal."
      );
      return;
    }

    if (onWithdraw) {
      onWithdraw();
    }
  };

  const getCashTier = (amount: number) => {
    if (amount >= 1000) return { name: "Cash Master", color: "text-purple-400", bg: "bg-purple-900/30" };
    if (amount >= 500) return { name: "High Roller", color: "text-gold-400", bg: "bg-yellow-900/30" };
    if (amount >= 100) return { name: "Earned Well", color: "text-green-400", bg: "bg-green-900/30" };
    if (amount >= 50) return { name: "Getting Started", color: "text-blue-400", bg: "bg-blue-900/30" };
    return { name: "Building Up", color: "text-gray-400", bg: "bg-gray-900/30" };
  };

  const tier = getCashTier(cashBalance);

  return (
    <Card className="bg-gradient-to-br from-yellow-900/20 to-orange-900/20 border-yellow-500/30 hover:border-yellow-500/50 transition-all duration-300">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Cash Rewards</h3>
              <p className="text-yellow-300 text-sm">Real money earned from quests</p>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-medium ${tier.bg} ${tier.color}`}>
            {tier.name}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Cash Balance */}
        <div className="bg-yellow-900/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-yellow-300 font-medium">Total Earned</span>
            <span className="text-2xl font-bold text-yellow-400">
              ${cashBalance.toFixed(2)}
            </span>
          </div>
          
          {canWithdraw && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-yellow-200">Withdrawable (after 8% fee)</span>
              <span className="font-semibold text-yellow-300">
                ${withdrawableAmount.toFixed(2)}
              </span>
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-800/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-green-400" />
              <span className="text-xs text-gray-400">This Month</span>
            </div>
            <p className="text-sm font-semibold text-white">
              ${(cashBalance * 0.3).toFixed(2)}
            </p>
          </div>
          
          <div className="bg-gray-800/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-blue-400" />
              <span className="text-xs text-gray-400">Avg/Quest</span>
            </div>
            <p className="text-sm font-semibold text-white">
              ${(cashBalance / 10).toFixed(2)}
            </p>
          </div>
        </div>

        {/* Security Badge */}
        <div className="flex items-center gap-2 p-3 bg-green-900/20 border border-green-500/30 rounded-lg">
          <Shield className="w-4 h-4 text-green-400" />
          <span className="text-xs text-green-300">
            Secured by Stripe • FDIC insured
          </span>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            onClick={handleWithdraw}
            disabled={!canWithdraw || isWithdrawing}
            className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-semibold transition-all duration-200 ${
              canWithdraw
                ? "bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white"
                : "bg-gray-600 text-gray-400 cursor-not-allowed"
            }`}
          >
            <CreditCard className="w-4 h-4" />
            {isWithdrawing ? "Processing..." : canWithdraw ? "Withdraw Cash" : "Min $50 Required"}
          </button>

          {onViewHistory && (
            <button
              onClick={onViewHistory}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 text-sm text-gray-300 hover:text-white border border-gray-600 hover:border-gray-500 rounded-lg transition-colors"
            >
              View Withdrawal History
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Progress to Next Tier */}
        {cashBalance < 1000 && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-400">
              <span>Progress to {cashBalance < 100 ? "High Roller" : "Cash Master"}</span>
              <span>{Math.round((cashBalance / (cashBalance < 100 ? 500 : 1000)) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-yellow-500 to-orange-500 h-2 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min((cashBalance / (cashBalance < 100 ? 500 : 1000)) * 100, 100)}%`
                }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
