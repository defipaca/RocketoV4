import { AlertCircle, CheckCircle, DollarSign, X } from "lucide-react";
import { useState } from "react";

interface WithdrawalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onWithdraw: (amountCents: number) => Promise<void>;
  availablePoints: number;
  loading?: boolean;
}

export function WithdrawalModal({
  isOpen,
  onClose,
  onWithdraw,
  availablePoints,
  loading = false,
}: WithdrawalModalProps) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const maxAmount = Math.floor(availablePoints * 0.94); // 6% fee (1 point = $1)
  const maxAmountDollars = maxAmount;

  const handleAmountChange = (value: string) => {
    setAmount(value);
    setError("");

    const numValue = Number(value);
    if (numValue < 1) {
      setError("Minimum withdrawal is $1.00");
    } else if (numValue > maxAmount) {
      setError(`Maximum withdrawal is $${maxAmountDollars.toFixed(2)}`);
    }
  };

  const handleWithdraw = async () => {
    const amountDollars = Number(amount);
    const amountCents = Math.round(amountDollars * 100); // Convert to cents for API

    if (amountDollars < 1 || amountDollars > maxAmount) {
      setError("Please enter a valid amount");
      return;
    }

    setIsProcessing(true);
    try {
      await onWithdraw(amountCents);
      setAmount("");
      onClose();
    } catch (error) {
      console.error("Withdrawal failed:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const calculateFees = (amountDollars: number) => {
    const platformFee = Math.round(((amountDollars * 6) / 100) * 100) / 100; // Round to 2 decimal places
    const netAmount = amountDollars - platformFee;
    return {
      platformFee: Math.round(platformFee * 100), // Convert to cents for display
      netAmount: Math.round(netAmount * 100), // Convert to cents for display
      platformFeePercent: 6,
    };
  };

  const fees = amount ? calculateFees(Number(amount)) : null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Withdraw Cash</h2>
                <p className="text-sm text-gray-400">
                  Convert your points to real money
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Available Points */}
          <div className="bg-emerald-900/30 border border-emerald-500/50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-emerald-300 font-medium">
                Available Points:
              </span>
              <span className="text-emerald-400 font-bold text-lg">
                {availablePoints.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between mt-2 text-sm">
              <span className="text-gray-300">Maximum Cash:</span>
              <span className="text-white">${maxAmountDollars.toFixed(2)}</span>
            </div>
          </div>

          {/* Amount Input */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Withdrawal Amount (in dollars)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  placeholder="1.00"
                  min="1"
                  max={maxAmount}
                  step="0.01"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  disabled={isProcessing}
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
                  USD
                </div>
              </div>
              {error && (
                <div className="flex items-center gap-2 mt-2 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}
            </div>

            {/* Fee Breakdown */}
            {fees && (
              <div className="bg-gray-800 border border-gray-600 rounded-lg p-4">
                <h3 className="text-sm font-medium text-white mb-3">
                  Fee Breakdown
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-300">Amount requested:</span>
                    <span className="text-white">
                      ${Number(amount).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-300">Platform fee (6%):</span>
                    <span className="text-red-400">
                      -${(fees.platformFee / 100).toFixed(2)}
                    </span>
                  </div>
                  <div className="border-t border-gray-600 pt-2">
                    <div className="flex items-center justify-between">
                      <span className="text-white font-medium">
                        You'll receive:
                      </span>
                      <span className="text-green-400 font-bold">
                        ${(fees.netAmount / 100).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Amount Buttons */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">
                Quick amounts:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "$1.00", value: 1 },
                  { label: "$5.00", value: 5 },
                  { label: "$10.00", value: 10 },
                  { label: "Max", value: maxAmount },
                ].map(({ label, value }) => (
                  <button
                    key={value}
                    onClick={() => setAmount(value.toString())}
                    className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-lg transition-colors"
                    disabled={isProcessing || value > maxAmount}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white font-medium rounded-lg transition-colors"
              disabled={isProcessing}
            >
              Cancel
            </button>
            <button
              onClick={handleWithdraw}
              disabled={
                !amount || !!error || isProcessing || Number(amount) < 1
              }
              className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-medium rounded-lg transition-all duration-200 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Withdraw
                </>
              )}
            </button>
          </div>

          {/* Info */}
          <div className="mt-4 p-3 bg-blue-900/30 border border-blue-500/50 rounded-lg">
            <div className="text-xs text-blue-200">
              <strong>💡 How it works:</strong>
              <ul className="mt-1 space-y-1 text-blue-300">
                <li>• 1 point = $1.00 USD</li>
                <li>• 6% platform fee is deducted</li>
                <li>• Funds are sent to your connected account</li>
                <li>• Processing time: 1-3 business days</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
