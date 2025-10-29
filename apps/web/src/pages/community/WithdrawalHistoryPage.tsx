import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, CheckCircle, XCircle, AlertCircle, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader } from "@rocketo/ui";
import { useAuth } from "../../contexts/AuthContext";

interface Withdrawal {
  id: string;
  amount_cents: number;
  platform_fee_cents: number;
  net_amount_cents: number;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  description: string;
  stripe_transfer_id?: string;
  bank_account_last4?: string;
  bank_account_brand?: string;
  processed_at?: string;
  created_at: string;
  updated_at: string;
}

export function WithdrawalHistoryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadWithdrawals();
    }
  }, [user]);

  const loadWithdrawals = async () => {
    try {
      setLoading(true);
      setError(null);

      // For now, we'll simulate data since the withdrawals table might not be fully integrated
      // In production, this would fetch from the withdrawals table
      const mockWithdrawals: Withdrawal[] = [
        {
          id: "withdrawal_1",
          amount_cents: 10000,
          platform_fee_cents: 800,
          net_amount_cents: 9200,
          status: "completed",
          description: "Cash withdrawal - 92.00 USD",
          bank_account_last4: "1234",
          bank_account_brand: "visa",
          processed_at: "2024-01-15T10:30:00Z",
          created_at: "2024-01-15T10:00:00Z",
          updated_at: "2024-01-15T10:30:00Z"
        },
        {
          id: "withdrawal_2",
          amount_cents: 5000,
          platform_fee_cents: 400,
          net_amount_cents: 4600,
          status: "processing",
          description: "Cash withdrawal - 46.00 USD",
          created_at: "2024-01-20T14:00:00Z",
          updated_at: "2024-01-20T14:00:00Z"
        }
      ];

      setWithdrawals(mockWithdrawals);
    } catch (error) {
      console.error("Failed to load withdrawals:", error);
      setError("Failed to load withdrawal history");
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'processing':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-gray-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-blue-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-400 bg-green-900/30 border-green-500/30';
      case 'processing':
        return 'text-yellow-400 bg-yellow-900/30 border-yellow-500/30';
      case 'failed':
        return 'text-red-400 bg-red-900/30 border-red-500/30';
      case 'cancelled':
        return 'text-gray-400 bg-gray-900/30 border-gray-500/30';
      default:
        return 'text-blue-400 bg-blue-900/30 border-blue-500/30';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-dark flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Please sign in</h1>
          <p className="text-gray-400">You need to be signed in to view your withdrawal history.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-dark">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/rewards")}
            className="inline-flex items-center px-4 py-2 mb-4 text-sm font-semibold transition-all duration-200 border rounded-lg text-emerald-400 border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50 hover:bg-emerald-500/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Wallet
          </button>

          <div className="flex items-center gap-3 mb-4">
            <DollarSign className="h-8 w-8 text-yellow-500" />
            <h1 className="text-4xl font-bold text-white">Withdrawal History</h1>
          </div>
          <p className="text-gray-400 text-lg">
            Track your cash withdrawal requests and their status
          </p>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-400"></div>
            <span className="ml-3 text-gray-400">Loading withdrawals...</span>
          </div>
        ) : error ? (
          <Card className="bg-red-900/20 border-red-500/30">
            <CardContent className="p-6">
              <p className="text-red-400">{error}</p>
            </CardContent>
          </Card>
        ) : withdrawals.length === 0 ? (
          <Card className="bg-gray-800/50 border-gray-700">
            <CardContent className="p-8 text-center">
              <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">No Withdrawals Yet</h3>
              <p className="text-gray-400 mb-4">
                You haven't made any cash withdrawals yet. Complete quests to earn cash and make your first withdrawal!
              </p>
              <button
                onClick={() => navigate("/rewards")}
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
              >
                View Wallet
              </button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {withdrawals.map((withdrawal) => (
              <Card key={withdrawal.id} className="bg-gray-800/50 border-gray-700 hover:border-gray-600">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getStatusIcon(withdrawal.status)}
                        <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(withdrawal.status)}`}>
                          {withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1)}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <div>
                          <p className="text-sm text-gray-400">Amount</p>
                          <p className="text-lg font-semibold text-white">
                            ${(withdrawal.net_amount_cents / 100).toFixed(2)}
                          </p>
                        </div>
                        
                        <div>
                          <p className="text-sm text-gray-400">Platform Fee</p>
                          <p className="text-sm text-gray-300">
                            ${(withdrawal.platform_fee_cents / 100).toFixed(2)}
                          </p>
                        </div>
                        
                        <div>
                          <p className="text-sm text-gray-400">Date</p>
                          <p className="text-sm text-gray-300">
                            {formatDate(withdrawal.created_at)}
                          </p>
                        </div>
                      </div>

                      {withdrawal.bank_account_last4 && (
                        <div className="mt-4 pt-4 border-t border-gray-700">
                          <p className="text-sm text-gray-400">Bank Account</p>
                          <p className="text-sm text-gray-300">
                            •••• {withdrawal.bank_account_last4} ({withdrawal.bank_account_brand?.toUpperCase()})
                          </p>
                        </div>
                      )}

                      {withdrawal.processed_at && (
                        <div className="mt-2">
                          <p className="text-sm text-gray-400">Processed</p>
                          <p className="text-sm text-gray-300">
                            {formatDate(withdrawal.processed_at)}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
