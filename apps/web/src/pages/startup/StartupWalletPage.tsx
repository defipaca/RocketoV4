import { walletsService } from "@rocketo/data";
import type { Transaction, Wallet } from "@rocketo/domain";
import { Button, Card, CardContent, CardHeader } from "@rocketo/ui";
import { ArrowLeft, Clock, DollarSign, Gift, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function StartupWalletPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWalletData();
  }, [user]);

  // Auto-refresh wallet data every 30 seconds
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      console.log("🔄 Auto-refreshing startup wallet data...");
      loadWalletData();
    }, 30000);

    return () => clearInterval(interval);
  }, [user]);

  const loadWalletData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      console.log("🔍 Loading wallet for startup user:", user.id);

      // Load wallet data
      const [walletData, transactionData] = await Promise.all([
        walletsService.getWallet(user.id),
        walletsService.getTransactions(user.id),
      ]);

      setWallet(walletData);
      setTransactions(transactionData);

      console.log("✅ Startup wallet data loaded:", {
        points: walletData?.points,
        transactions: transactionData?.length,
      });
    } catch (error) {
      console.error("❌ Failed to load startup wallet data:", error);
      setError("Failed to load wallet data");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "credit":
        return <TrendingUp className="h-4 w-4 text-green-400" />;
      case "debit":
        return <TrendingUp className="h-4 w-4 text-red-400 rotate-180" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case "credit":
        return "text-green-400";
      case "debit":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gradient-dark min-h-screen">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-cosmic/10 rounded-full blur-3xl animate-cosmic-float"></div>
        <div
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-cosmic-secondary/10 rounded-full blur-3xl animate-cosmic-float"
          style={{ animationDelay: "1s" }}
        ></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate("/startup")}
            className="text-gray-300 hover:text-white group transition-all duration-300"
          >
            <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
            Back to Project Hub
          </Button>
        </div>

        {/* Title */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl lg:text-4xl font-black text-white mb-4 flex items-center justify-center gap-3">
            <DollarSign className="h-8 w-8 text-emerald-400" />
            Project Wallet
          </h1>
          <p className="text-gray-400 text-lg">
            Manage your points budget and track campaign spending
          </p>
        </div>

        {error ? (
          <Card className="mb-8 border-red-500/50 bg-red-500/5">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-red-400 text-lg font-semibold mb-2">
                  Error Loading Data
                </div>
                <div className="text-red-300 mb-4">{error}</div>
                <Button
                  onClick={loadWalletData}
                  variant="outline"
                  className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                >
                  Try Again
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Wallet Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="border-emerald-500/50 bg-emerald-500/5">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-emerald-400 text-sm font-medium">
                        Current Balance
                      </p>
                      <p className="text-2xl font-bold text-white">
                        {wallet?.points || 0}
                      </p>
                      <p className="text-emerald-300 text-xs">points</p>
                    </div>
                    <div className="p-3 bg-emerald-500/20 rounded-full">
                      <DollarSign className="h-6 w-6 text-emerald-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-blue-500/50 bg-blue-500/5">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-400 text-sm font-medium">
                        Lifetime Earned
                      </p>
                      <p className="text-2xl font-bold text-white">
                        {wallet?.lifetimePoints || 0}
                      </p>
                      <p className="text-blue-300 text-xs">total points</p>
                    </div>
                    <div className="p-3 bg-blue-500/20 rounded-full">
                      <TrendingUp className="h-6 w-6 text-blue-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-purple-500/50 bg-purple-500/5">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-400 text-sm font-medium">
                        Campaigns
                      </p>
                      <p className="text-2xl font-bold text-white">
                        {
                          transactions.filter((t) =>
                            t.description.includes("Campaign")
                          ).length
                        }
                      </p>
                      <p className="text-purple-300 text-xs">total campaigns</p>
                    </div>
                    <div className="p-3 bg-purple-500/20 rounded-full">
                      <Gift className="h-6 w-6 text-purple-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Transaction History */}
            <Card className="border-gray-700 bg-gray-800/50">
              <CardHeader className="border-b border-gray-700">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Clock className="h-5 w-5 text-gray-400" />
                  Transaction History
                </h2>
              </CardHeader>
              <CardContent className="p-0">
                {transactions.length === 0 ? (
                  <div className="p-8 text-center">
                    <Clock className="h-12 w-12 text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400 text-lg">No transactions yet</p>
                    <p className="text-gray-500 text-sm">
                      Your campaign spending and point earnings will appear here
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-700">
                    {transactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="p-6 hover:bg-gray-700/30 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {getTransactionIcon(transaction.type)}
                            <div>
                              <p className="text-white font-medium">
                                {transaction.description}
                              </p>
                              <p className="text-gray-400 text-sm">
                                {formatDate(transaction.createdAt)}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p
                              className={`font-bold ${getTransactionColor(
                                transaction.type
                              )}`}
                            >
                              {transaction.type === "credit" ? "+" : "-"}
                              {transaction.points}
                            </p>
                            <p className="text-gray-400 text-xs">points</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
