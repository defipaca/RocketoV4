import { useClerk, useAuth as useClerkAuth, useUser } from "@clerk/clerk-react";
import type { Role } from "@rocketo/domain";
import React, { createContext, useContext, useEffect, useState } from "react";

// Extended user interface that includes both database role and Clerk role
interface AuthUser {
  id: string;
  email: string;
  role: Role; // Database role (community, startup, admin)
  clerkRole: string; // Clerk role (community, startup_unverified, startup_verified, admin)
  createdAt: Date;
}

interface Session {
  user: AuthUser;
  accessToken: string;
}

interface AuthContextType {
  user: AuthUser | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    role: "community" | "startup_unverified"
  ) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user: clerkUser, isLoaded } = useUser();
  const { isSignedIn } = useClerkAuth();
  const clerk = useClerk();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Map Clerk roles to database roles (Role type includes all Clerk roles)
  function mapClerkRoleToDbRole(clerkRole: string): Role {
    switch (clerkRole) {
      case "startup_unverified":
        return "startup_unverified";
      case "startup_verified":
        return "startup_verified";
      case "admin":
        return "admin";
      case "community":
      default:
        return "community";
    }
  }

  useEffect(() => {
    async function syncUserWithSupabase() {
      console.log(
        "AuthContext: Starting sync - isSignedIn:",
        isSignedIn,
        "clerkUser:",
        !!clerkUser
      );

      if (isSignedIn && clerkUser) {
        try {
          console.log("AuthContext: Creating user from Clerk data...");

          const storedRole = localStorage.getItem("selectedRole");
          const clerkRole =
            (clerkUser.publicMetadata?.role as string) ||
            storedRole ||
            "community";
          console.log("Clerk user public metadata:", clerkUser.publicMetadata);
          console.log(
            "Clerk user public metadata role:",
            clerkUser.publicMetadata?.role
          );
          console.log("Stored role from localStorage:", storedRole);
          console.log("Final role used:", clerkRole);

          // Clear the stored role after using it
          if (storedRole) {
            localStorage.removeItem("selectedRole");
          }

          const dbRole = mapClerkRoleToDbRole(clerkRole);

          const mappedUser: AuthUser = {
            id: clerkUser.id,
            email: clerkUser.primaryEmailAddress?.emailAddress || "",
            role: dbRole,
            clerkRole: clerkRole,
            createdAt: new Date(clerkUser.createdAt || Date.now()),
          };

          const mappedSession: Session = {
            user: mappedUser,
            accessToken: "", // No Supabase token for now
          };
          console.log("Mapped AuthUser object:", mappedUser);
          setUser(mappedUser);
          setSession(mappedSession);
        } catch (error) {
          console.error("Failed to sync user with Supabase:", error);

          // Fallback: Create user object from Clerk data even if Supabase sync fails
          console.log("AuthContext: Creating fallback user from Clerk data...");
          const storedRole = localStorage.getItem("selectedRole");
          const clerkRole =
            (clerkUser.publicMetadata?.role as string) ||
            storedRole ||
            "community";

          console.log("AuthContext: Fallback role:", clerkRole);

          // Clear the stored role after using it
          if (storedRole) {
            localStorage.removeItem("selectedRole");
          }

          const dbRole = mapClerkRoleToDbRole(clerkRole);

          const fallbackUser: AuthUser = {
            id: clerkUser.id,
            email: clerkUser.primaryEmailAddress?.emailAddress || "",
            role: dbRole,
            clerkRole: clerkRole,
            createdAt: new Date(clerkUser.createdAt || Date.now()),
          };

          const fallbackSession: Session = {
            user: fallbackUser,
            accessToken: "", // No Supabase token available
          };

          console.log("AuthContext: Fallback user created:", fallbackUser);
          setUser(fallbackUser);
          setSession(fallbackSession);
        }
      } else {
        setUser(null);
        setSession(null);
      }
      setLoading(false);
    }

    if (isLoaded) {
      syncUserWithSupabase();
    }
  }, [isLoaded, isSignedIn, clerkUser]);

  const signIn = async (email: string, password: string) => {
    try {
      await clerk.client.signIn.create({
        identifier: email,
        password,
      });

      // The useEffect will handle updating the user state
    } catch (error: any) {
      throw new Error(error.errors?.[0]?.message || "Sign in failed");
    }
  };

  const signUp = async (
    email: string,
    password: string,
    _role: "community" | "startup_unverified"
  ) => {
    try {
      const signUpAttempt = await clerk.client.signUp.create({
        emailAddress: email,
        password,
      });

      // Complete the sign up process
      if (signUpAttempt.status === "complete") {
        // User is signed up and signed in
        const session = signUpAttempt.createdSessionId;
        await clerk.setActive({ session });
      } else if (signUpAttempt.status === "missing_requirements") {
        // Handle email verification if required
        throw new Error("Email verification required");
      }

      // The useEffect will handle updating the user state
    } catch (error: any) {
      throw new Error(error.errors?.[0]?.message || "Sign up failed");
    }
  };

  const signOut = async () => {
    await clerk.signOut();
    setUser(null);
    setSession(null);
  };

  const value = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// Dummy AuthProvider for when Clerk is not configured
export function DummyAuthProvider({ children }: { children: React.ReactNode }) {
  const value = {
    user: null,
    session: null,
    loading: false,
    signIn: async () => {
      throw new Error("Authentication not configured");
    },
    signUp: async () => {
      throw new Error("Authentication not configured");
    },
    signOut: async () => {
      throw new Error("Authentication not configured");
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
