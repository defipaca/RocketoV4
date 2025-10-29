import { useState, useEffect } from "react";
import { X, DollarSign, CreditCard, AlertCircle, CheckCircle, Clock } from "lucide-react";
import { Card, CardContent, CardHeader } from "@rocketo/ui";
import { useNotificationContext } from "@rocketo/ui";

interface WithdrawalModalProps {
  isOpen: boolean;
  onClose: () => void;
  wallet: {
    cashCents: number;
  } | null;
  onWithdraw: (amount: number, method: string) => Promise<void>;
}

export function WithdrawalModal({ isOpen, onClose, wallet, onWithdraw }: WithdrawalModalProps) {
  const { showError, showSuccess } = useNotificationContext();
  const [step, setStep] = useState<'amount' | 'method' | 'confirm' | 'processing'>('amount');
  const [withdrawalAmount, setWithdrawalAmount] = useState<number>(0);
  const [withdrawalMethod, setWithdrawalMethod] = useState<string>('');
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);

  const cashBalance = wallet?.cashCents ? wallet.cashCents / 100 : 0;
  const maxWithdrawable = cashBalance * 0.92; // After 8% fee
  const platformFee = withdrawalAmount * 0.08;
  const netAmount = withdrawalAmount - platformFee;

  const quickAmounts = [
    { label: 'All', value: maxWithdrawable },
    { label: '$100', value: 100 },
    { label: '$250', value: 250 },
    { label: '$500', value: 500 }
  ].filter(amount => amount.value <= maxWithdrawable);

  const withdrawalMethods = [
    {
      id: 'bank',
      name: 'Bank Transfer',
      description: 'Direct to your bank account',
      icon: '🏦',
      fee: 'Free',
      time: '1-3 business days'
    },
    {
      id: 'paypal',
      name: 'PayPal',
      description: 'Transfer to your PayPal account',
      icon: '💳',
      fee: '2.9% + $0.30',
      time: 'Instant'
    },
    {
      id: 'venmo',
      name: 'Venmo',
      description: 'Send to your Venmo account',
      icon: '📱',
      fee: '1.75%',
      time: 'Instant'
    }
  ];

  useEffect(() => {
    if (!isOpen) {
      setStep('amount');
      setWithdrawalAmount(0);
      setWithdrawalMethod('');
      setCustomAmount('');
      setIsProcessing(false);
    }
  }, [isOpen]);

  const handleAmountSelect = (amount: number) => {
    setWithdrawalAmount(amount);
    setStep('method');
  };

  const handleCustomAmount = () => {
    const amount = parseFloat(customAmount);
    if (amount >= 50 && amount <= maxWithdrawable) {
      setWithdrawalAmount(amount);
      setStep('method');
    } else {
      showError('Invalid Amount', 'Amount must be between $50 and your available balance.');
    }
  };

  const handleMethodSelect = (method: string) => {
    setWithdrawalMethod(method);
    setStep('confirm');
  };

  const handleConfirmWithdrawal = async () => {
    if (!withdrawalAmount || !withdrawalMethod) return;

    try {
      setIsProcessing(true);
      setStep('processing');
      
      await onWithdraw(withdrawalAmount, withdrawalMethod);
      
      showSuccess('Withdrawal Successful!', 'Your withdrawal request has been submitted.');
      onClose();
    } catch (error: any) {
      showError('Withdrawal Failed', error.message);
      setStep('confirm');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md bg-gray-900 border-gray-700">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-white" />
            </div>
            <h2 className="text-xl font-bold text-white">Withdraw Cash</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Step 1: Amount Selection */}
          {step === 'amount' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Select Amount</h3>
                <p className="text-gray-400 text-sm mb-4">
                  Available: ${maxWithdrawable.toFixed(2)} (after 8% platform fee)
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {quickAmounts.map((amount) => (
                  <button
                    key={amount.label}
                    onClick={() => handleAmountSelect(amount.value)}
                    className="p-3 border border-gray-600 hover:border-yellow-500 rounded-lg text-left transition-colors"
                  >
                    <div className="font-semibold text-white">{amount.label}</div>
                    <div className="text-sm text-gray-400">${amount.value.toFixed(2)}</div>
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Custom Amount</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="flex-1 px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-yellow-500 focus:outline-none"
                    min="50"
                    max={maxWithdrawable}
                    step="0.01"
                  />
                  <button
                    onClick={handleCustomAmount}
                    className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-semibold transition-colors"
                  >
                    Use
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Method Selection */}
          {step === 'method' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Withdrawal Method</h3>
                <p className="text-gray-400 text-sm">Choose how you want to receive your money</p>
              </div>

              <div className="space-y-3">
                {withdrawalMethods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => handleMethodSelect(method.id)}
                    className="w-full p-4 border border-gray-600 hover:border-yellow-500 rounded-lg text-left transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{method.icon}</span>
                      <div className="flex-1">
                        <div className="font-semibold text-white">{method.name}</div>
                        <div className="text-sm text-gray-400">{method.description}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          Fee: {method.fee} • Time: {method.time}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Confirmation */}
          {step === 'confirm' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Confirm Withdrawal</h3>
                <p className="text-gray-400 text-sm">Review your withdrawal details</p>
              </div>

              <div className="bg-gray-800/50 rounded-lg p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-300">Withdrawal Amount:</span>
                  <span className="text-white font-semibold">${withdrawalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Platform Fee (8%):</span>
                  <span className="text-red-400">-${platformFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-gray-700 pt-2">
                  <span className="text-white font-semibold">You'll Receive:</span>
                  <span className="text-yellow-400 font-bold">${netAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Method:</span>
                  <span className="text-white">
                    {withdrawalMethods.find(m => m.id === withdrawalMethod)?.name}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('method')}
                  className="flex-1 py-2 px-4 border border-gray-600 text-gray-300 rounded-lg hover:border-gray-500 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleConfirmWithdrawal}
                  className="flex-1 py-2 px-4 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white rounded-lg font-semibold transition-all duration-200"
                >
                  Confirm Withdrawal
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Processing */}
          {step === 'processing' && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto">
                <Clock className="w-8 h-8 text-yellow-400 animate-spin" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Processing Withdrawal</h3>
                <p className="text-gray-400 text-sm">
                  Please wait while we process your withdrawal request...
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
