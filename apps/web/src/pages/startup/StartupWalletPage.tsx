import { walletsService } from "@rocketo/data";
import type { Transaction, Wallet } from "@rocketo/domain";
import {
  ArrowLeft,
  Clock,
  DollarSign,
  Gift,
  ShoppingBag,
  TrendingUp,
  Zap,
} from "lucide-react";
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

  const getTransactionIcon = (type: string, hasCash: boolean) => {
    if (hasCash) {
      return <DollarSign className="h-4 w-4 text-yellow-400" />;
    }
    switch (type) {
      case "credit":
        return <TrendingUp className="h-4 w-4 text-green-400" />;
      case "debit":
        return <TrendingUp className="h-4 w-4 text-red-400 rotate-180" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getTransactionColor = (type: string, hasCash: boolean) => {
    if (hasCash) {
      return "text-yellow-400";
    }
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
    <div
      className="relative w-full min-h-screen px-3 sm:px-4 py-6 sm:py-8 mx-auto overflow-hidden lg:px-8"
      style={{ backgroundColor: "#0B0B0B" }}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute rounded-full -top-20 -right-20 w-40 h-40 sm:-top-40 sm:-right-40 sm:w-80 sm:h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.08,
          }}
        ></div>
        <div
          className="absolute rounded-full -bottom-20 -left-20 w-40 h-40 sm:-bottom-40 sm:-left-40 sm:w-80 sm:h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.06,
            animationDelay: "1s",
          }}
        ></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <button
            onClick={() => navigate("/startup")}
            className="inline-flex items-center px-3 py-2 sm:px-4 sm:py-2 text-sm font-semibold transition-all duration-200 border rounded-lg sm:rounded-xl"
            style={{
              color: "#83EFAA",
              borderColor: "rgba(0, 255, 136, 0.3)",
              backgroundColor: "rgba(0, 255, 136, 0.05)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
              e.currentTarget.style.backgroundColor = "rgba(0, 255, 136, 0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.3)";
              e.currentTarget.style.backgroundColor = "rgba(0, 255, 136, 0.05)";
            }}
          >
            <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Back to Project Hub</span>
            <span className="sm:hidden">Back</span>
          </button>
        </div>

        {/* Title */}
        <div className="mb-6 sm:mb-8 text-center">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text mb-3 sm:mb-4 flex items-center justify-center gap-2 sm:gap-3">
            <DollarSign
              className="h-6 w-6 sm:h-8 sm:w-8"
              style={{ color: "#83EFAA" }}
            />
            Project Wallet
          </h1>
          <p className="text-gray-300 text-sm sm:text-base lg:text-lg px-2 sm:px-0">
            Manage your points budget and track campaign spending
          </p>
        </div>

        {error ? (
          <div
            className="mb-6 sm:mb-8 p-4 sm:p-6 border rounded-xl sm:rounded-2xl backdrop-blur-sm"
            style={{
              backgroundColor: "rgba(17, 17, 17, 0.8)",
              borderColor: "rgba(239, 68, 68, 0.3)",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
            }}
          >
            <div className="text-center">
              <div className="text-red-400 text-base sm:text-lg font-semibold mb-2">
                Error Loading Data
              </div>
              <div className="text-red-300 mb-4 text-sm sm:text-base">
                {error}
              </div>
              <button
                onClick={loadWalletData}
                className="px-4 py-2 sm:px-6 sm:py-3 font-semibold transition-all duration-200 border rounded-lg sm:rounded-xl text-sm sm:text-base"
                style={{
                  color: "#ef4444",
                  borderColor: "rgba(239, 68, 68, 0.5)",
                  backgroundColor: "rgba(239, 68, 68, 0.05)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(239, 68, 68, 0.7)";
                  e.currentTarget.style.backgroundColor =
                    "rgba(239, 68, 68, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(239, 68, 68, 0.5)";
                  e.currentTarget.style.backgroundColor =
                    "rgba(239, 68, 68, 0.05)";
                }}
              >
                Try Again
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Wallet Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
              {/* Points Balance */}
              <div
                className="p-4 sm:p-6 border rounded-xl sm:rounded-2xl backdrop-blur-sm transition-all duration-300 hover:scale-105"
                style={{
                  backgroundColor: "rgba(17, 17, 17, 0.8)",
                  borderColor: "rgba(0, 255, 136, 0.2)",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
                  e.currentTarget.style.boxShadow =
                    "0 8px 24px rgba(0, 255, 136, 0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.2)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 12px rgba(0, 0, 0, 0.3)";
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p
                      className="text-sm sm:text-base font-medium"
                      style={{ color: "#83EFAA" }}
                    >
                      Points Balance
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-white">
                      {wallet?.points || 0}
                    </p>
                    <p
                      className="text-xs sm:text-sm"
                      style={{ color: "#83EFAA" }}
                    >
                      points
                    </p>
                  </div>
                  <div
                    className="p-2 sm:p-3 rounded-full"
                    style={{ backgroundColor: "rgba(0, 255, 136, 0.1)" }}
                  >
                    <TrendingUp
                      className="h-5 w-5 sm:h-6 sm:w-6"
                      style={{ color: "#83EFAA" }}
                    />
                  </div>
                </div>
              </div>

              {/* Cash Balance */}
              <div
                className="p-4 sm:p-6 border rounded-xl sm:rounded-2xl backdrop-blur-sm transition-all duration-300 hover:scale-105"
                style={{
                  backgroundColor: "rgba(17, 17, 17, 0.8)",
                  borderColor: "rgba(252, 211, 77, 0.2)",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(252, 211, 77, 0.5)";
                  e.currentTarget.style.boxShadow =
                    "0 8px 24px rgba(252, 211, 77, 0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(252, 211, 77, 0.2)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 12px rgba(0, 0, 0, 0.3)";
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p
                      className="text-sm sm:text-base font-medium"
                      style={{ color: "#FCD34D" }}
                    >
                      Cash Balance
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-white">
                      ${((wallet?.cashCents || 0) / 100).toFixed(2)}
                    </p>
                    <p
                      className="text-xs sm:text-sm"
                      style={{ color: "#FCD34D" }}
                    >
                      USD
                    </p>
                  </div>
                  <div
                    className="p-2 sm:p-3 rounded-full"
                    style={{ backgroundColor: "rgba(252, 211, 77, 0.1)" }}
                  >
                    <DollarSign
                      className="h-5 w-5 sm:h-6 sm:w-6"
                      style={{ color: "#FCD34D" }}
                    />
                  </div>
                </div>
              </div>

              {/* Lifetime Points */}
              <div
                className="p-4 sm:p-6 border rounded-xl sm:rounded-2xl backdrop-blur-sm transition-all duration-300 hover:scale-105"
                style={{
                  backgroundColor: "rgba(17, 17, 17, 0.8)",
                  borderColor: "rgba(0, 255, 170, 0.2)",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(0, 255, 170, 0.5)";
                  e.currentTarget.style.boxShadow =
                    "0 8px 24px rgba(0, 255, 170, 0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(0, 255, 170, 0.2)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 12px rgba(0, 0, 0, 0.3)";
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p
                      className="text-sm sm:text-base font-medium"
                      style={{ color: "#83EFAA" }}
                    >
                      Lifetime Points
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-white">
                      {wallet?.lifetimePoints || 0}
                    </p>
                    <p
                      className="text-xs sm:text-sm"
                      style={{ color: "#83EFAA" }}
                    >
                      total earned
                    </p>
                  </div>
                  <div
                    className="p-2 sm:p-3 rounded-full"
                    style={{ backgroundColor: "rgba(0, 255, 170, 0.1)" }}
                  >
                    <TrendingUp
                      className="h-5 w-5 sm:h-6 sm:w-6"
                      style={{ color: "#83EFAA" }}
                    />
                  </div>
                </div>
              </div>

              {/* Campaigns Count */}
              <div
                className="p-4 sm:p-6 border rounded-xl sm:rounded-2xl backdrop-blur-sm transition-all duration-300 hover:scale-105"
                style={{
                  backgroundColor: "rgba(17, 17, 17, 0.8)",
                  borderColor: "rgba(0, 255, 85, 0.2)",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(0, 255, 85, 0.5)";
                  e.currentTarget.style.boxShadow =
                    "0 8px 24px rgba(0, 255, 85, 0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(0, 255, 85, 0.2)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 12px rgba(0, 0, 0, 0.3)";
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p
                      className="text-sm sm:text-base font-medium"
                      style={{ color: "#83EFAA" }}
                    >
                      Campaigns
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-white">
                      {
                        transactions.filter((t) =>
                          t.description.includes("Campaign")
                        ).length
                      }
                    </p>
                    <p
                      className="text-xs sm:text-sm"
                      style={{ color: "#83EFAA" }}
                    >
                      total campaigns
                    </p>
                  </div>
                  <div
                    className="p-2 sm:p-3 rounded-full"
                    style={{ backgroundColor: "rgba(0, 255, 85, 0.1)" }}
                  >
                    <Gift
                      className="h-5 w-5 sm:h-6 sm:w-6"
                      style={{ color: "#83EFAA" }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Transaction History */}
            <div
              className="border rounded-xl sm:rounded-2xl backdrop-blur-sm overflow-hidden"
              style={{
                backgroundColor: "rgba(17, 17, 17, 0.8)",
                borderColor: "rgba(0, 255, 136, 0.2)",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
              }}
            >
              <div
                className="p-4 sm:p-6 border-b"
                style={{ borderColor: "rgba(0, 255, 136, 0.1)" }}
              >
                <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                  <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                  Transaction History
                </h2>
              </div>
              <div className="p-0">
                {transactions.length === 0 ? (
                  <div className="p-6 sm:p-8 text-center">
                    <Clock className="h-10 w-10 sm:h-12 sm:w-12 text-gray-500 mx-auto mb-3 sm:mb-4" />
                    <p className="text-gray-400 text-base sm:text-lg">
                      No transactions yet
                    </p>
                    <p className="text-gray-500 text-sm sm:text-base">
                      Your campaign spending and point earnings will appear here
                    </p>
                  </div>
                ) : (
                  <div
                    className="divide-y"
                    style={{ borderColor: "rgba(60, 60, 60, 0.3)" }}
                  >
                    {transactions.map((transaction) => {
                      const hasCash = !!(
                        transaction.cashCents && transaction.cashCents > 0
                      );
                      return (
                        <div
                          key={transaction.id}
                          className="p-4 sm:p-6 hover:bg-gray-700/30 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                              {getTransactionIcon(transaction.type, hasCash)}
                              <div className="min-w-0 flex-1">
                                <p className="text-white font-medium text-sm sm:text-base truncate">
                                  {transaction.description}
                                </p>
                                <p className="text-gray-400 text-xs sm:text-sm">
                                  {formatDate(transaction.createdAt)}
                                </p>
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0 ml-2">
                              {hasCash ? (
                                <div>
                                  <p
                                    className={`font-bold text-sm sm:text-base ${getTransactionColor(
                                      transaction.type,
                                      hasCash
                                    )}`}
                                  >
                                    {transaction.type === "credit" ? "+" : "-"}$
                                    {(
                                      (transaction.cashCents || 0) / 100
                                    ).toFixed(2)}
                                  </p>
                                  <p className="text-gray-400 text-xs">USD</p>
                                </div>
                              ) : (
                                <div>
                                  <p
                                    className={`font-bold text-sm sm:text-base ${getTransactionColor(
                                      transaction.type,
                                      hasCash
                                    )}`}
                                  >
                                    {transaction.type === "credit" ? "+" : "-"}
                                    {transaction.points}
                                  </p>
                                  <p className="text-gray-400 text-xs">
                                    points
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
