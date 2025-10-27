/** @format */

import { SignIn, useAuth as useClerkAuth } from "@clerk/clerk-react";
import { AlertCircle, Building, Rocket, User } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function SignInPage() {
  const [selectedRole, setSelectedRole] = useState<
    "community" | "startup_unverified"
  >("community");
  const [showAlreadySignedInAlert, setShowAlreadySignedInAlert] =
    useState(false);

  const { user } = useAuth();
  const { isSignedIn } = useClerkAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Get redirect URL from query params
  const redirectUrl = searchParams.get("redirect");
  const roleParam = searchParams.get("role");

  useEffect(() => {
    if (isSignedIn && user) {
      setShowAlreadySignedInAlert(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      const finalRedirectPath = redirectUrl || "/app-dashboard";
      setTimeout(() => {
        navigate(finalRedirectPath);
      }, 3000);
    }
  }, [isSignedIn, user, navigate, redirectUrl]);

  // Store the selected role in localStorage so it can be used during auth sync
  const handleRoleChange = (role: "community" | "startup_unverified") => {
    setSelectedRole(role);
    localStorage.setItem("selectedRole", role);
  };

  // Set initial role in localStorage when component mounts
  React.useEffect(() => {
    if (roleParam === "startup_unverified") {
      setSelectedRole("startup_unverified");
    }
    localStorage.setItem("selectedRole", selectedRole);
  }, [roleParam]);

  return (
    <div
      className="relative flex items-center justify-center min-h-screen px-4 py-12 overflow-hidden sm:px-6 lg:px-8"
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

      {/* Already Signed In Alert */}
      {showAlreadySignedInAlert && (
        <div className="fixed z-50 max-w-md top-4 right-4 animate-slide-in">
          <div
            className="p-4 border shadow-lg rounded-xl backdrop-blur-sm"
            style={{
              backgroundColor: "rgba(217, 119, 6, 0.15)",
              borderColor: "rgba(251, 191, 36, 0.5)",
              boxShadow: "0 0 20px rgba(251, 191, 36, 0.3)",
            }}
          >
            <div className="flex items-center gap-3">
              <AlertCircle
                className="flex-shrink-0 w-5 h-5"
                style={{ color: "#fbbf24" }}
              />
              <div>
                <h4 className="font-semibold" style={{ color: "#fef3c7" }}>
                  Already Signed In!
                </h4>
                <p className="mt-1 text-sm" style={{ color: "#fde68a" }}>
                  You're already signed in. Redirecting you to your dashboard...
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10 w-full max-w-md space-y-8">
        {/* Logo and Header */}
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 mb-8 text-2xl font-bold text-white transition-transform duration-200 hover:scale-105"
          >
            <div
              className="p-2 rounded-xl"
              style={{
                background: "linear-gradient(135deg, #3b82f6, #10b981)",
                boxShadow: "0 0 20px rgba(59, 130, 246, 0.4)",
              }}
            >
              <Rocket className="w-6 h-6 text-black" />
            </div>
            <span className="text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
              Rocketo
            </span>
          </Link>

          <h1 className="mb-3 text-4xl font-bold text-white">Welcome Back</h1>
          <p className="text-lg leading-relaxed text-gray-300">
            Sign in to continue your journey
          </p>
        </div>

        {/* Main Card */}
        <div
          className="p-8 border shadow-2xl rounded-2xl backdrop-blur-sm"
            style={{
              backgroundColor: "rgba(17, 24, 39, 0.8)",
              borderColor: "rgba(59, 130, 246, 0.2)",
              boxShadow:
                "0 8px 32px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(59, 130, 246, 0.1)",
            }}
        >
          {/* Role Selection */}
          <div className="mb-6 space-y-3">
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
                      ? "rgba(59, 130, 246, 0.15)"
                      : "rgba(30, 30, 30, 0.5)",
                  borderColor:
                    selectedRole === "community"
                      ? "#3b82f6"
                      : "rgba(60, 60, 60, 0.5)",
                  boxShadow:
                    selectedRole === "community"
                      ? "0 0 20px rgba(59, 130, 246, 0.3)"
                      : "none",
                }}
              >
                <User
                  className="w-6 h-6 mx-auto mb-2"
                  style={{
                    color: selectedRole === "community" ? "#83EFAA" : "#9ca3af",
                  }}
                />
                <div
                  className="text-sm font-semibold"
                  style={{
                    color: selectedRole === "community" ? "#83EFAA" : "#e5e7eb",
                  }}
                >
                  Community Member
                </div>
                <div className="mt-1 text-xs text-gray-400">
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
                  className="w-6 h-6 mx-auto mb-2"
                  style={{
                    color:
                      selectedRole === "startup_unverified"
                        ? "#83EFAA"
                        : "#9ca3af",
                  }}
                />
                <div
                  className="text-sm font-semibold"
                  style={{
                    color:
                      selectedRole === "startup_unverified"
                        ? "#83EFAA"
                        : "#e5e7eb",
                  }}
                >
                  Startup
                </div>
                <div className="mt-1 text-xs text-gray-400">
                  Launch growth campaigns
                </div>
              </button>
            </div>
          </div>

          {/* Clerk Sign In Component */}
          <SignIn
            routing="path"
            path="/auth/signin"
            fallbackRedirectUrl={redirectUrl || "/app-dashboard"}
            signUpUrl="/auth/signup"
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
              },
            }}
          />
        </div>

        {/* Sign Up Link */}
        <div className="text-center">
          <p className="text-sm text-gray-300">
            Don't have an account?{" "}
            <Link
              to="/auth/signup"
              className="font-semibold transition-colors duration-200"
              style={{ color: "#83EFAA" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "#83EFAA";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "#83EFAA";
              }}
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
