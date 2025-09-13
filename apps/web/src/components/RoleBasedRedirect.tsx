import { useAuth as useClerkAuth, useUser } from "@clerk/clerk-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export function RoleBasedRedirect() {
  const { user, loading } = useAuth();
  const { user: clerkUser, isLoaded: clerkLoaded } = useUser();
  const { isSignedIn } = useClerkAuth();
  const [debugInfo, setDebugInfo] = useState<string[]>([]);

  console.log("RoleBasedRedirect - user:", user, "loading:", loading);
  console.log(
    "RoleBasedRedirect - clerkUser:",
    clerkUser,
    "clerkLoaded:",
    clerkLoaded,
    "isSignedIn:",
    isSignedIn
  );

  const navigate = useNavigate();

  useEffect(() => {
    const debug = [
      `Auth loading: ${loading}`,
      `Clerk loaded: ${clerkLoaded}`,
      `Clerk signed in: ${isSignedIn}`,
      `Auth user: ${user ? "exists" : "null"}`,
      `Clerk user: ${clerkUser ? "exists" : "null"}`,
      `Current path: ${window.location.pathname}`,
      `User agent: ${navigator.userAgent.includes('Mobile') ? 'Mobile' : 'Desktop'}`,
    ];
    setDebugInfo(debug);
    console.log("RoleBasedRedirect Debug Info:", debug);

    // Wait for both Clerk and Auth context to be loaded
    if (!loading && !clerkLoaded) {
      console.log("Waiting for Clerk to load...");
      return;
    }

    if (!loading && clerkLoaded && !isSignedIn) {
      console.log("User not signed in, redirecting to home");
      navigate("/", { replace: true });
      return;
    }

    if (!loading && clerkLoaded && isSignedIn && user) {
      const role = user.clerkRole;
      console.log("RoleBasedRedirect - determined role for navigation:", role);
      console.log("Redirecting user with role:", role);

      // Check if user has completed onboarding
      const onboardingCompleted = localStorage.getItem("onboarding_completed");
      
      // For new users, allow them to access their dashboard immediately
      // Onboarding can be completed later from within the dashboard
      if (!onboardingCompleted) {
        console.log("New user - allowing direct access to dashboard, onboarding can be completed later");
        // Don't redirect to onboarding, let them access their dashboard
      }

      // Check if user is already on the correct page to prevent infinite loops
      const currentPath = window.location.pathname;
      console.log("🔍 Current path:", currentPath, "User role:", role);
      
      // Navigate based on user role, but only if not already on the correct page
      switch (role) {
        case "startup_unverified":
        case "startup_verified":
          // Project users go to their startup dashboard by default
          // But allow them to access community dashboard if they navigate there directly
          if (currentPath.startsWith("/community")) {
            console.log("🚀 Startup user accessing community dashboard - allowing access");
            // Don't redirect, let them access the community dashboard
            return;
          }
          if (!currentPath.startsWith("/startup")) {
            console.log("🚀 Redirecting startup user to /startup");
            navigate("/startup", { replace: true });
          }
          break;
        case "admin":
          if (!currentPath.startsWith("/admin")) {
            console.log("🚀 Redirecting admin user to /admin");
            navigate("/admin", { replace: true });
          }
          break;
        case "community":
          if (!currentPath.startsWith("/community")) {
            console.log("🚀 Redirecting community user to /community");
            navigate("/community", { replace: true });
          }
          break;
        default:
          console.warn("Unknown user role, redirecting to home:", role);
          if (currentPath !== "/") {
            navigate("/", { replace: true });
          }
          break;
      }
    } else if (!loading && clerkLoaded && isSignedIn && !user) {
      console.log(
        "Clerk user exists but Auth user is null - this might be a sync issue"
      );
      // Give it a bit more time for the auth context to sync
      setTimeout(() => {
        if (!user) {
          console.log("Still no auth user after timeout, redirecting to home");
          navigate("/", { replace: true });
        }
      }, 2000);
    }
  }, [user, loading, clerkUser, clerkLoaded, isSignedIn, navigate]);

  // Show loading while determining where to redirect
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="text-center max-w-md">
        <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-white mb-2">Welcome!</h2>
        <p className="text-gray-300 mb-4">Taking you to your dashboard...</p>

        {/* Debug information */}
        {debugInfo.length > 0 && (
          <div className="mt-6 p-4 bg-gray-800 border border-gray-700 rounded-lg text-left">
            <h3 className="text-sm font-medium text-gray-300 mb-2">
              Debug Info:
            </h3>
            <ul className="text-xs text-gray-400 space-y-1">
              {debugInfo.map((info, index) => (
                <li key={index}>{info}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}