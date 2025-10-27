/** @format */

import { useAuth as useClerkAuth } from "@clerk/clerk-react";
import { WalletBadge } from "@rocketo/ui";
import {
  Home,
  LogOut,
  Menu,
  Rocket,
  Search,
  Settings,
  Sparkles,
  Star,
  Trophy,
  User,
  X,
} from "lucide-react";
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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
    // Update the user's role in the system using the AuthContext
    if (authUser) {
      updateUserRole(newRole);

      // Navigate to the appropriate dashboard based on new role
      if (newRole === "community") {
        navigate("/community");
      } else if (newRole === "startup_unverified") {
        navigate("/startup");
      }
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

  const canSwitchRoles =
    authUser &&
    (authUser.clerkRole === "community" ||
      authUser.clerkRole === "startup_unverified" ||
      authUser.clerkRole === "startup_verified");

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
    <header
      className="transition-all duration-500 ease-in-out border-b backdrop-blur-xl border-gray-800/50"
      style={{ 
        backgroundColor: "#0B0B0B"
      }}
    >
      {/* Cosmic Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute w-40 h-40 rounded-full -top-20 -right-20 blur-2xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.08,
          }}
        ></div>
        <div
          className="absolute w-40 h-40 rounded-full -top-20 -left-20 blur-2xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.06,
            animationDelay: "1s",
          }}
        ></div>
      </div>

      <div className="relative max-w-full px-4 mx-auto sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo Section - Left */}
          <div className="flex items-center gap-3 lg:gap-6">
            <Link
              to="/"
              className="flex items-center gap-4 font-bold text-2xl text-white hover:scale-105 transition-all duration-300 group"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-secondary-600 rounded-full blur-lg opacity-40 group-hover:opacity-60 transition-opacity duration-300"></div>
                <svg
                  className="relative h-8 w-8 group-hover:animate-bounce transition-all duration-300"
                  viewBox="0 0 40 40"
                  fill="none"
                >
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

                  {/* Body Details */}
                  <rect
                    x="18"
                    y="18"
                    width="4"
                    height="0.8"
                    rx="0.4"
                    fill="url(#detailGradient)"
                  />
                  <rect
                    x="18"
                    y="20"
                    width="4"
                    height="0.8"
                    rx="0.4"
                    fill="url(#detailGradient)"
                  />
                  <rect
                    x="18"
                    y="22"
                    width="4"
                    height="0.8"
                    rx="0.4"
                    fill="url(#detailGradient)"
                  />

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
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                    <linearGradient id="bodyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#6b7280" />
                      <stop offset="100%" stopColor="#4b5563" />
                    </linearGradient>
                    <linearGradient id="armGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                    <linearGradient id="handGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#f97316" />
                      <stop offset="100%" stopColor="#ef4444" />
                    </linearGradient>

                    <linearGradient
                      id="finGradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#64748b" />
                      <stop offset="100%" stopColor="#475569" />
                    </linearGradient>

                    <linearGradient
                      id="windowGradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#60a5fa" />
                      <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>

                    <linearGradient
                      id="flameGradient"
                      x1="0%"
                      y1="0%"
                      x2="0%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#f97316" />
                      <stop offset="50%" stopColor="#ea580c" />
                      <stop offset="100%" stopColor="#dc2626" />
                    </linearGradient>

                    <linearGradient
                      id="detailGradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#94a3b8" />
                      <stop offset="100%" stopColor="#64748b" />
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

            {/* Navigation Links - Right next to logo */}
            <div className="items-center hidden gap-2 lg:gap-4 md:flex">
              <Link
                to="/browse"
                className="flex items-center gap-1.5 lg:gap-2 px-2 lg:px-4 py-1.5 lg:py-2 text-sm lg:text-base font-medium rounded-xl transition-all duration-300"
                style={{
                  color: "#9ca3af",
                  backgroundColor: "rgba(11, 11, 11, 0.5)",
                  border: "1px solid rgba(75, 85, 99, 0.3)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "rgba(0, 255, 136, 0.05)";
                  e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.3)";
                  e.currentTarget.style.color = "#83EFAA";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "rgba(11, 11, 11, 0.5)";
                  e.currentTarget.style.borderColor = "rgba(75, 85, 99, 0.3)";
                  e.currentTarget.style.color = "#9ca3af";
                }}
              >
                <Search className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                <span>Explore</span>
              </Link>
              <Link
                to="/rewards"
                className="flex items-center gap-1.5 lg:gap-2 px-2 lg:px-4 py-1.5 lg:py-2 text-sm lg:text-base font-medium rounded-xl transition-all duration-300"
                style={{
                  color: "#9ca3af",
                  backgroundColor: "rgba(11, 11, 11, 0.5)",
                  border: "1px solid rgba(75, 85, 99, 0.3)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "rgba(0, 255, 136, 0.05)";
                  e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.3)";
                  e.currentTarget.style.color = "#83EFAA";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "rgba(11, 11, 11, 0.5)";
                  e.currentTarget.style.borderColor = "rgba(75, 85, 99, 0.3)";
                  e.currentTarget.style.color = "#9ca3af";
                }}
              >
                <Trophy className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                <span>Redeem Rewards</span>
              </Link>
            </div>
          </div>

          {/* Right Section - Auth & Social */}
          <div className="items-center hidden gap-4 md:flex">
            {isSignedIn && !loading && authUser ? (
              <>
                {/* Dashboard Link for Authenticated Users */}
                <Link
                  to={getDashboardPath()}
                  className="flex items-center gap-2 px-4 py-2 font-medium rounded-xl"
                  style={{
                    color: "#9ca3af",
                    backgroundColor: "rgba(11, 11, 11, 0.5)",
                    border: "1px solid rgba(75, 85, 99, 0.3)",
                  }}
                >
                  <Home className="w-4 h-4" />
                  <span className="hidden lg:inline">
                    {authUser?.clerkRole === "startup_unverified" ||
                    authUser?.clerkRole === "startup_verified"
                      ? "Dashboard"
                      : "Dashboard"}
                  </span>
                </Link>

                {/* Role Switch for Users with Multiple Roles */}
                {canSwitchRoles && (
                  <div className="flex items-center gap-1 p-1 bg-gray-800 rounded-xl">
                    <button
                      onClick={() => switchRole("community")}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                        getCurrentViewRole() === "community"
                          ? "bg-emerald-600 text-white"
                          : "text-gray-400 hover:text-white hover:bg-gray-700"
                      }`}
                    >
                      Community
                    </button>
                    <button
                      onClick={() => switchRole("startup_unverified")}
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

                {/* Wallet Badge for Community Users */}
                {authUser?.clerkRole === "community" && wallet && (
                  <div className="ml-2">
                    <WalletBadge
                      wallet={wallet}
                      onClick={() => navigate("/rewards")}
                    />
                  </div>
                )}

                {/* User Profile Dropdown */}
                <div className="relative group">
                  <div className="flex items-center gap-3 px-3 py-2 transition-all duration-200 cursor-pointer bg-gray-800/50 border border-gray-700/50 rounded-xl hover:bg-gray-700/50 hover:border-gray-600/50">
                    <div className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg">
                      <span className="text-sm font-bold text-white">
                        {authUser?.email?.charAt(0).toUpperCase() || "U"}
                      </span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-semibold text-white truncate max-w-24">
                        {authUser?.email?.split("@")[0] || "User"}
                      </span>
                      <span className="text-xs text-emerald-400 font-medium capitalize">
                        {authUser?.clerkRole?.replace("_", " ")}
                      </span>
                    </div>
                  </div>

                  {/* Settings Dropdown */}
                  <div className="absolute right-0 z-50 invisible w-52 mt-2 transition-all duration-200 bg-gray-900/95 backdrop-blur-xl border border-gray-600/50 shadow-2xl opacity-0 top-full rounded-2xl group-hover:opacity-100 group-hover:visible">
                    <div className="py-2">
                      {/* User Info Header */}
                      <div className="px-4 py-3 border-b border-gray-700/50">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600">
                            <span className="text-xs font-bold text-white">
                              {authUser?.email?.charAt(0).toUpperCase() || "U"}
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-white">
                              {authUser?.email?.split("@")[0] || "User"}
                            </span>
                            <span className="text-xs text-emerald-400 capitalize">
                              {authUser?.clerkRole?.replace("_", " ")}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="py-1">
                        <Link
                          to="/settings"
                          className="flex items-center gap-3 px-4 py-3 text-gray-300 transition-all duration-200 hover:text-white hover:bg-gray-800/50 hover:border-l-2 hover:border-emerald-500"
                        >
                          <Settings className="w-4 h-4" />
                          <span className="font-medium">Settings</span>
                        </Link>
                        <Link
                          to="/profile"
                          className="flex items-center gap-3 px-4 py-3 text-gray-300 transition-all duration-200 hover:text-white hover:bg-gray-800/50 hover:border-l-2 hover:border-emerald-500"
                        >
                          <User className="w-4 h-4" />
                          <span className="font-medium">Edit Profile</span>
                        </Link>
                      </div>

                      {/* Sign Out */}
                      <div className="border-t border-gray-700/50 mt-1">
                        <button
                          onClick={handleSignOut}
                          className="flex items-center w-full gap-3 px-4 py-3 text-left text-red-400 transition-all duration-200 hover:text-red-300 hover:bg-red-900/20 hover:border-l-2 hover:border-red-500"
                        >
                          <LogOut className="w-4 h-4" />
                          <span className="font-medium">Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Social Media Links */}
                <div className="flex items-center gap-2 lg:gap-3">
                  <a
                    href="https://x.com/rocketoco"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-8 h-8 transition-colors duration-200 bg-gray-800 rounded-lg lg:w-10 lg:h-10 hover:bg-blue-600 group"
                    title="Follow us on X"
                  >
                    <X className="w-4 h-4 text-gray-400 lg:w-5 lg:h-5 group-hover:text-white" />
                  </a>
                  <a
                    href="https://discord.gg/qqsBY9n7Kb"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-8 h-8 transition-colors duration-200 bg-gray-800 rounded-lg lg:w-10 lg:h-10 hover:bg-indigo-600 group"
                    title="Join our Discord"
                  >
                    <svg
                      className="w-4 h-4 text-gray-400 lg:w-5 lg:h-5 group-hover:text-white"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                    </svg>
                  </a>
                </div>

                {/* Auth Buttons */}
                <div className="flex items-center gap-2 pl-2 ml-2 border-l border-gray-600 lg:gap-3 lg:pl-4 lg:ml-4">
                  <Link
                    to="/auth/signin"
                    className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-300 transition-all duration-200 border border-gray-600 rounded-lg lg:gap-2 lg:px-6 lg:py-3 lg:text-base hover:text-white hover:bg-gray-800 hover:border-gray-500 whitespace-nowrap"
                  >
                    <User className="flex-shrink-0 w-3.5 h-3.5 lg:w-4 lg:h-4" />
                    <span className="leading-none">Sign In</span>
                  </Link>
                  <button
                    onClick={() => navigate("/auth/signup")}
                    className="relative inline-flex items-center px-6 py-3 overflow-hidden font-semibold text-black transition-all duration-300 group rounded-xl whitespace-nowrap"
                    style={{
                      background:
                        "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
                      boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow =
                        "0 4px 20px rgba(0, 255, 136, 0.5)";
                      e.currentTarget.style.transform = "translateY(-1px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow =
                        "0 2px 10px rgba(0, 255, 136, 0.3)";
                      e.currentTarget.style.transform = "translateY(0)";
                    }}
                  >
                    <span className="flex items-center gap-2">
                      <User className="flex-shrink-0 w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                      <span className="font-bold leading-none">
                        Get Started
                      </span>
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>

          <button
            className="p-2 text-gray-300 lg:p-4 md:hidden rounded-xl touch-manipulation"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 lg:w-6 lg:h-6" />
            ) : (
              <Menu className="w-5 h-5 lg:w-6 lg:h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t md:hidden bg-dark-surface/90 backdrop-blur-xl border-dark-border">
            <div className="px-4 py-6">
              {isSignedIn && !loading && authUser ? (
                <>
                  {/* User Profile Section */}
                  <div className="flex items-center gap-4 p-4 mb-6 bg-gradient-to-r from-gray-800/80 to-gray-700/80 border border-gray-600/50 rounded-xl backdrop-blur-sm">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg">
                      <span className="text-lg font-bold text-white">
                        {authUser?.email?.charAt(0).toUpperCase() || "U"}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate">
                        {authUser?.email?.split("@")[0] || "User"}
                      </p>
                      <p className="text-sm text-emerald-400 capitalize font-medium">
                        {authUser?.clerkRole?.replace("_", " ")}
                      </p>
                    </div>
                  </div>

                  {/* Role Switch for Users with Multiple Roles */}
                  {canSwitchRoles && (
                    <div className="mb-6">
                      <div className="flex items-center gap-1 p-1 bg-gray-800 rounded-xl">
                        <button
                          onClick={() => {
                            switchRole("community");
                            setMobileMenuOpen(false);
                          }}
                          className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                            getCurrentViewRole() === "community"
                              ? "bg-emerald-600 text-white"
                              : "text-gray-400 hover:text-white hover:bg-gray-700"
                          }`}
                        >
                          Community
                        </button>
                        <button
                          onClick={() => {
                            switchRole("startup_unverified");
                            setMobileMenuOpen(false);
                          }}
                          className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                            getCurrentViewRole() === "startup_unverified"
                              ? "bg-blue-600 text-white"
                              : "text-gray-400 hover:text-white hover:bg-gray-700"
                          }`}
                        >
                          Project
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Navigation Links */}
                  <div className="mb-6 space-y-2">
                    <Link
                      to="/browse"
                      className="flex items-center gap-3 px-4 py-3 text-gray-300 transition-colors rounded-lg hover:text-white hover:bg-gray-800"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Search className="w-5 h-5" />
                      <span className="font-medium">Explore</span>
                    </Link>
                    <Link
                      to="/rewards"
                      className="flex items-center gap-3 px-4 py-3 text-gray-300 transition-colors rounded-lg hover:text-white hover:bg-gray-800"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Trophy className="w-5 h-5" />
                      <span className="font-medium">Redeem Rewards</span>
                    </Link>
                    <Link
                      to={getDashboardPath()}
                      className="flex items-center gap-3 px-4 py-3 text-gray-300 transition-colors rounded-lg hover:text-white hover:bg-gray-800"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Home className="w-5 h-5" />
                      <span className="font-medium">
                        {authUser?.clerkRole === "startup_unverified" ||
                        authUser?.clerkRole === "startup_verified"
                          ? "Project Dashboard"
                          : "Community Dashboard"}
                      </span>
                    </Link>
                    
                    {/* Create Quest Button for Startup Users */}
                    {(authUser?.clerkRole === "startup_unverified" || 
                      authUser?.clerkRole === "startup_verified") && (
                      <Link
                        to="/startup/create-quest"
                        className="flex items-center gap-3 px-4 py-3 text-white transition-colors rounded-lg hover:bg-emerald-600/20"
                        style={{
                          backgroundColor: "rgba(131, 239, 170, 0.1)",
                          border: "1px solid rgba(131, 239, 170, 0.3)",
                        }}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Rocket className="w-5 h-5" style={{ color: "#83EFAA" }} />
                        <span className="font-medium">Create Quest</span>
                      </Link>
                    )}
                  </div>

                  {/* Sign Out Button */}
                  <button
                    onClick={handleSignOut}
                    className="flex items-center w-full gap-3 px-4 py-3 text-gray-300 transition-colors rounded-lg hover:text-white hover:bg-gray-800"
                  >
                    <LogOut className="w-5 h-5" />
                    <span className="font-medium">Sign Out</span>
                  </button>
                </>
              ) : (
                <>
                  {/* Navigation Links for Non-Authenticated Users */}
                  <div className="mb-6 space-y-2">
                    <Link
                      to="/browse"
                      className="flex items-center gap-3 px-4 py-3 text-gray-300 transition-colors rounded-lg hover:text-white hover:bg-gray-800"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Search className="w-5 h-5" />
                      <span className="font-medium">Explore</span>
                    </Link>
                    <Link
                      to="/rewards"
                      className="flex items-center gap-3 px-4 py-3 text-gray-300 transition-colors rounded-lg hover:text-white hover:bg-gray-800"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Trophy className="w-5 h-5" />
                      <span className="font-medium">Redeem Rewards</span>
                    </Link>
                  </div>

                  {/* Social Media Links */}
                  <div className="flex items-center justify-center gap-4 mb-6">
                    <a
                      href="https://x.com/rocketoco"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-10 h-10 transition-colors bg-gray-800 rounded-lg hover:bg-blue-600"
                      title="Follow us on X"
                    >
                      <X className="w-5 h-5 text-gray-400 hover:text-white" />
                    </a>
                    <a
                      href="https://discord.gg/qqsBY9n7Kb"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-10 h-10 transition-colors bg-gray-800 rounded-lg hover:bg-indigo-600"
                      title="Join our Discord"
                    >
                      <svg
                        className="w-5 h-5 text-gray-400 hover:text-white"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                      </svg>
                    </a>
                  </div>

                  {/* Auth Buttons */}
                  <div className="space-y-3">
                    <Link
                      to="/auth/signin"
                      className="block w-full px-4 py-3 font-medium text-center text-gray-300 transition-colors rounded-lg hover:text-white hover:bg-gray-800"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    <button
                      onClick={() => {
                        navigate("/auth/signup");
                        setMobileMenuOpen(false);
                      }}
                      className="relative w-full px-4 py-3 overflow-hidden font-semibold text-black transition-all duration-300 group rounded-xl"
                      style={{
                        background:
                          "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
                        boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow =
                          "0 4px 20px rgba(0, 255, 136, 0.5)";
                        e.currentTarget.style.transform = "translateY(-1px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow =
                          "0 2px 10px rgba(0, 255, 136, 0.3)";
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      <span className="flex items-center justify-center gap-2">
                        <User className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                        <span className="font-bold">Get Started</span>
                      </span>
                    </button>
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
