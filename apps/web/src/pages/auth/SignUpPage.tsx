/** @format */

import { SignUp, useAuth as useClerkAuth } from "@clerk/clerk-react";
import { useAnalytics } from "@rocketo/data";
import { AlertCircle, Building, Rocket, User } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function SignUpPage() {
  const [selectedRole, setSelectedRole] = useState<
    "community" | "startup_unverified"
  >("community");
  const [showAlreadySignedUpAlert, setShowAlreadySignedUpAlert] =
    useState(false);

  const { user } = useAuth();
  const { isSignedIn } = useClerkAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { trackConversion, trackUserJourney } = useAnalytics();

  // Get redirect URL from query params
  const redirectUrl = searchParams.get("redirect");
  const roleParam = searchParams.get("role");

  // Check if user is already signed up and redirect them
  useEffect(() => {
    if (isSignedIn && user) {
      setShowAlreadySignedUpAlert(true);

      // Scroll to top to show the alert
      window.scrollTo({ top: 0, behavior: "smooth" });

      // Track successful user registration
      trackConversion("user_registration", 1, {
        user_role: user.clerkRole,
        registration_method: "clerk_signup",
      });

      trackUserJourney("registration_complete", {
        user_role: user.clerkRole,
        redirect_path:
          redirectUrl ||
          (user.clerkRole === "startup_unverified" ||
          user.clerkRole === "startup_verified"
            ? "/startup"
            : "/community"),
      });

      // Use redirect URL if provided, otherwise redirect based on user's role
      const finalRedirectPath = redirectUrl || "/app-dashboard";
      setTimeout(() => {
        navigate(finalRedirectPath);
      }, 3000);
    }
  }, [
    isSignedIn,
    user,
    navigate,
    trackConversion,
    trackUserJourney,
    redirectUrl,
  ]);

  // Store the selected role in localStorage so it can be used during auth sync
  const handleRoleChange = (role: "community" | "startup_unverified") => {
    setSelectedRole(role);
    localStorage.setItem("selectedRole", role);
  };

  // Set initial role in localStorage when component mounts
  React.useEffect(() => {
    // Pre-select role based on URL parameter
    if (roleParam === "startup_unverified") {
      setSelectedRole("startup_unverified");
    }
    localStorage.setItem("selectedRole", selectedRole);
  }, [roleParam]);

  return (
    <div
      className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
      style={{ backgroundColor: "#0B0B0B" }}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.12,
          }}
        ></div>
        <div
          className="absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.1,
            animationDelay: "1s",
          }}
        ></div>
      </div>

      {/* Already Signed Up Alert */}
      {showAlreadySignedUpAlert && (
        <div className="fixed top-4 right-4 z-50 max-w-md animate-slide-in">
          <div
            className="border rounded-xl p-4 shadow-lg backdrop-blur-sm"
            style={{
              backgroundColor: "rgba(217, 119, 6, 0.15)",
              borderColor: "rgba(251, 191, 36, 0.5)",
              boxShadow: "0 0 20px rgba(251, 191, 36, 0.3)",
            }}
          >
            <div className="flex items-center gap-3">
              <AlertCircle
                className="h-5 w-5 flex-shrink-0"
                style={{ color: "#fbbf24" }}
              />
              <div>
                <h4 className="font-semibold" style={{ color: "#fef3c7" }}>
                  Already Signed Up!
                </h4>
                <p className="text-sm mt-1" style={{ color: "#fde68a" }}>
                  You're already signed in. Redirecting you to your dashboard...
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-md w-full space-y-8 relative z-10">
        {/* Logo and Header */}
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 font-bold text-2xl text-white mb-8 transition-transform hover:scale-105 duration-200"
          >
            <div
              className="p-2 rounded-xl"
              style={{
                background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                boxShadow: "0 0 20px rgba(0, 255, 136, 0.4)",
              }}
            >
              <Rocket className="h-6 w-6 text-black" />
            </div>
            <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Rocketo
            </span>
          </Link>

          <h1 className="text-4xl font-bold text-white mb-3">
            Join the Community
          </h1>
          <p className="text-lg text-gray-300 leading-relaxed">
            Choose your path and start your journey
          </p>
        </div>

        {/* Main Card */}
        <div
          className="rounded-2xl shadow-2xl p-8 border backdrop-blur-sm"
          style={{
            backgroundColor: "rgba(17, 17, 17, 0.8)",
            borderColor: "rgba(0, 255, 136, 0.2)",
            boxShadow:
              "0 8px 32px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(0, 255, 136, 0.1)",
          }}
        >
          {/* Role Selection */}
          <div className="space-y-3 mb-6">
            <label className="block text-sm font-semibold text-gray-300">
              I am a:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleRoleChange("community")}
                className={`p-4 rounded-xl border-2 transition-all duration-200 group ${
                  selectedRole === "community" ? "scale-105" : "hover:scale-105"
                }`}
                style={{
                  backgroundColor:
                    selectedRole === "community"
                      ? "rgba(0, 255, 136, 0.15)"
                      : "rgba(30, 30, 30, 0.5)",
                  borderColor:
                    selectedRole === "community"
                      ? "#83EFAA"
                      : "rgba(60, 60, 60, 0.5)",
                  boxShadow:
                    selectedRole === "community"
                      ? "0 0 20px rgba(0, 255, 136, 0.3)"
                      : "none",
                }}
              >
                <User
                  className="h-6 w-6 mx-auto mb-2"
                  style={{
                    color: selectedRole === "community" ? "#83EFAA" : "#9ca3af",
                  }}
                />
                <div
                  className="font-semibold text-sm"
                  style={{
                    color: selectedRole === "community" ? "#83EFAA" : "#e5e7eb",
                  }}
                >
                  Community Member
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  Complete quests & earn rewards
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange("startup_unverified")}
                className={`p-4 rounded-xl border-2 transition-all duration-200 group ${
                  selectedRole === "startup_unverified"
                    ? "scale-105"
                    : "hover:scale-105"
                }`}
                style={{
                  backgroundColor:
                    selectedRole === "startup_unverified"
                      ? "rgba(0, 255, 170, 0.15)"
                      : "rgba(30, 30, 30, 0.5)",
                  borderColor:
                    selectedRole === "startup_unverified"
                      ? "#83EFAA"
                      : "rgba(60, 60, 60, 0.5)",
                  boxShadow:
                    selectedRole === "startup_unverified"
                      ? "0 0 20px rgba(0, 255, 170, 0.3)"
                      : "none",
                }}
              >
                <Building
                  className="h-6 w-6 mx-auto mb-2"
                  style={{
                    color:
                      selectedRole === "startup_unverified"
                        ? "#83EFAA"
                        : "#9ca3af",
                  }}
                />
                <div
                  className="font-semibold text-sm"
                  style={{
                    color:
                      selectedRole === "startup_unverified"
                        ? "#83EFAA"
                        : "#e5e7eb",
                  }}
                >
                  Startup
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  Launch growth campaigns
                </div>
              </button>
            </div>
          </div>

          {/* Clerk Sign Up Component */}
          <SignUp
            routing="path"
            path="/auth/signup"
            fallbackRedirectUrl={redirectUrl || "/app-dashboard"}
            signInUrl="/app-dashboard"
            appearance={{
              elements: {
                formButtonPrimary: {
                  background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                  color: "#000",
                  fontSize: "14px",
                  textTransform: "none",
                  fontWeight: "600",
                  boxShadow: "0 2px 10px rgba(131, 239, 170, 0.3)",
                  "&:hover": {
                    background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                    boxShadow: "0 4px 20px rgba(131, 239, 170, 0.5)",
                  },
                },
                socialButton: {
                  background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                  color: "#000",
                  fontSize: "14px",
                  textTransform: "none",
                  fontWeight: "600",
                  boxShadow: "0 2px 10px rgba(131, 239, 170, 0.3)",
                  "&:hover": {
                    background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                    boxShadow: "0 4px 20px rgba(131, 239, 170, 0.5)",
                  },
                },
                card: {
                  boxShadow: "none",
                  background: "transparent",
                },
                headerTitle: "hidden",
                headerSubtitle: "hidden",
                formFieldInput: {
                  backgroundColor: "rgba(30, 30, 30, 0.6)",
                  borderColor: "rgba(60, 60, 60, 0.5)",
                  color: "#fff",
                  "&:focus": {
                    borderColor: "#83EFAA",
                    boxShadow: "0 0 0 1px #83EFAA",
                  },
                },
                formFieldLabel: {
                  color: "#d1d5db",
                },
                // Role selection buttons
                identityPreview: {
                  backgroundColor: "rgba(30, 30, 30, 0.6)",
                  borderColor: "rgba(60, 60, 60, 0.5)",
                },
                identityPreviewText: {
                  color: "#fff",
                },
                identityPreviewEditButton: {
                  color: "#83EFAA",
                },
                // Role selection specific styling
                roleSelector: {
                  backgroundColor: "transparent",
                },
                roleButton: {
                  backgroundColor: "rgba(30, 30, 30, 0.6)",
                  borderColor: "rgba(60, 60, 60, 0.5)",
                  color: "#fff",
                  "&:hover": {
                    backgroundColor: "rgba(40, 40, 40, 0.8)",
                    borderColor: "rgba(131, 239, 170, 0.3)",
                  },
                },
                roleButtonSelected: {
                  backgroundColor: "rgba(131, 239, 170, 0.1)",
                  borderColor: "#83EFAA",
                  color: "#83EFAA",
                },
                // Links and text
                footerActionLink: {
                  color: "#83EFAA",
                  "&:hover": {
                    color: "#83EFAA",
                  },
                },
                footerActionText: {
                  color: "#d1d5db",
                },
                // Alternative methods
                alternativeMethodsBlockButton: {
                  color: "#83EFAA",
                  "&:hover": {
                    color: "#83EFAA",
                  },
                },
                // Form resend code
                formResendCodeLink: {
                  color: "#83EFAA",
                },
                // Form field error
                formFieldErrorText: {
                  color: "#ef4444",
                },
                // Form field success
                formFieldSuccessText: {
                  color: "#83EFAA",
                },
                // Form field warning
                formFieldWarningText: {
                  color: "#f59e0b",
                },
                // Form field info
                formFieldInfoText: {
                  color: "#6b7280",
                },
                // Form field hint
                formFieldHintText: {
                  color: "#9ca3af",
                },
                // Form field action
                formFieldAction: {
                  color: "#83EFAA",
                },
                // Form field input group
                formFieldInputGroup: {
                  backgroundColor: "rgba(30, 30, 30, 0.6)",
                  borderColor: "rgba(60, 60, 60, 0.5)",
                },
                // Form field input group input
                formFieldInputGroupInput: {
                  backgroundColor: "transparent",
                  borderColor: "transparent",
                  color: "#fff",
                },
                // Form field input group button
                formFieldInputGroupButton: {
                  backgroundColor: "transparent",
                  borderColor: "transparent",
                  color: "#9ca3af",
                },
                // Form field input group button hover
                formFieldInputGroupButtonHover: {
                  backgroundColor: "rgba(60, 60, 60, 0.5)",
                  color: "#fff",
                },
                // Form field input group button focus
                formFieldInputGroupButtonFocus: {
                  backgroundColor: "rgba(60, 60, 60, 0.5)",
                  color: "#fff",
                },
                // Form field input group button active
                formFieldInputGroupButtonActive: {
                  backgroundColor: "rgba(60, 60, 60, 0.7)",
                  color: "#fff",
                },
                // Form field input group button disabled
                formFieldInputGroupButtonDisabled: {
                  backgroundColor: "transparent",
                  color: "#6b7280",
                },
                // Form field input group button loading
                formFieldInputGroupButtonLoading: {
                  backgroundColor: "transparent",
                  color: "#6b7280",
                },
                // Form field input group button error
                formFieldInputGroupButtonError: {
                  backgroundColor: "transparent",
                  color: "#ef4444",
                },
                // Form field input group button success
                formFieldInputGroupButtonSuccess: {
                  backgroundColor: "transparent",
                  color: "#83EFAA",
                },
                // Form field input group button warning
                formFieldInputGroupButtonWarning: {
                  backgroundColor: "transparent",
                  color: "#f59e0b",
                },
                // Form field input group button info
                formFieldInputGroupButtonInfo: {
                  backgroundColor: "transparent",
                  color: "#6b7280",
                },
                // Form field input group button hint
                formFieldInputGroupButtonHint: {
                  backgroundColor: "transparent",
                  color: "#9ca3af",
                },
                // Form field input group button action
                formFieldInputGroupButtonAction: {
                  backgroundColor: "transparent",
                  color: "#83EFAA",
                },
                // Form field input group button action hover
                formFieldInputGroupButtonActionHover: {
                  backgroundColor: "rgba(131, 239, 170, 0.1)",
                  color: "#83EFAA",
                },
                // Form field input group button action focus
                formFieldInputGroupButtonActionFocus: {
                  backgroundColor: "rgba(131, 239, 170, 0.1)",
                  color: "#83EFAA",
                },
                // Form field input group button action active
                formFieldInputGroupButtonActionActive: {
                  backgroundColor: "rgba(131, 239, 170, 0.2)",
                  color: "#83EFAA",
                },
                // Form field input group button action disabled
                formFieldInputGroupButtonActionDisabled: {
                  backgroundColor: "transparent",
                  color: "#6b7280",
                },
                // Form field input group button action loading
                formFieldInputGroupButtonActionLoading: {
                  backgroundColor: "transparent",
                  color: "#6b7280",
                },
                // Form field input group button action error
                formFieldInputGroupButtonActionError: {
                  backgroundColor: "transparent",
                  color: "#ef4444",
                },
                // Form field input group button action success
                formFieldInputGroupButtonActionSuccess: {
                  backgroundColor: "transparent",
                  color: "#83EFAA",
                },
                // Form field input group button action warning
                formFieldInputGroupButtonActionWarning: {
                  backgroundColor: "transparent",
                  color: "#f59e0b",
                },
                // Form field input group button action info
                formFieldInputGroupButtonActionInfo: {
                  backgroundColor: "transparent",
                  color: "#6b7280",
                },
                // Form field input group button action hint
                formFieldInputGroupButtonActionHint: {
                  backgroundColor: "transparent",
                  color: "#9ca3af",
                },
                // Form field input group button action action
                formFieldInputGroupButtonActionAction: {
                  backgroundColor: "transparent",
                  color: "#83EFAA",
                },
              },
            }}
          />
        </div>

        {/* Sign In Link */}
        <div className="text-center">
          <p className="text-sm text-gray-300">
            Already have an account?{" "}
            <Link
              to="/auth/signin"
              className="font-semibold transition-colors duration-200"
              style={{ color: "#83EFAA" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "#83EFAA";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "#83EFAA";
              }}
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
