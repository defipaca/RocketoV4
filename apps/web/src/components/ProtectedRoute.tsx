import { useAuth as useClerkAuth, useUser } from "@clerk/clerk-react";
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  roles?: string[];
}

export function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { isLoaded, isSignedIn } = useClerkAuth();
  const { user: clerkUser } = useUser();
  const { user: authUser } = useAuth();

  // Show loading while Clerk is initializing
  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // Redirect to sign in if not authenticated
  if (!isSignedIn || !clerkUser) {
    return <Navigate to="/auth/signin" replace />;
  }

  // Wait for auth context to sync - this is where our role information is stored
  if (!authUser) {
    console.log("Waiting for auth context to sync...");
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const userClerkRole = authUser.clerkRole;
  console.log("🔧 ProtectedRoute - User clerk role determined:", userClerkRole);
  console.log("🔧 ProtectedRoute - Required roles:", roles);
  console.log("🔧 ProtectedRoute - Auth user:", { id: authUser.id, role: authUser.role, clerkRole: authUser.clerkRole });
  console.log("🔧 ProtectedRoute - Current path:", window.location.pathname);

  // Check if user has required role
  if (roles && roles.length > 0) {
    let hasAccess = false;

    for (const requiredRole of roles) {
      if (
        requiredRole === "startup_unverified" ||
        requiredRole === "startup_verified"
      ) {
        // Allow access if user has the specific startup role
        if (userClerkRole === requiredRole) {
          hasAccess = true;
          break;
        }
      } else if (requiredRole === userClerkRole) {
        hasAccess = true;
        break;
      }
    }

    if (!hasAccess) {
      console.log(
        "🔧 ProtectedRoute - User does not have required role. User role:",
        userClerkRole,
        "Required roles:",
        roles
      );
      // Redirect based on user's actual role
      switch (userClerkRole) {
        case "startup_unverified":
        case "startup_verified":
          console.log("🔧 ProtectedRoute - Redirecting startup user to /startup");
          return <Navigate to="/startup" replace />;
        case "admin":
          console.log("🔧 ProtectedRoute - Redirecting admin user to /admin");
          return <Navigate to="/admin" replace />;
        case "community":
          console.log("🔧 ProtectedRoute - Redirecting community user to /community");
          return <Navigate to="/community" replace />;
        default:
          console.log("🔧 ProtectedRoute - Redirecting unknown role to /");
          return <Navigate to="/" replace />;
      }
    } else {
      console.log("🔧 ProtectedRoute - User has access, rendering children");
    }
  }

  return <>{children}</>;
}
