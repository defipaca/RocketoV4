import { ClerkProvider } from "@clerk/clerk-react";
import {
  Outlet,
  Route,
  BrowserRouter as Router,
  Routes,
} from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import "./App.css";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { RoleBasedRedirect } from "./components/RoleBasedRedirect";
import { BetaFeedbackButton } from "./components/BetaFeedbackButton";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { OnboardingFlow } from "./components/OnboardingFlow";
import { ScrollToTop } from "./components/ScrollToTop";
import { SEOHead, SEOConfigs } from "./components/SEOHead";
import { AuthProvider, DummyAuthProvider } from "./contexts/AuthContext";
import { VITE_CLERK_PUBLISHABLE_KEY } from "./env";
import { initGA } from "./utils/analytics";
import React from "react";
import { HomePage } from "./pages/HomePage";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminDataDashboard } from "./pages/admin/AdminDataDashboard";
import { SignInPage } from "./pages/auth/SignInPage";
import { SignUpPage } from "./pages/auth/SignUpPage";
import { SettingsPage } from "./pages/SettingsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ProjectPage } from "./pages/community/ProjectPage";
import { CommunityDashboardNew as CommunityDashboard } from "./pages/community/CommunityDashboardNew";
import { BrowseQuestsPage } from "./pages/community/BrowseQuestsPage";
import { QuestDetailsPage } from "./pages/community/QuestDetailsPage";
import { WalletPageClean as WalletPage } from "./pages/community/WalletPageClean";
import { CreateCampaignPage } from "./pages/startup/CreateCampaignPage";
import { CreateStartupProfilePage } from "./pages/startup/CreateStartupProfilePage";
import { StartupDashboard } from "./pages/startup/StartupDashboard";
import { StartupWalletPage } from "./pages/startup/StartupWalletPage";
import { SubscribePage } from "./pages/startup/SubscribePage";
import { EditStartupProfilePage } from "./pages/startup/EditStartupProfilePage";
// Add this import at the top
import { EditCampaignPage } from "./pages/startup/EditCampaignPage";
import { ViewSubmissionsPage } from "./pages/startup/ViewSubmissionsPage";
import { ReferralPage } from "./pages/community/ReferralPage";


const clerkPubKey = VITE_CLERK_PUBLISHABLE_KEY;

const isClerkConfigured = () => {
  const configured = clerkPubKey && clerkPubKey.startsWith("pk_");
  console.log("🔍 Clerk configuration check:", {
    clerkPubKey: clerkPubKey?.substring(0, 20) + "...",
    configured,
    startsWithPk: clerkPubKey?.startsWith("pk_")
  });
  return configured;
};

function AppWithoutClerk() {
  return (
    <HelmetProvider>
      <DummyAuthProvider>
        <Router>
          <ScrollToTop />
          <SEOHead {...SEOConfigs.home} />
              <Layout isClerkConfigured={false}>
                <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
              <BetaFeedbackButton />
              <Routes>
              <Route
                path="/"
                element={
                  <div>
                    <Outlet />
                  </div>
                }
              >
                <Route index element={<HomePage />} />

                <Route path="browse" element={<BrowseQuestsPage />} />
                <Route path="browse/quest/:id" element={<QuestDetailsPage />} />
                <Route path="rewards" element={<WalletPage />} />
                <Route
                  path="pricing"
                  element={
                    <div className="p-8 text-center">
                      <h1 className="text-2xl font-bold">
                        Pricing - Coming Soon
                      </h1>
                    </div>
                  }
                />

                <Route
                  path="auth/*"
                  element={
                    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-emerald-50">
                      <div className="max-w-md w-full p-8">
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
                          <h2 className="text-xl font-semibold text-amber-800 mb-2">
                            Authentication Not Configured
                          </h2>
                          <p className="text-amber-700 mb-4">
                            Clerk authentication is not properly configured. To
                            enable sign-up and sign-in:
                          </p>
                          <ol className="list-decimal list-inside text-amber-700 space-y-1 mb-4">
                            <li>
                              Create a Clerk account at{" "}
                              <a
                                href="https://clerk.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800 underline"
                              >
                                clerk.com
                              </a>
                            </li>
                            <li>
                              Add your publishable key to the environment
                              variables
                            </li>
                            <li>
                              Configure your application settings in the Clerk
                              dashboard
                            </li>
                          </ol>
                          <p className="text-amber-600 text-sm">
                            For now, you can browse quests and explore the
                            platform without authentication.
                          </p>
                        </div>
                      </div>
                    </div>
                  }
                />
              </Route>
              </Routes>
            </div>
          </Layout>
        </Router>
      </DummyAuthProvider>
    </HelmetProvider>
  );
}

