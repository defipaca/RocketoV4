import { SignUp } from "@clerk/clerk-react";
import { Building, Rocket, User } from "lucide-react";
import React, { useState } from "react";
import { Link } from "react-router-dom";

export function SignUpPage() {
  const [selectedRole, setSelectedRole] = useState<
    "community" | "startup_unverified"
  >("community");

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
                <User className="h-6 w-6 mx-auto mb-2" />
                <div className="font-medium">Community Member</div>
                <div className="text-sm text-gray-400">
                  Complete missions & earn rewards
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
            afterSignUpUrl="/app-dashboard"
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
