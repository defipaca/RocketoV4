import { SignIn, useAuth as useClerkAuth } from "@clerk/clerk-react";
import { Building, Rocket, User, AlertCircle } from "lucide-react";
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function SignInPage() {
  const [selectedRole, setSelectedRole] = useState<
    "community" | "startup_unverified"
  >("community");
  const [showAlreadySignedInAlert, setShowAlreadySignedInAlert] = useState(false);
  
  const { user } = useAuth();
  const { isSignedIn } = useClerkAuth();
  const navigate = useNavigate();

  // Check if user is already signed in and redirect them
  useEffect(() => {
    if (isSignedIn && user) {
      setShowAlreadySignedInAlert(true);
      // Redirect after showing alert
      setTimeout(() => {
        navigate("/app-dashboard");
      }, 3000);
    }
  }, [isSignedIn, user, navigate]);

  // Store the selected role in localStorage so it can be used during auth sync
  const handleRoleChange = (role: "community" | "startup_unverified") => {
    setSelectedRole(role);
    localStorage.setItem("selectedRole", role);
    console.log("SignInPage: Role changed to:", role, "stored in localStorage");
  };

  // Set initial role in localStorage when component mounts
  React.useEffect(() => {
    localStorage.setItem("selectedRole", selectedRole);
    console.log("SignInPage: Initial role set to:", selectedRole);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Pre-production Account Notice */}
      <div className="fixed top-4 left-4 right-4 z-50 max-w-4xl mx-auto">
        <div className="bg-blue-900/90 border border-blue-700 rounded-lg p-4 shadow-lg backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-blue-400 flex-shrink-0" />
            <div>
              <h4 className="text-blue-200 font-medium">Pre-production Account?</h4>
              <p className="text-blue-300 text-sm mt-1">
                If you created an account during pre-production testing, you'll need to create a new account for production. 
                If you already have a production account, you'll be automatically signed in and redirected to your dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Already Signed In Alert */}
      {showAlreadySignedInAlert && (
        <div className="fixed top-4 right-4 z-50 max-w-md">
          <div className="bg-amber-900/90 border border-amber-700 rounded-lg p-4 shadow-lg backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-400 flex-shrink-0" />
              <div>
                <h4 className="text-amber-200 font-medium">Already Signed In!</h4>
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
          <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
          <p className="text-gray-300">Sign in to your account to continue</p>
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
                <User className="h-6 w-6 mx-auto mb-2" />
                <div className="font-medium">Community Member</div>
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
                <Building className="h-6 w-6 mx-auto mb-2" />
                <div className="font-medium">Startup</div>
                <div className="text-sm text-gray-400">
                  Launch growth campaigns
                </div>
              </button>
            </div>
          </div>

          <SignIn
            routing="path"
            path="/auth/signin"
            fallbackRedirectUrl="/community"
            signUpUrl="/auth/signup"
            appearance={{
              elements: {
                formButtonPrimary:
                  "bg-blue-600 hover:bg-blue-700 text-sm normal-case",
                card: "shadow-none",
                headerTitle: "hidden",
                headerSubtitle: "hidden",
              },
            }}
          />
        </div>

        <div className="text-center">
          <p className="text-sm text-gray-300">
            Don't have an account?{" "}
            <Link
              to="/auth/signup"
              className="text-blue-400 hover:text-blue-300 font-medium"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}