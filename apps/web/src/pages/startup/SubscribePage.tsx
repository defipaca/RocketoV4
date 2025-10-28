/** @format */

import { profilesService, subscriptionsService } from "@rocketo/data";
import { useNotificationContext } from "@rocketo/ui";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle,
  Clock,
  CreditCard,
  Crown,
  Lock,
  PartyPopper,
  Rocket,
  Shield,
  Star,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function SubscribePage() {
  const { user, updateUserRole } = useAuth();
  const navigate = useNavigate();
  const { showError } = useNotificationContext();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [startupId, setStartupId] = useState<string | null>(null);
  const [startupLoading, setStartupLoading] = useState(true);
  const [slotsRemaining, setSlotsRemaining] = useState(100); // Default to 100
  const [slotsLoading, setSlotsLoading] = useState(true);
  const selectedPlan = searchParams.get("plan") || "starter";
  const isSuccess = searchParams.get("success") === "subscription";

  console.log("🔧 SubscribePage loaded:", {
    user: user
      ? { id: user.id, role: user.role, clerkRole: user.clerkRole }
      : null,
    selectedPlan,
    searchParams: Object.fromEntries(searchParams.entries()),
  });

  // Auto-assign startup role if user doesn't have it
  useEffect(() => {
    if (
      user &&
      user.clerkRole !== "startup_unverified" &&
      user.clerkRole !== "startup_verified"
    ) {
      console.log(
        "🔧 User doesn't have startup role, auto-assigning startup_unverified"
      );
      updateUserRole("startup_unverified");
    }
  }, [user, updateUserRole]);

  useEffect(() => {
    (async () => {
      if (!user) return;
      try {
        console.log("🔧 Loading startup profile for user:", user.id);
        const startup = await profilesService.getStartupByOwner(user.id);
        console.log("🔧 Startup profile result:", startup);
        if (startup) {
          setStartupId(startup.id);
        } else {
          console.log(
            "⚠️ No startup profile found, user needs to create one first"
          );
        }
      } catch (error) {
        console.error("❌ Error loading startup profile:", error);
      } finally {
        setStartupLoading(false);
      }
    })();
  }, [user]);

  // Fetch OG lifetime slot count
  useEffect(() => {
    (async () => {
      try {
        console.log("🔧 Fetching OG lifetime slot count...");
        const slotCount = await subscriptionsService.getOGLifetimeSlotCount();
        console.log("✅ OG lifetime slots:", slotCount);
        setSlotsRemaining(slotCount.remainingSlots);
      } catch (error) {
        console.error("❌ Error loading slot count:", error);
        // Keep default value of 100 on error
      } finally {
        setSlotsLoading(false);
      }
    })();
  }, []);

  const handleSubscribe = async (planId: string, priceId: string) => {
    console.log("🔧 handleSubscribe called:", {
      planId,
      priceId,
      user: !!user,
      startupId,
    });

    if (!user) {
      console.error("❌ No user found");
      showError("Authentication Required", "Please sign in to subscribe");
      return;
    }

    if (!startupId) {
      console.error("❌ No startup ID found");
      showError("Profile Required", "Please create a startup profile first");
      navigate("/startup/create");
      return;
    }

    setLoading(true);
    try {
      console.log("🔧 Creating checkout session...");
      const session = await subscriptionsService.createCheckoutSession({
        startupId,
        planId,
        priceId,
        successUrl:
          window.location.origin + "/startup/subscribe?success=subscription",
        cancelUrl: window.location.href,
      });
      console.log("✅ Checkout session created:", session);
      window.location.href = session.url;
    } catch (e: any) {
      console.error("❌ Subscription error:", e);
      showError(
        "Subscription Failed",
        e.message || "Failed to start subscription"
      );
    } finally {
      setLoading(false);
    }
  };

  const plans = [
    {
      id: "og_lifetime",
      name: "OG Lifetime Access",
      price: "$99",
      period: " once",
      originalPrice: "$297",
      description: "67% off - Limited to 100 slots only",
      priceId: "price_og_lifetime",
      popular: true,
      slotsLeft: slotsRemaining, // Dynamic slot count from database
      features: [
        "Unlimited campaign creation",
        "Advanced analytics & insights",
        "Priority support & onboarding",
        "Custom branding & rewards",
        "API access & integrations",
        "Early access to new features",
        "Exclusive OG community access",
        "Beta price lock guarantee",
        "Lifetime access - no recurring fees",
      ],
    },
  ];

  return (
    <div className="relative w-full min-h-screen px-4 py-8 bg-dark-bg">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float bg-gradient-to-r from-neon-green via-accent-400 to-neon-green opacity-8"></div>
        <div
          className="absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float bg-gradient-to-r from-neon-green via-accent-400 to-neon-green opacity-6"
          style={{ animationDelay: "1s" }}
        ></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate("/startup")}
          className="inline-flex items-center px-4 py-2 mb-6 text-sm font-semibold transition-all duration-200 border rounded-lg group"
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
          <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
          Back to Dashboard
        </button>

        {/* Beta Notice */}
        <div
          className="p-6 mb-8 border rounded-2xl"
          style={{
            background:
              "linear-gradient(135deg, rgba(0, 255, 136, 0.05), rgba(0, 170, 255, 0.05))",
            borderColor: "rgba(0, 255, 136, 0.3)",
            backdropFilter: "blur(10px)",
          }}
        >
          <div className="text-center">
            <div className="flex items-center justify-center mb-3">
              <Rocket className="w-10 h-10" style={{ color: "#83EFAA" }} />
            </div>
            <h2 className="mb-2 text-xl font-bold text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
              Beta Launch - Early Access
            </h2>
            <p className="mb-4 text-gray-300">
              We're in beta mode! All features are currently available to
              everyone.
              <br />
              <span className="font-semibold" style={{ color: "#83EFAA" }}>
                Premium benefits will be activated after beta testing.
              </span>
            </p>
            <div
              className="p-4 text-sm border rounded-lg"
              style={{
                backgroundColor: "rgba(0, 255, 136, 0.05)",
                borderColor: "rgba(0, 255, 136, 0.2)",
              }}
            >
              <p className="mb-2 text-gray-300">
                <strong style={{ color: "#83EFAA" }}>
                  What happens when you subscribe:
                </strong>
              </p>
              <ul className="space-y-1 text-left">
                <li className="flex items-center gap-2">
                  <CheckCircle
                    className="w-4 h-4"
                    style={{ color: "#83EFAA" }}
                  />
                  <span className="text-gray-300">
                    Secure your beta pricing (locked-in for life)
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle
                    className="w-4 h-4"
                    style={{ color: "#83EFAA" }}
                  />
                  <span className="text-gray-300">
                    Get priority access to new features
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle
                    className="w-4 h-4"
                    style={{ color: "#83EFAA" }}
                  />
                  <span className="text-gray-300">
                    Join the exclusive OG community
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-yellow-400" />
                  <span className="text-gray-300">
                    Premium features activate post-beta
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
            OG Lifetime Access
          </h1>
          <p className="text-gray-300">
            Limited to 100 slots - Secure your lifetime access now
          </p>

          {isSuccess && (
            <div
              className="p-4 mt-4 border rounded-lg"
              style={{
                backgroundColor: "rgba(16, 185, 129, 0.1)",
                borderColor: "rgba(16, 185, 129, 0.3)",
              }}
            >
              <p
                className="flex items-center justify-center gap-2 text-sm"
                style={{ color: "#10b981" }}
              >
                <PartyPopper className="w-5 h-5" />
                <span>
                  <strong>Subscription Successful!</strong> Welcome to the OG
                  community. Your lifetime access is now active.
                </span>
              </p>
            </div>
          )}

          <div
            className="p-3 mt-4 border rounded-lg"
            style={{
              backgroundColor: "rgba(16, 185, 129, 0.1)",
              borderColor: "rgba(16, 185, 129, 0.3)",
            }}
          >
            <p
              className="flex items-center justify-center gap-2 text-sm"
              style={{ color: "#10b981" }}
            >
              <CreditCard className="w-5 h-5" />
              <span>
                <strong>Live Payments:</strong> Real payments will be processed
                via Stripe. Secure and encrypted.
              </span>
            </p>
          </div>

          {!startupLoading && !startupId && (
            <div
              className="p-4 mt-4 border rounded-lg"
              style={{
                backgroundColor: "rgba(234, 179, 8, 0.1)",
                borderColor: "rgba(234, 179, 8, 0.3)",
              }}
            >
              <p className="flex items-center justify-center gap-2 text-sm text-yellow-300">
                <AlertTriangle className="w-5 h-5" />
                <span>
                  You need to create a startup profile first to subscribe.
                </span>
                <button
                  onClick={() => navigate("/startup/create")}
                  className="ml-1 text-yellow-400 underline hover:text-yellow-300"
                >
                  Create Profile
                </button>
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-md">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`relative border rounded-2xl ${
                  plan.popular ? "scale-105" : ""
                }`}
                style={{
                  backgroundColor: "rgba(0, 255, 136, 0.05)",
                  borderColor: plan.popular
                    ? "rgba(0, 255, 136, 0.5)"
                    : "rgba(0, 255, 136, 0.2)",
                  borderWidth: plan.popular ? "2px" : "1px",
                  backdropFilter: "blur(10px)",
                }}
              >
                {plan.popular && (
                  <div className="absolute transform -translate-x-1/2 -top-3 left-1/2">
                    <div
                      className="flex items-center gap-2 px-4 py-1 rounded-full"
                      style={{
                        background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                        color: "#000",
                      }}
                    >
                      <Crown className="w-4 h-4" />
                      <span className="text-sm font-bold">LIMITED SLOTS</span>
                    </div>
                  </div>
                )}

                <div className="flex flex-col h-full p-8">
                  <div className="mb-6 text-center">
                    <h3 className="mb-2 text-xl font-bold text-white">
                      {plan.name}
                    </h3>
                    <div className="flex items-baseline justify-center gap-1 mb-2">
                      <span className="text-3xl font-bold text-white">
                        {plan.price}
                      </span>
                      <span className="text-gray-400">{plan.period}</span>
                    </div>
                    {plan.originalPrice && (
                      <div className="mb-2 text-center">
                        <span className="text-gray-500 line-through">
                          {plan.originalPrice}
                        </span>
                        <span
                          className="ml-2 text-sm font-bold"
                          style={{ color: "#83EFAA" }}
                        >
                          67% OFF
                        </span>
                      </div>
                    )}
                    <p className="text-sm text-gray-300">{plan.description}</p>

                    {/* Slots Left Display */}
                    <div
                      className="p-3 mt-3 border rounded-lg"
                      style={{
                        backgroundColor: "rgba(239, 68, 68, 0.1)",
                        borderColor: "rgba(239, 68, 68, 0.3)",
                      }}
                    >
                      <div className="flex items-center justify-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-red-400" />
                        <span className="text-sm font-bold text-red-300">
                          Only {plan.slotsLeft} slots left!
                        </span>
                      </div>
                    </div>
                  </div>

                  <ul className="flex-grow mb-8 space-y-3">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <CheckCircle
                          className="flex-shrink-0 w-5 h-5"
                          style={{ color: "#83EFAA" }}
                        />
                        <span className="text-sm text-gray-300">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto">
                    <button
                      onClick={() => handleSubscribe(plan.id, plan.priceId)}
                      disabled={loading || !startupId || plan.slotsLeft <= 0}
                      className="w-full py-4 font-semibold transition-all duration-200 rounded-lg"
                      style={{
                        background:
                          !startupId || plan.slotsLeft <= 0
                            ? "rgba(100, 100, 100, 0.5)"
                            : plan.popular
                            ? "linear-gradient(135deg, #83EFAA, #83EFAA)"
                            : "linear-gradient(135deg, #0066ff, #0088ff)",
                        color:
                          !startupId || plan.slotsLeft <= 0 ? "#666" : "#000",
                        cursor:
                          loading || !startupId || plan.slotsLeft <= 0
                            ? "not-allowed"
                            : "pointer",
                        boxShadow:
                          !startupId || plan.slotsLeft <= 0
                            ? "none"
                            : "0 2px 10px rgba(0, 255, 136, 0.3)",
                      }}
                      onMouseEnter={(e) => {
                        if (!loading && startupId && plan.slotsLeft > 0) {
                          e.currentTarget.style.boxShadow =
                            "0 4px 20px rgba(0, 255, 136, 0.5)";
                          e.currentTarget.style.transform = "scale(1.02)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!loading && startupId && plan.slotsLeft > 0) {
                          e.currentTarget.style.boxShadow =
                            "0 2px 10px rgba(0, 255, 136, 0.3)";
                          e.currentTarget.style.transform = "scale(1)";
                        }
                      }}
                    >
                      {loading
                        ? "Processing..."
                        : !startupId
                        ? "Create Profile First"
                        : plan.slotsLeft <= 0
                        ? "Sold Out"
                        : `Secure Your OG Access - ${plan.price}`}
                    </button>

                    {plan.popular && (
                      <div className="mt-4 text-center">
                        <div
                          className="flex items-center justify-center gap-2 text-sm"
                          style={{ color: "#83EFAA" }}
                        >
                          <Star className="w-4 h-4" />
                          <span>Limited time beta pricing</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 text-sm text-center text-gray-400">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Lock className="w-4 h-4" style={{ color: "#83EFAA" }} />
            <p>Secure payment powered by Stripe</p>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Shield className="w-4 h-4" style={{ color: "#83EFAA" }} />
            <p>All plans include our 30-day money-back guarantee</p>
          </div>
        </div>
      </div>
    </div>
  );
}