function App() {
  // Initialize Google Analytics
  React.useEffect(() => {
    initGA();
  }, []);

  if (!isClerkConfigured()) {
    console.log("Clerk not configured, using dummy auth");
    return <AppWithoutClerk />;
  }

  console.log("🔍 Rendering ClerkProvider with key:", clerkPubKey?.substring(0, 20) + "...");
  console.log("🔍 ClerkProvider URLs:", {
    signInUrl: "/auth/signin",
    signUpUrl: "/auth/signup",
    signInFallbackRedirectUrl: "/app-dashboard",
    signUpFallbackRedirectUrl: "/app-dashboard"
  });
  
  return (
    <ErrorBoundary>
      <HelmetProvider>
        <ClerkProvider 
          publishableKey={clerkPubKey}
          signInUrl="/auth/signin"
          signUpUrl="/auth/signup"
          afterSignInUrl="/app-dashboard"
          afterSignUpUrl="/app-dashboard"
        >
          <AuthProvider>
            <Router>
              <ScrollToTop />
              <SEOHead {...SEOConfigs.home} />
              <Layout isClerkConfigured={true}>
                <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
                  <BetaFeedbackButton />
                  <Routes>
                  <Route
                    path="/"
                    element={
                      <div>
                        <Outlet />
                      </div>
                    }
                  >
                    <Route index element={<HomePage />} />

                    {/* Public routes */}
                    <Route path="browse" element={<BrowseQuestsPage />} />
                    <Route path="browse/quest/:id" element={<QuestDetailsPage />} />
                    <Route path="quest/:id" element={<QuestDetailsPage />} />
                    <Route path="community/project/:id" element={<ProjectPage />} />
                    <Route path="rewards" element={<WalletPage />} />
                    
                    {/* Top-level profile and settings routes */}
                    <Route 
                      path="profile" 
                      element={
                        <ProtectedRoute roles={["community", "startup_unverified", "startup_verified", "admin"]}>
                          <ProfilePage />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="settings" 
                      element={
                        <ProtectedRoute roles={["community", "startup_unverified", "startup_verified", "admin"]}>
                          <SettingsPage />
                        </ProtectedRoute>
                      } 
                    />
                    
                    <Route
                      path="pricing"
                      element={
                        <div className="p-8 text-center">
                          <h1 className="text-2xl font-bold">
                            Pricing - Coming Soon
                          </h1>
                        </div>
                      }
                    />

                    {/* Auth routes */}
                    <Route path="auth/signin" element={<SignInPage />} />
                    <Route path="auth/signup" element={<SignUpPage />} />
                    <Route path="auth/signup/verify-email-address" element={<SignUpPage />} />
                    <Route path="auth/verify-email-address" element={<SignUpPage />} />
                    <Route path="auth/signup/sso-callback" element={<SignUpPage />} />
                    <Route path="auth/signin/sso-callback" element={<SignInPage />} />
                    <Route path="auth/*" element={<SignInPage />} />

                                        {/* Role-based redirect for authenticated users */}
                    <Route path="app-dashboard" element={<RoleBasedRedirect />} />

                    {/* Protected routes */}{/* Protected routes */}
                    <Route
                      path="community"
                      element={
                        <ProtectedRoute roles={["community", "startup_unverified", "startup_verified", "admin"]}>
                          <Outlet />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<CommunityDashboard />} />
                      <Route path="profile" element={<ProfilePage />} />
                      <Route path="settings" element={<SettingsPage />} />
                      <Route path="referrals" element={<ReferralPage />} />
                      <Route path="quest/:id" element={<QuestDetailsPage />} />
                      <Route path="project/:id" element={<ProjectPage />} />
                    </Route>

                    {/* Startup routes */}
                    <Route
                      path="startup"
                      element={
                        <ProtectedRoute roles={["startup_unverified", "startup_verified"]}>
                          <Outlet />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<StartupDashboard />} />
                      <Route path="profile" element={<CreateStartupProfilePage />} />
                      <Route path="profile/edit" element={<EditStartupProfilePage />} />
                      <Route path="campaigns/create" element={<CreateCampaignPage />} />
                      <Route path="campaigns/new" element={<CreateCampaignPage />} />
                      <Route path="campaigns/:id/edit" element={<EditCampaignPage />} />
                      <Route path="campaigns/:id/submissions" element={<ViewSubmissionsPage />} />
                      <Route path="wallet" element={<StartupWalletPage />} />
                    </Route>
                    
                    {/* Subscription page - accessible to all authenticated users */}
                    <Route 
                      path="startup/subscribe" 
                      element={
                        <ProtectedRoute roles={["community", "startup_unverified", "startup_verified", "admin"]}>
                          <SubscribePage />
                        </ProtectedRoute>
                      } 
                    />

                    {/* Admin routes */}
                    <Route
                      path="admin"
                      element={
                        <ProtectedRoute roles={["admin"]}>
                          <Outlet />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<AdminDashboard />} />
                      <Route path="data" element={<AdminDataDashboard />} />
                    </Route>

                    {/* Onboarding */}
                    <Route path="onboarding" element={<OnboardingFlow />} />
                  </Route>
                  </Routes>
                </div>
              </Layout>
            </Router>
          </AuthProvider>
        </ClerkProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

export default App;