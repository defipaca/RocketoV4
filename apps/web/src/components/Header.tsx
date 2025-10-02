import { useAuth as useClerkAuth } from "@clerk/clerk-react";
import { Button, WalletBadge } from "@rocketo/ui";
import {
  Bell,
  Building,
  Home,
  LogOut,
  Menu,
  Search,
  Settings,
  Sparkles,
  Star,
  Trophy,
  User,
  X,
  Zap,
} from "lucide-react";
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

interface HeaderProps {
  isClerkConfigured: boolean;
}

export function Header({ isClerkConfigured }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [wallet] = useState<any>(null);

  const { user: authUser, signOut, loading, updateUserRole } = useAuth();

  // Add role switching functionality
const [currentViewRole, setCurrentViewRole] = useState<string>("");

React.useEffect(() => {
  if (authUser?.clerkRole) {
    setCurrentViewRole(authUser.clerkRole);
  }
}, [authUser?.clerkRole]);

// Update currentViewRole when route changes
React.useEffect(() => {
  const currentPath = location.pathname;
  if (currentPath.startsWith("/community")) {
    setCurrentViewRole("community");
  } else if (currentPath.startsWith("/startup")) {
    setCurrentViewRole("startup_unverified");
  }
}, [location.pathname]);

const switchRole = (newRole: "community" | "startup_unverified") => {
  console.log("🔄 Switching role to:", newRole);
  console.log("👤 Current user:", authUser);
  console.log("📍 Current path:", location.pathname);
  
  // Update the user's role in the system using the AuthContext
  if (authUser) {
    updateUserRole(newRole);
    
    // Navigate to the appropriate dashboard based on new role
    if (newRole === "community") {
      console.log("🚀 Navigating to /community");
      navigate("/community");
    } else if (newRole === "startup_unverified") {
      console.log("🚀 Navigating to /startup");
      navigate("/startup");
    }
  } else {
    console.log("❌ No auth user found");
  }
};

// Get the current view role for display purposes
const getCurrentViewRole = () => {
  // Check if we're on a specific route and set the view role accordingly
  const currentPath = location.pathname;
  if (currentPath.startsWith("/community")) {
    return "community";
  } else if (currentPath.startsWith("/startup")) {
    return "startup_unverified";
  }
  return currentViewRole;
};

const canSwitchRoles = authUser && (
  authUser.clerkRole === "community" || 
  authUser.clerkRole === "startup_unverified" || 
  authUser.clerkRole === "startup_verified"
);

console.log("🔍 Role switching debug:", {
  authUser: !!authUser,
  clerkRole: authUser?.clerkRole,
  canSwitchRoles,
  currentPath: location.pathname
});

  const clerkAuth = isClerkConfigured ? useClerkAuth() : { isSignedIn: false };

  const { isSignedIn } = clerkAuth;

  React.useEffect(() => {
    if (isClerkConfigured && isSignedIn && authUser) {
      loadWallet();
    }
  }, [isClerkConfigured, isSignedIn, authUser]);

  const loadWallet = async () => {
    if (!isClerkConfigured || !isSignedIn || !authUser) return;
    try {
      // For now, skip wallet loading since we're using Clerk IDs instead of Supabase UUIDs
      console.log("Header: Skipping wallet load - using Clerk authentication");
      // const walletData = await walletsService.getWallet(authUser.id);
      // setWallet(walletData);
    } catch (error) {
      console.error("Failed to load wallet:", error);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const getDashboardPath = () => {
    const role = authUser?.clerkRole;

    if (typeof role !== "string") {
      console.warn("User role is not a string:", role);
      return "/";
    }

    switch (role) {
      case "startup_unverified":
      case "startup_verified":
        return "/startup";
      case "admin":
        return "/admin";
      case "community":
        return "/community";
      default:
        return "/";
    }
  };

  return (
    <header className="bg-gray-900/90 backdrop-blur-xl shadow-2xl border-b border-gray-700/50 sticky top-0 z-50 transition-all duration-500 ease-in-out">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link
            to="/"
            className="flex items-center gap-4 font-bold text-2xl text-white hover:scale-105 transition-all duration-300 group"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-lg opacity-40 group-hover:opacity-60 transition-opacity duration-300"></div>
              <svg className="relative h-8 w-8 group-hover:animate-bounce transition-all duration-300" viewBox="0 0 40 40" fill="none">
  {/* Rocket Body - Made Bigger */}
  <rect x="14" y="6" width="12" height="20" rx="2" fill="url(#rocketGradient)" />
  
  {/* Rocket Nose - Made Bigger */}
  <path d="M14 6 L20 0 L26 6 Z" fill="url(#noseGradient)" />
  
  {/* Rocket Fins - Made Bigger */}
  <path d="M14 26 L8 32 L14 32 Z" fill="url(#finGradient)" />
  <path d="M26 26 L32 32 L26 32 Z" fill="url(#finGradient)" />
  
  {/* Rocket Window - Made Bigger */}
  <circle cx="20" cy="12" r="3" fill="url(#windowGradient)" />
  
  {/* Rocket Detail Lines - Made Bigger */}
  <rect x="17" y="18" width="6" height="1.5" fill="url(#detailGradient)" />
  <rect x="17" y="21" width="6" height="1.5" fill="url(#detailGradient)" />
  
  {/* Human Figure - Made Smaller to emphasize rocket */}
  <circle cx="20" cy="36" r="1.5" fill="url(#headGradient)" />
  <rect x="18.5" y="37.5" width="3" height="2.5" rx="0.5" fill="url(#bodyGradient)" />
  <path d="M17 38 L15.5 36.5 L17 36.5 Z" fill="url(#armGradient)" />
  <path d="M23 38 L24.5 36.5 L23 36.5 Z" fill="url(#armGradient)" />
  
  {/* Hands touching rocket - Adjusted */}
  <path d="M17 26 L18.5 28 L17 30 Z" fill="url(#handGradient)" />
  <path d="M23 26 L21.5 28 L23 30 Z" fill="url(#handGradient)" />
  
  <defs>
    <linearGradient id="rocketGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#10b981" />
      <stop offset="100%" stopColor="#3b82f6" />
    </linearGradient>
    <linearGradient id="noseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#8b5cf6" />
      <stop offset="100%" stopColor="#3b82f6" />
    </linearGradient>
    <linearGradient id="finGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#06b6d4" />
      <stop offset="100%" stopColor="#10b981" />
    </linearGradient>
    <linearGradient id="windowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#fbbf24" />
      <stop offset="100%" stopColor="#f59e0b" />
    </linearGradient>
    <linearGradient id="detailGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#8b5cf6" />
      <stop offset="100%" stopColor="#06b6d4" />
    </linearGradient>
    <linearGradient id="headGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#10b981" />
      <stop offset="100%" stopColor="#06b6d4" />
    </linearGradient>
    <linearGradient id="bodyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#3b82f6" />
      <stop offset="100%" stopColor="#8b5cf6" />
    </linearGradient>
    <linearGradient id="armGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#06b6d4" />
      <stop offset="100%" stopColor="#10b981" />
    </linearGradient>
    <linearGradient id="handGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#f97316" />
      <stop offset="100%" stopColor="#ef4444" />
    </linearGradient>
  </defs>
</svg>        
              <Sparkles className="h-4 w-4 text-yellow-400 absolute -top-1 -right-1 animate-pulse" />
              <Star className="h-3 w-3 text-purple-400 absolute -bottom-1 -left-1 animate-ping" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent text-3xl font-extrabold">
                  Rocketo
                </span>
                <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-2 py-1 rounded-full text-xs font-bold animate-pulse">
                  BETA
                </div>
              </div>
              <span className="text-xs text-emerald-400 font-bold -mt-1">
                🤝 Grow Together
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {isSignedIn && !loading && authUser ? (
              <>
                <Link
                  to="/browse"
                  className="flex items-center gap-2 px-5 py-3 text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-blue-500 hover:to-purple-500 rounded-xl transition-all duration-300 group "
                >
                  <Search className="h-4 w-4 group-hover:scale-110 transition-transform" />
                  <span className="font-medium">Explore Quests</span>
                </Link>
                <Link
                  to="/rewards"
                  className="flex items-center gap-2 px-5 py-3 text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-yellow-500 hover:to-orange-500 rounded-xl transition-all duration-300 group "
                >
                  <Trophy className="h-4 w-4 group-hover:scale-110 transition-transform" />
                  <span className="font-medium">Rewards</span>
                </Link>
                {authUser?.clerkRole === "admin" ? (
                  <>
                    <Link
                      to="/admin"
                      className="flex items-center gap-2 px-5 py-3 text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-red-500 hover:to-pink-500 rounded-xl transition-all duration-300 group "
                    >
                      <Home className="h-4 w-4 group-hover:scale-110 transition-transform" />
                      <span className="font-medium">Admin</span>
                    </Link>
                    <Link
                      to="/admin/data"
                      className="flex items-center gap-2 px-5 py-3 text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-purple-500 hover:to-indigo-500 rounded-xl transition-all duration-300 group "
                    >
                      <Trophy className="h-4 w-4 group-hover:scale-110 transition-transform" />
                      <span className="font-medium">Analytics</span>
                    </Link>
                  </>
                ) : (
                  <Link
                    to={getDashboardPath()}
                    className="flex items-center gap-2 px-5 py-3 text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-green-500 hover:to-teal-500 rounded-xl transition-all duration-300 group "
                  >
                    <Home className="h-4 w-4 group-hover:scale-110 transition-transform" />
                    <span className="font-medium">{authUser?.clerkRole === "startup_unverified" || authUser?.clerkRole === "startup_verified" ? "Dashboard" : "Dashboard"}</span>
                  </Link>
                )}
                {canSwitchRoles && (
  <div className="flex items-center gap-2 bg-gray-800 rounded-xl p-2">
    <button
      onClick={() => {
        console.log("🖱️ Community button clicked!");
        switchRole("community");
      }}
      className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
        getCurrentViewRole() === "community"
          ? "bg-emerald-600 text-white"
          : "text-gray-400 hover:text-white hover:bg-gray-700"
      }`}
    >
      Community
    </button>
    <button
      onClick={() => {
        console.log("🖱️ Project button clicked!");
        switchRole("startup_unverified");
      }}
      className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
        getCurrentViewRole() === "startup_unverified"
          ? "bg-blue-600 text-white"
          : "text-gray-400 hover:text-white hover:bg-gray-700"
      }`}
    >
      Project
    </button>
  </div>
)}
                {authUser?.clerkRole === "community" && wallet && (
                  <div className="ml-3">
                    <WalletBadge
                      wallet={wallet}
                      onClick={() => navigate("/rewards")}
                    />
                  </div>
                )}
                <div className="flex items-center gap-3 ml-6 pl-6 border-l border-gradient-to-b from-transparent via-gray-600 to-transparent">
                  <div className="relative group">
                    <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-gray-800 to-gray-700 rounded-xl shadow-sm border border-gray-600 cursor-pointer hover:from-gray-700 hover:to-gray-600 transition-all">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                        <User className="h-4 w-4 text-white" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-gray-200">
                          {authUser?.email?.split("@")[0] || "User"}
                        </span>
                        <span className="text-xs text-gray-400 capitalize">
                          {authUser?.clerkRole?.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                    
                    {/* Settings Dropdown */}
                    <div className="absolute right-0 top-full mt-2 w-48 bg-gray-800 rounded-xl shadow-lg border border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                      <div className="py-2">
                        <Link
                          to="/settings"
                          className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white hover:bg-gray-700 transition-colors"
                        >
                          <Settings className="h-4 w-4" />
                          <span className="font-medium">Settings</span>
                        </Link>
                        <Link
                          to="/profile"
                          className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white hover:bg-gray-700 transition-colors"
                        >
                          <User className="h-4 w-4" />
                          <span className="font-medium">Edit Profile</span>
                        </Link>
                        <div className="border-t border-gray-700 my-1"></div>
                        <button
                          onClick={signOut}
                          className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white hover:bg-gray-700 transition-colors w-full text-left"
                        >
                          <LogOut className="h-4 w-4" />
                          <span className="font-medium">Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSignOut}
                    className="flex items-center gap-2 hover:bg-red-500/20 hover:text-red-400 hover:border-red-400 transition-all duration-200 rounded-xl shadow-sm hover:shadow-md text-gray-300 border-gray-600"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/browse"
                  className="flex items-center gap-2 px-5 py-3 text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-blue-500 hover:to-purple-500 rounded-xl transition-all duration-300 group "
                >
                  <Search className="h-4 w-4 group-hover:scale-110 transition-transform" />
                  <span className="font-medium">Explore Quests</span>
                </Link>
                <Link
                  to="/rewards"
                  className="flex items-center gap-2 px-5 py-3 text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-yellow-500 hover:to-orange-500 rounded-xl transition-all duration-300 group "
                >
                  <Trophy className="h-4 w-4 group-hover:scale-110 transition-transform" />
                  <span className="font-medium">Redeem Rewards</span>
                </Link>
                <div className="flex items-center gap-4 ml-6 pl-6 border-l border-gradient-to-b from-transparent via-gray-600 to-transparent">
                  {/* Social Media Links */}
                  <div className="flex items-center gap-3">
                    <a
                      href="https://x.com/rocketoco"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-8 h-8 bg-gray-800 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-colors duration-200 group"
                    >
                      <X className="h-4 w-4 text-gray-400 group-hover:text-white" />
                    </a>
                    <a
                      href="https://discord.gg/PhpqH2bh"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-8 h-8 bg-gray-800 hover:bg-indigo-600 rounded-lg flex items-center justify-center transition-colors duration-200 group"
                    >
                      <svg className="h-4 w-4 text-gray-400 group-hover:text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                      </svg>
                    </a>
                  </div>
                  
                  <Link
                    to="/auth/signin"
                    className="px-5 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-500/20 rounded-xl transition-all duration-200 font-medium"
                  >
                    Sign In
                  </Link>
                  <Button
                    size="sm"
                    onClick={() => navigate("/auth/signup")}
                    className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-400 hover:via-purple-400 hover:to-pink-400 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-xl font-semibold px-6 py-2"
                  >
                    <Zap className="h-4 w-4 mr-2" />
                    Join Now
                  </Button>
                </div>
              </>
            )}
          </div>

          <button
            className="md:hidden p-4 text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-blue-500 hover:to-purple-500 rounded-xl transition-all duration-300 touch-manipulation"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-8 border-t border-gray-700/50 bg-gradient-to-br from-gray-800 via-gray-900 to-black transition-all duration-500 ease-in-out animate-in slide-in-from-top-2">
            <div className="flex flex-col gap-6">
              {isSignedIn && !loading && authUser ? (
                <>
                  <div className="flex items-center gap-4 px-6 py-4 bg-gray-800/80 rounded-2xl shadow-lg border border-gray-700 mx-4">
                    <div className="relative">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
                        <User className="h-6 w-6 text-white" />
                      </div>
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-800"></div>
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-white text-lg">
                        {authUser?.email?.split("@")[0] || "User"}
                      </p>
                      <p className="text-sm text-gray-400 capitalize font-medium">
                        {authUser?.clerkRole?.replace("_", " ")}
                      </p>
                    </div>
                    <Bell className="h-5 w-5 text-gray-400" />
                  </div>

                  <div className="space-y-3 px-4">
                    <Link
                      to="/browse"
                      className="flex items-center gap-4 px-5 py-4 text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-blue-500 hover:to-purple-500 rounded-xl transition-all duration-300 group touch-manipulation min-h-[48px]"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Search className="h-5 w-5 group-hover:scale-110 transition-transform" />
                      <span className="font-semibold text-base">Explore Quests</span>
                    </Link>
                    <Link
                      to="/rewards"
                      className="flex items-center gap-4 px-5 py-4 text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-yellow-500 hover:to-orange-500 rounded-xl transition-all duration-300 group touch-manipulation min-h-[48px]"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Trophy className="h-5 w-5 group-hover:scale-110 transition-transform" />
                      <span className="font-semibold text-base">Redeem Rewards</span>
                    </Link>
                    <Link
                      to={getDashboardPath()}
                      className="flex items-center gap-4 px-5 py-4 text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-green-500 hover:to-teal-500 rounded-xl transition-all duration-300 group "
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Home className="h-5 w-5 group-hover:scale-110 transition-transform" />
                      <span className="font-semibold">{authUser?.clerkRole === "startup_unverified" || authUser?.clerkRole === "startup_verified" ? "Project Dashboard" : "Community Dashboard"}</span>
                    </Link>
                  </div>

                  {authUser?.clerkRole === "community" && wallet && (
                    <div className="px-4">
                      <WalletBadge
                        wallet={wallet}
                        onClick={() => {
                          navigate("/rewards");
                          setMobileMenuOpen(false);
                        }}
                      />
                    </div>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSignOut}
                    className="mx-4 flex items-center gap-3 hover:bg-red-500/20 hover:text-red-400 hover:border-red-400 transition-all duration-200 rounded-xl shadow-sm hover:shadow-md py-3 text-gray-300 border-gray-600"
                  >
                    <LogOut className="h-5 w-5" />
                    <span className="font-semibold">Sign Out</span>
                  </Button>
                </>
              ) : (
                <>
                  <div className="space-y-3 px-4">
                    <Link
                      to="/browse"
                      className="flex items-center gap-4 px-5 py-4 text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-blue-500 hover:to-purple-500 rounded-xl transition-all duration-300 group touch-manipulation min-h-[48px]"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Search className="h-5 w-5 group-hover:scale-110 transition-transform" />
                      <span className="font-semibold text-base">Explore Quests</span>
                    </Link>
                    <Link
                      to="/rewards"
                      className="flex items-center gap-4 px-5 py-4 text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-yellow-500 hover:to-orange-500 rounded-xl transition-all duration-300 group touch-manipulation min-h-[48px]"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Trophy className="h-5 w-5 group-hover:scale-110 transition-transform" />
                      <span className="font-semibold text-base">Redeem Rewards</span>
                    </Link>
                  </div>

                  <div className="space-y-4 px-4 pt-6 border-t border-gradient-to-r from-transparent via-gray-600 to-transparent">
                    {/* Social Media Links */}
                    <div className="flex items-center justify-center gap-4 py-2">
                      <a
                        href="https://x.com/rocketoco"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 bg-gray-800 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-colors duration-200 group"
                      >
                        <X className="h-5 w-5 text-gray-400 group-hover:text-white" />
                      </a>
                      <a
                        href="https://discord.gg/PhpqH2bh"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 bg-gray-800 hover:bg-indigo-600 rounded-lg flex items-center justify-center transition-colors duration-200 group"
                      >
                        <svg className="h-5 w-5 text-gray-400 group-hover:text-white" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                        </svg>
                      </a>
                    </div>
                    
                    <Link
                      to="/auth/signin"
                      className="block w-full px-6 py-4 text-center text-gray-300 hover:text-blue-400 hover:bg-blue-500/20 rounded-xl transition-all duration-200 font-semibold shadow-sm hover:shadow-md"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Button
                      size="sm"
                      onClick={() => {
                        navigate("/auth/signup");
                        setMobileMenuOpen(false);
                      }}
                      className="w-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-400 hover:via-purple-400 hover:to-pink-400 text-white shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl font-bold py-4"
                    >
                      <Zap className="h-5 w-5 mr-2" />
                      Join Now
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
