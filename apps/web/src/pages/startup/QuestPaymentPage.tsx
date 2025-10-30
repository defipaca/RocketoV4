/** @format */

import { campaignsService } from "@rocketo/data";
import { Button, useNotificationContext } from "@rocketo/ui";
import {
  ArrowLeft,
  CheckCircle,
  CreditCard,
  Loader2,
  Shield,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

interface QuestPaymentData {
  campaignId?: string;
  title: string;
  cashAmount: number;
  maxParticipants: number;
  totalAmount: number;
  platformFee: number;
  totalWithFee: number;
  startupId: string;
  enhancedDescription: string;
}

export function QuestPaymentPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showSuccess, showError, showWarning } = useNotificationContext();

  const [loading, setLoading] = useState(false);
  const [paymentData, setPaymentData] = useState<QuestPaymentData | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<
    "pending" | "processing" | "success" | "failed"
  >("pending");
  const [stripeSessionId, setStripeSessionId] = useState<string | null>(null);

  const campaignId = searchParams.get("campaignId");

  useEffect(() => {
    if (!user) {
      navigate("/startup");
      return;
    }

    // Check if this is a payment success callback
    const sessionId = searchParams.get("session_id");
    const paymentSuccess = searchParams.get("payment_success");

    if (paymentSuccess === "true") {
      // Get session ID from sessionStorage if not in URL
      const storedSessionId =
        sessionStorage.getItem("stripe_session_id") || sessionId;
      if (storedSessionId) {
        handlePaymentSuccess(storedSessionId);
      } else {
        console.error("No session ID found");
        showError(
          "Payment Error",
          "Could not verify payment. Please contact support."
        );
      }
    } else if (paymentSuccess === "false") {
      handlePaymentFailure();
    } else {
      // Load quest data for payment
      loadQuestData();
    }
  }, [user, searchParams]);

  const loadQuestData = async () => {
    try {
      setLoading(true);

      // Get quest data from sessionStorage
      const questDataString = sessionStorage.getItem("pendingCashQuest");
      if (!questDataString) {
        showError(
          "No Quest Data",
          "No quest data found. Please create a quest first."
        );
        navigate("/startup");
        return;
      }

      const questData = JSON.parse(questDataString);

      // Calculate payment amounts
      const totalAmount = questData.cashAmount * questData.maxParticipants;
      const platformFee = totalAmount * 0.06;
      const totalWithFee = totalAmount + platformFee;

      setPaymentData({
        title: questData.title,
        cashAmount: questData.cashAmount,
        maxParticipants: questData.maxParticipants,
        totalAmount,
        platformFee,
        totalWithFee,
        startupId: questData.startupId,
        enhancedDescription: questData.enhancedDescription,
      });
    } catch (error) {
      console.error("Failed to load quest data:", error);
      showError("Error", "Failed to load quest payment information.");
      navigate("/startup");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = async (sessionId: string) => {
    try {
      setPaymentStatus("processing");

      // Verify payment with backend
      const response = await fetch("/api/stripe/verify-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId,
        }),
      });

      if (response.ok) {
        // Get quest data from sessionStorage
        const questDataString = sessionStorage.getItem("pendingCashQuest");
        if (!questDataString) {
          throw new Error("Quest data not found");
        }

        const questData = JSON.parse(questDataString);

        // Create the campaign after successful payment
        const campaign = await campaignsService.createCampaign({
          startupId: questData.startupId,
          title: questData.title,
          summary: questData.enhancedDescription,
          detailsMd: `${questData.enhancedDescription}\n\n**Reward:** $${
            questData.cashAmount
          } per person\n**Distribution:** ${
            questData.distributionMethod === "fcfs"
              ? "First Come First Serve"
              : questData.distributionMethod === "lottery"
              ? "Lucky Draw"
              : "Equal Distribution"
          }\n**Max Participants:** ${questData.maxParticipants}${
            questData.distributionMethod !== "fcfs"
              ? `\n**Duration:** ${questData.durationDays || 7} days`
              : ""
          }`,
          budgetPoints: 0, // Cash quests have 0 budget points
          distributionMethod: questData.distributionMethod,
          durationDays:
            questData.distributionMethod !== "fcfs"
              ? questData.durationDays || 7
              : undefined,
          customRewardTitle: questData.customRewardTitle || undefined,
          customRewardDescription:
            questData.customRewardDescription || undefined,
          collectEmails: true, // Always collect emails for cash rewards
          emailCollectionPurpose: "Process cash reward payment to participants",
        });

        // Create the quest task
        await campaignsService.createTask(campaign.id, {
          title: questData.title,
          type: "custom",
          instructionsMd: questData.enhancedDescription,
          rewardPoints: 0, // Cash quests have 0 reward points
          maxCompletions: questData.maxParticipants,
          requiresProof: questData.verification !== "simple",
          proofType:
            questData.verification === "simple"
              ? "text"
              : questData.verification,
          orderIndex: 0,
          metadata: {
            cashRewardCents: Math.round(questData.cashAmount * 100), // Store cash amount in cents
            questType: "cash",
          },
        });

        // Activate the quest
        await campaignsService.publishCampaign(campaign.id);

        // Credit the cash amount to the user's wallet (this represents the money they paid for the quest)
        const { walletsService } = await import("@rocketo/data");
        await walletsService.creditCash(
          user.id,
          Math.round(questData.cashAmount * questData.maxParticipants * 100), // Convert to cents
          `Quest payment: ${questData.title}`
        );

        // Clear the session storage
        sessionStorage.removeItem("pendingCashQuest");
        sessionStorage.removeItem("stripe_session_id");

        setPaymentStatus("success");
        showSuccess(
          "Payment Successful!",
          "Your quest has been activated and is now live! Participants can start completing it."
        );

        // Redirect to startup dashboard after 3 seconds
        setTimeout(() => {
          navigate("/startup");
        }, 3000);
      } else {
        throw new Error("Payment verification failed");
      }
    } catch (error) {
      console.error("Payment verification failed:", error);
      setPaymentStatus("failed");
      showError(
        "Payment Verification Failed",
        "There was an issue verifying your payment. Please contact support."
      );
    }
  };

  const handlePaymentFailure = () => {
    setPaymentStatus("failed");
    showError(
      "Payment Failed",
      "Your payment could not be processed. Please try again."
    );
  };

  const initiatePayment = async () => {
    if (!paymentData) return;

    try {
      setLoading(true);

      // Create Stripe checkout session
      const response = await fetch("/api/stripe/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: Math.round(paymentData.totalWithFee * 100), // Convert to cents
          title: paymentData.title,
          ...(campaignId && { campaignId }),
          successUrl: `${window.location.origin}/startup/quest-payment?payment_success=true`,
          cancelUrl: `${window.location.origin}/startup/quest-payment?payment_success=false`,
        }),
      });

      const { sessionId, url } = await response.json();

      if (url && sessionId) {
        setStripeSessionId(sessionId);
        // Store session ID for verification after payment
        sessionStorage.setItem("stripe_session_id", sessionId);
        // Redirect to Stripe checkout
        window.location.href = url;
      } else {
        throw new Error("Failed to create checkout session");
      }
    } catch (error) {
      console.error("Payment initiation failed:", error);
      showError(
        "Payment Error",
        "Failed to initiate payment. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/startup");
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold text-white">
            Not Authenticated
          </h1>
          <p className="mb-6 text-gray-400">Please sign in to continue.</p>
          <Button onClick={() => navigate("/auth/signin")}>Sign In</Button>
        </div>
      </div>
    );
  }

  if (loading && !paymentData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-center">
          <Loader2 className="w-8 h-8 mx-auto mb-4 text-emerald-400 animate-spin" />
          <p className="text-gray-400">Loading payment information...</p>
        </div>
      </div>
    );
  }

  if (paymentStatus === "success") {
    return (
      <div
        className="relative w-full min-h-screen px-4 py-8 mx-auto overflow-hidden"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="text-center">
            <CheckCircle className="w-16 h-16 mx-auto mb-6 text-emerald-400" />
            <h1 className="mb-4 text-3xl font-bold text-white">
              Payment Successful!
            </h1>
            <p className="mb-6 text-gray-300">
              Your quest "{paymentData?.title}" has been activated and is now
              live!
            </p>
            <p className="text-sm text-gray-400">
              Redirecting to your dashboard in a few seconds...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (paymentStatus === "failed") {
    return (
      <div
        className="relative w-full min-h-screen px-4 py-8 mx-auto overflow-hidden"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-6 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-2xl">❌</span>
            </div>
            <h1 className="mb-4 text-3xl font-bold text-white">
              Payment Failed
            </h1>
            <p className="mb-6 text-gray-300">
              Your payment could not be processed. Please try again.
            </p>
            <div className="flex gap-4 justify-center">
              <Button onClick={initiatePayment} disabled={loading}>
                Try Again
              </Button>
              <Button onClick={handleCancel} variant="outline">
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!paymentData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-bold text-white">
            Payment Information Not Found
          </h1>
          <p className="mb-6 text-gray-400">Unable to load payment details.</p>
          <Button onClick={() => navigate("/startup")}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full min-h-screen px-4 py-8 mx-auto overflow-hidden"
      style={{ backgroundColor: "#0B0B0B" }}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #FCD34D, #F59E0B, #D97706)",
            opacity: 0.08,
          }}
        ></div>
        <div
          className="absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #FCD34D, #F59E0B, #D97706)",
            opacity: 0.06,
            animationDelay: "1s",
          }}
        ></div>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={handleCancel}
            className="inline-flex items-center px-4 py-2 mb-4 text-sm font-semibold transition-all duration-200 border rounded-lg"
            style={{
              color: "#FCD34D",
              borderColor: "rgba(252, 211, 77, 0.3)",
              backgroundColor: "rgba(252, 211, 77, 0.05)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(252, 211, 77, 0.5)";
              e.currentTarget.style.backgroundColor = "rgba(252, 211, 77, 0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(252, 211, 77, 0.3)";
              e.currentTarget.style.backgroundColor =
                "rgba(252, 211, 77, 0.05)";
            }}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </button>

          <h1 className="text-3xl font-bold text-transparent bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text">
            Complete Quest Payment
          </h1>
          <p className="mt-1 text-gray-300">
            Pay to activate your cash quest and make it live
          </p>
        </div>

        {/* Quest Summary */}
        <div className="mb-8 p-6 border border-gray-600 rounded-xl bg-gray-800/50">
          <h2 className="mb-4 text-xl font-semibold text-white">
            Quest Summary
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-300">Quest Title:</span>
              <span className="text-white font-medium">
                {paymentData.title}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Reward per participant:</span>
              <span className="text-white font-medium">
                ${paymentData.cashAmount}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Max participants:</span>
              <span className="text-white font-medium">
                {paymentData.maxParticipants}
              </span>
            </div>
            <div className="flex justify-between border-t border-gray-600 pt-3">
              <span className="text-gray-300">Subtotal:</span>
              <span className="text-white font-medium">
                ${paymentData.totalAmount.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-orange-300">Platform fee (6%):</span>
              <span className="text-orange-300 font-medium">
                ${paymentData.platformFee.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between border-t border-gray-600 pt-3">
              <span className="text-yellow-300 font-semibold text-lg">
                Total Amount:
              </span>
              <span className="text-yellow-300 font-semibold text-lg">
                ${paymentData.totalWithFee.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Security */}
        <div className="mb-8 p-4 border border-gray-600 rounded-lg bg-gray-800/30">
          <div className="flex items-center gap-3 mb-3">
            <Shield className="w-5 h-5 text-emerald-400" />
            <h3 className="font-semibold text-white">Secure Payment</h3>
          </div>
          <div className="text-sm text-gray-300 space-y-1">
            <p>• Powered by Stripe - Industry standard security</p>
            <p>• Your payment information is encrypted and secure</p>
            <p>• Quest will only go live after successful payment</p>
            <p>• Full refund if quest doesn't activate properly</p>
          </div>
        </div>

        {/* Payment Button */}
        <div className="space-y-4">
          <button
            onClick={initiatePayment}
            disabled={loading}
            className="w-full flex items-center justify-center px-8 py-4 text-lg font-semibold transition-all duration-200 rounded-xl"
            style={{
              background: loading ? "rgba(252, 211, 77, 0.5)" : "#FCD34D",
              color: "#27272a",
              boxShadow: "0 4px 20px rgba(252, 211, 77, 0.3)",
              cursor: loading ? "not-allowed" : "pointer",
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.boxShadow =
                  "0 6px 25px rgba(252, 211, 77, 0.5)";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow =
                "0 4px 20px rgba(252, 211, 77, 0.3)";
            }}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="w-5 h-5 mr-2" />
                Pay ${paymentData.totalWithFee.toFixed(2)} to Activate Quest
              </>
            )}
          </button>

          <button
            onClick={handleCancel}
            className="w-full px-8 py-3 font-semibold transition-all duration-200 border rounded-xl text-gray-300 border-gray-600 hover:border-gray-500 hover:text-white"
          >
            Cancel
          </button>
        </div>

        {/* Additional Info */}
        <div className="mt-8 p-4 border border-gray-600 rounded-lg bg-gray-800/20">
          <h3 className="mb-2 font-semibold text-white">What happens next?</h3>
          <div className="text-sm text-gray-300 space-y-1">
            <p>1. Complete secure payment via Stripe</p>
            <p>2. Quest automatically goes live</p>
            <p>3. Participants can start completing your quest</p>
            <p>4. You'll receive email notifications for submissions</p>
          </div>
        </div>
      </div>
    </div>
  );
}
