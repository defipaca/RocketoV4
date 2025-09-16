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

  // Check if user is already signed up and redirect them
  useEffect(() => {
    console.log(
      "🔍 SignUpPage - isSignedIn:",
      isSignedIn,
      "user:",
      user,
      "redirectUrl:",
      redirectUrl
    );
    if (isSignedIn && user) {
      console.log("🔍 User already signed up, redirecting based on role");
      setShowAlreadySignedUpAlert(true);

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
    console.log("SignUpPage: Role changed to:", role, "stored in localStorage");
  };

  // Set initial role in localStorage when component mounts
  React.useEffect(() => {
    localStorage.setItem("selectedRole", selectedRole);
    console.log("SignUpPage: Initial role set to:", selectedRole);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Already Signed Up Alert */}
      {showAlreadySignedUpAlert && (
        <div className="fixed top-4 right-4 z-50 max-w-md">
          <div className="bg-amber-900/90 border border-amber-700 rounded-lg p-4 shadow-lg backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-400 flex-shrink-0" />
              <div>
                <h4 className="text-amber-200 font-medium">
                  Already Signed Up!
                </h4>
                <p className="text-amber-300 text-sm mt-1">
                  You're already signed in. Redirecting you to your dashboard...
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 font-bold text-2xl text-white mb-8"
          >
            <Rocket className="h-8 w-8 text-blue-600" />
            Rocketo
          </Link>
          <h2 className="text-3xl font-bold text-white mb-2">
            Join the Community
          </h2>
          <p className="text-gray-300">
            Choose your path and start your journey
          </p>
        </div>

        <div className="bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-700">
          {/* Role Selection */}
          <div className="space-y-3 mb-6">
            <label className="block text-sm font-medium text-gray-300">
              I am a:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleRoleChange("community")}
                className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                  selectedRole === "community"
                    ? "border-emerald-500 bg-emerald-900/30 text-emerald-300"
                    : "border-gray-600 hover:border-gray-500 bg-gray-700/50"
                }`}
              >
                <User
                  className={`h-6 w-6 mx-auto mb-2 ${
                    selectedRole === "community"
                      ? "text-emerald-300"
                      : "text-white"
                  }`}
                />
                <div
                  className={`font-medium ${
                    selectedRole === "community"
                      ? "text-emerald-300"
                      : "text-white"
                  }`}
                >
                  Community Member
                </div>
                <div className="text-sm text-gray-400">
                  Complete quests & earn rewards
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleRoleChange("startup_unverified")}
                className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                  selectedRole === "startup_unverified"
                    ? "border-blue-500 bg-blue-900/30 text-blue-300"
                    : "border-gray-600 hover:border-gray-500 bg-gray-700/50"
                }`}
              >
                <Building
                  className={`h-6 w-6 mx-auto mb-2 ${
                    selectedRole === "startup_unverified"
                      ? "text-blue-300"
                      : "text-white"
                  }`}
                />
                <div
                  className={`font-medium ${
                    selectedRole === "startup_unverified"
                      ? "text-blue-300"
                      : "text-white"
                  }`}
                >
                  Startup
                </div>
                <div className="text-sm text-gray-400">
                  Launch growth campaigns
                </div>
              </button>
            </div>
          </div>

          <SignUp
            routing="path"
            path="/auth/signup"
            appearance={{
              elements: {
                formButtonPrimary:
                  "bg-blue-600 hover:bg-blue-700 text-sm normal-case",
                card: "shadow-none",
                headerTitle: "hidden",
                headerSubtitle: "hidden",
              },
            }}
            fallbackRedirectUrl={redirectUrl || "/app-dashboard"}
            signInUrl="/app-dashboard"
          />
        </div>

        <div className="text-center">
          <p className="text-sm text-gray-300">
            Already have an account?{" "}
            <Link
              to="/auth/signin"
              className="text-blue-400 hover:text-blue-300 font-medium"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
