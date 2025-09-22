import { useAuth as useClerkAuth, useUser } from "@clerk/clerk-react";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { emailService, userEmailSyncService } from "@rocketo/services";
import { features } from "@rocketo/config";
import { profilesService, metricsService, referralsService } from "@rocketo/data";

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
  updateUserRole: (newRole: string) => void;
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

  // Function to update user role
  const updateUserRole = (newRole: string) => {
    if (user) {
      // Auto-verification: Convert startup_unverified to startup_verified if enabled
      let finalRole = newRole;
      if (newRole === "startup_unverified" && features.autoVerifyStartups) {
        finalRole = "startup_verified";
        console.log("🔍 Auto-verification enabled: Converting startup_unverified to startup_verified");
      }
      
      const updatedUser: User = {
        ...user,
        clerkRole: finalRole,
        role: finalRole,
      };
      setUser(updatedUser);
      localStorage.setItem("selectedRole", finalRole);
      console.log("🔄 Updated user role to:", finalRole);
    }
  };

  // Listen for localStorage changes (role switching)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "selectedRole" && e.newValue && user) {
        console.log("🔄 Role changed in localStorage:", e.newValue);
        // Apply auto-verification before updating role
        let roleToSet = e.newValue;
        if (e.newValue === "startup_unverified" && features.autoVerifyStartups) {
          roleToSet = "startup_verified";
          console.log("🔍 Auto-verification enabled in localStorage change: Converting startup_unverified to startup_verified");
        }
        updateUserRole(roleToSet);
      }
    };

    // Also listen for custom events (for same-tab role switching)
    const handleRoleChange = (e: CustomEvent) => {
      if (e.detail?.newRole && user) {
        console.log("🔄 Role changed via custom event:", e.detail.newRole);
        // Apply auto-verification before updating role
        let roleToSet = e.detail.newRole;
        if (e.detail.newRole === "startup_unverified" && features.autoVerifyStartups) {
          roleToSet = "startup_verified";
          console.log("🔍 Auto-verification enabled in custom event: Converting startup_unverified to startup_verified");
        }
        updateUserRole(roleToSet);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('roleChanged', handleRoleChange as EventListener);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('roleChanged', handleRoleChange as EventListener);
    };
  }, [user]);

  useEffect(() => {
    if (isLoaded) {
      const isMobile = navigator.userAgent.includes('Mobile');
      console.log("🔍 AuthContext - Mobile:", isMobile, "isLoaded:", isLoaded, "isSignedIn:", isSignedIn, "clerkUser:", !!clerkUser);
      console.log("🔍 Clerk debug - isLoaded:", isLoaded, "isSignedIn:", isSignedIn, "clerkUser:", clerkUser);
      console.log("🔍 Current URL:", window.location.href);
      console.log("🔍 Clerk publishable key:", (import.meta as any).env?.VITE_CLERK_PUBLISHABLE_KEY?.substring(0, 20) + "...");
      console.log("🔍 URL search params:", window.location.search);
      console.log("🔍 Clerk user details:", clerkUser ? {
        id: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress,
        emailAddresses: clerkUser.emailAddresses?.map(e => e.emailAddress)
      } : "No clerk user");
      
      if (isSignedIn && clerkUser) {
        // Get role from localStorage or default to community
        let selectedRole = localStorage.getItem("selectedRole") || "community";
        
        // Auto-verification: Clear old startup_unverified role from localStorage if enabled
        if (selectedRole === "startup_unverified" && features.autoVerifyStartups) {
          console.log("🔍 Auto-verification enabled: Clearing old startup_unverified role from localStorage");
          localStorage.removeItem("selectedRole");
          selectedRole = "startup_verified";
        }
        
        // For beta: Auto-assign admin role to first user or specific email
        const userEmail = clerkUser.primaryEmailAddress?.emailAddress?.toLowerCase();
        console.log("🔍 Checking admin access for email:", userEmail);
        console.log("🔍 Clerk user object:", clerkUser);
        console.log("🔍 All email addresses:", clerkUser.emailAddresses?.map(e => e.emailAddress));
        
        const isAdmin = userEmail === "admin@rocketo.com" || 
                       userEmail === "rocketoco@gmail.com" || // Your admin email
                       userEmail === "rocketogrowth@gmail.com" || // Growth admin email
                       userEmail?.includes("rocketoco") || // Any email with "rocketoco"
                       clerkUser.id === "user_2abc123" || // Replace with your admin user ID
                       userEmail?.includes("admin") || // Any email with "admin"
                       selectedRole === "admin";
        
        console.log("🔍 Is admin:", isAdmin);
        console.log("🔍 Selected role from localStorage:", selectedRole);
        
        // Manual admin override for testing (check URL parameter)
        const urlParams = new URLSearchParams(window.location.search);
        const forceAdmin = urlParams.get('admin') === 'true';
        
        // For beta: Auto-verify all startup roles
        let finalRole = (isAdmin || forceAdmin) ? "admin" : selectedRole;
        
        // Beta auto-verification: Convert startup_unverified to startup_verified
        if (finalRole === "startup_unverified") {
          finalRole = "startup_verified";
          console.log("🔍 Beta auto-verification: Converting startup_unverified to startup_verified");
        }
        
        console.log("🔍 Force admin from URL:", forceAdmin);
        console.log("🔍 Final role assigned:", finalRole);
        
        const authUser: User = {
          id: clerkUser.id,
          email: clerkUser.primaryEmailAddress?.emailAddress || "",
          clerkRole: finalRole,
          role: finalRole,
        };
        // On mobile, add a small delay to ensure proper state sync
        if (isMobile) {
          console.log("🔍 Mobile detected - adding delay for auth state sync");
          setTimeout(() => {
            setUser(authUser);
            localStorage.setItem("selectedRole", finalRole);
          }, 500);
        } else {
          setUser(authUser);
          localStorage.setItem("selectedRole", finalRole);
        }
        
        // Log user authentication for debugging
        console.log("🔐 User authenticated:", {
          id: authUser.id,
          email: authUser.email,
          role: authUser.clerkRole,
          isAdmin
        });

        // Create user profile in database if it doesn't exist
        const createUserProfile = async () => {
          try {
            console.log("📝 Checking if user profile exists in database...");
            
            // First check if profile already exists
            const existingProfile = await profilesService.getUserProfile(authUser.id);
            
            if (existingProfile) {
              console.log("✅ User profile already exists, updating role if needed");
              // Update role if it changed
              if (existingProfile.role !== finalRole) {
                await profilesService.updateUserProfile(authUser.id, { role: finalRole as any });
                console.log("✅ User profile role updated");
              }
              
              // Sync email if it's missing or different
              if (!existingProfile.email || existingProfile.email !== authUser.email) {
                console.log("📧 Syncing user email to database...");
                await userEmailSyncService.syncCurrentUserEmail(
                  authUser.id, 
                  authUser.email, 
                  clerkUser.fullName || undefined
                );
                console.log("✅ User email synced");
              }
            } else {
              console.log("📝 Creating new user profile in database...");
              await profilesService.createUserProfile({
                userId: authUser.id,
                role: finalRole as any,
                email: authUser.email,
                username: authUser.email.split('@')[0]
              });
              console.log("✅ User profile created in database");
              
              // Process referral if user came through referral link
              try {
                const urlParams = new URLSearchParams(window.location.search);
                const referralCode = urlParams.get('ref');
                if (referralCode) {
                  console.log("🔗 Processing referral signup with code:", referralCode);
                  await referralsService.processReferralSignup(authUser.id, referralCode);
                  console.log("✅ Referral processed successfully");
                  
                  // Remove referral code from URL to clean up
                  urlParams.delete('ref');
                  const newUrl = window.location.pathname + (urlParams.toString() ? '?' + urlParams.toString() : '');
                  window.history.replaceState({}, '', newUrl);
                }
              } catch (referralError) {
                console.warn("⚠️ Failed to process referral:", referralError);
                // Don't fail user creation if referral processing fails
              }
              
              // Force refresh site stats cache after creating new user profile
              try {
                console.log("🔄 Refreshing site stats cache after new user creation...");
                await metricsService.rebuildSiteStatsCache();
                console.log("✅ Site stats cache refreshed");
              } catch (cacheError) {
                console.warn("⚠️ Failed to refresh site stats cache:", cacheError);
              }
            }
          } catch (error) {
            console.error("❌ Failed to create/update user profile:", error);
            // Don't throw error - let user continue even if profile creation fails
          }
        };

        // Create user profile in database
        createUserProfile();

        // Send welcome email for new users
        const isNewUser = !localStorage.getItem(`user_${authUser.id}_welcome_sent`);
        if (isNewUser && authUser.email) {
          emailService.sendWelcomeEmail({
            recipient: { email: authUser.email, name: authUser.email.split('@')[0] },
            userRole: authUser.clerkRole as any,
            firstName: authUser.email.split('@')[0]
          }).then(() => {
            localStorage.setItem(`user_${authUser.id}_welcome_sent`, 'true');
            console.log('📧 Welcome email sent to:', authUser.email);
          }).catch((error) => {
            console.error('Failed to send welcome email:', error);
          });
        }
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
    updateUserRole,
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
    updateUserRole: () => {},
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}