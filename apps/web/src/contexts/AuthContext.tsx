import { useAuth as useClerkAuth, useUser } from "@clerk/clerk-react";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";

interface User {
  id: string;
  email: string;
  clerkRole: string;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { isLoaded, isSignedIn, signOut: clerkSignOut } = useClerkAuth();
  const { user: clerkUser } = useUser();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoaded) {
      if (isSignedIn && clerkUser) {
        // Get role from localStorage or default to community
        const selectedRole = localStorage.getItem("selectedRole") || "community";
        
        // For beta: Auto-assign admin role to first user or specific email
        const isAdmin = clerkUser.primaryEmailAddress?.emailAddress === "admin@rocketo.com" || 
                       clerkUser.primaryEmailAddress?.emailAddress === "rocketoco@gmail.com" || // Your admin email
                       clerkUser.id === "user_2abc123" || // Replace with your admin user ID
                       clerkUser.primaryEmailAddress?.emailAddress?.includes("admin") || // Any email with "admin"
                       selectedRole === "admin";
        
        const finalRole = isAdmin ? "admin" : selectedRole;
        
        const authUser: User = {
          id: clerkUser.id,
          email: clerkUser.primaryEmailAddress?.emailAddress || "",
          clerkRole: finalRole,
          role: finalRole,
        };
        setUser(authUser);
        
        // Store the final role back to localStorage
        localStorage.setItem("selectedRole", finalRole);
        
        // Log user authentication for debugging
        console.log("🔐 User authenticated:", {
          id: authUser.id,
          email: authUser.email,
          role: authUser.clerkRole,
          isAdmin
        });
      } else {
        setUser(null);
        console.log("🔐 User not authenticated");
      }
      setLoading(false);
    }
  }, [isLoaded, isSignedIn, clerkUser]);

  const handleSignOut = async () => {
    await clerkSignOut();
    setUser(null);
    localStorage.removeItem("selectedRole");
  };

  const value: AuthContextType = {
    user,
    loading,
    signOut: handleSignOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Dummy provider for when Clerk is not configured (Beta mode)
export function DummyAuthProvider({ children }: AuthProviderProps) {
  // Beta mode: Provide a default user for testing
  const defaultUser: User = {
    id: "beta-user",
    email: "beta@rocketo.com",
    clerkRole: "community",
    role: "community",
  };

  const value: AuthContextType = {
    user: defaultUser,
    loading: false,
    signOut: async () => {},
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}