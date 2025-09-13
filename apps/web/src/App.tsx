import { ClerkProvider } from "@clerk/clerk-react";
import {
  Outlet,
  Route,
  BrowserRouter as Router,
  Routes,
} from "react-router-dom";
import "./App.css";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { RoleBasedRedirect } from "./components/RoleBasedRedirect";
import { BetaFeedbackButton } from "./components/BetaFeedbackButton";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { OnboardingFlow } from "./components/OnboardingFlow";
import { ScrollToTop } from "./components/ScrollToTop";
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


const clerkPubKey = VITE_CLERK_PUBLISHABLE_KEY;

const isClerkConfigured = () => {
  return clerkPubKey && clerkPubKey.startsWith("pk_");
};

function AppWithoutClerk() {
  return (
    <DummyAuthProvider>
      <Router>
        <ScrollToTop />
        <Layout isClerkConfigured={false}>
          <div className="min-h-screen bg-gray-900">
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
   keto landing d quest                       </h2>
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
                                className="underline"
                              >
                                clerk.com
                              </a>
                            </li>
                            <li>Get your Publishable Key from the dashboard</li>
                            <li>
                              Set{" "}
                              <code className="bg-amber-100 px-1 rounded">
                                VITE_CLERK_PUBLISHABLE_KEY
                              </code>{" "}
                              in your .env file
                            </li>
                          </ol>
                          <p className="text-amber-700 text-sm">
                            For now, you can browse public content without
                            authentication.
                          </p>
                        </div>
                      </div>
                    </div>
                  }
                />
                
                {/* Catch-all routes */}
                <Route path="startup/*" element={<StartupDashboard />} />
                <Route path="community/*" element={<CommunityDashboard />} />
                <Route path="admin/*" element={<AdminDashboard />} />
                <Route path="admin/data" element={<AdminDataDashboard />} />
              </Route>
            </Routes>
          </div>
        </Layout>
      </Router>
    </DummyAuthProvider>
  );
}

function App() {
  // Initialize Google Analytics
  React.useEffect(() => {
    initGA();
  }, []);

  if (!isClerkConfigured()) {
    return <AppWithoutClerk />;
  }

  return (
    <ErrorBoundary>
      <ClerkProvider 
        publishableKey={clerkPubKey}
        signInUrl="/auth/signin"
        signUpUrl="/auth/signup"
        afterSignInUrl="/app-dashboard"
        afterSignUpUrl="/onboarding"
        signInFallbackRedirectUrl="/auth/signin"
        signUpFallbackRedirectUrl="/auth/signup"
      >
        <AuthProvider>
          <Router>
            <ScrollToTop />
            <Layout isClerkConfigured={true}>
              <div className="min-h-screen bg-gray-900">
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
                  <Route path="auth/signup/*" element={<SignUpPage />} />
                  <Route path="auth/signin/*" element={<SignInPage />} />
                  <Route path="auth/signup/verify-email-address" element={<SignUpPage />} />
                  <Route path="auth/signup/verify-phone-number" element={<SignUpPage />} />
                  <Route path="auth/signup/continue" element={<SignUpPage />} />
                  <Route path="auth/verify-email-address" element={<SignUpPage />} />
                  <Route path="auth/verify-phone-number" element={<SignUpPage />} />
                  <Route path="auth/continue" element={<SignUpPage />} />
                  <Route path="auth/signup/verify-email-address/*" element={<SignUpPage />} />
                  <Route path="auth/signup/verify-phone-number/*" element={<SignUpPage />} />
                  <Route path="auth/signup/continue/*" element={<SignUpPage />} />
                  <Route path="auth/*" element={<SignUpPage />} />
                  <Route path="test-auth" element={<div>Auth Test Route Working!</div>} />
                  <Route path="simple-test" element={<div style={{color: 'white', padding: '20px'}}>Simple Test Route - If you see this, routing works!</div>} />
                  <Route path="app-dashboard" element={<RoleBasedRedirect />} />
                  <Route path="onboarding" element={<OnboardingFlow />} />

                  <Route path="browse" element={<BrowseQuestsPage />} />
                  <Route
                    path="browse/quest/:id"
                    element={<QuestDetailsPage />}
                  />
                  <Route
                    path="quest/:id"
                    element={<QuestDetailsPage />}
                  />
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
                    path="startup/*"
                    element={
                      <ProtectedRoute roles={["community", "startup_unverified", "startup_verified", "admin"]}>
                        <Routes>
                          <Route index element={<StartupDashboard />} />
                          <Route
                            path="campaigns/new"
                            element={<CreateCampaignPage />}
                          />
                          <Route
                            path="profile/create"
                            element={<CreateStartupProfilePage />}
                          />
                          <Route
                            path="profile/edit"
                            element={<EditStartupProfilePage />}
                          />
                          <Route path="campaigns/:id/edit" element={<EditCampaignPage />} />
                          <Route
                            path="subscribe"
                            element={<SubscribePage />}
                          />
                          <Route path="wallet" element={<StartupWalletPage />} />
                        </Routes>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="community/*"
                    element={
                      <ProtectedRoute roles={["community", "startup_unverified", "startup_verified", "admin"]}>
                        <Routes>
                          <Route index element={<CommunityDashboard />} />
                          <Route
                            path="quest/:id"
                            element={<QuestDetailsPage />}
                          />
                          <Route path="wallet" element={<WalletPage />} />
                          <Route path="project/:projectId" element={<ProjectPage />} />
                        </Routes>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="admin/*"
                    element={
                      <ProtectedRoute roles={["admin"]}>
                        <Routes>
                          <Route index element={<AdminDashboard />} />
                          <Route path="data" element={<AdminDataDashboard />} />
                        </Routes>
                      </ProtectedRoute>
                    }
                  />

                  {/* User Settings Routes */}
                  <Route
                    path="settings"
                    element={
                      <ProtectedRoute roles={["community", "startup_unverified", "startup_verified", "admin"]}>
                        <SettingsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="profile"
                    element={
                      <ProtectedRoute roles={["community", "startup_unverified", "startup_verified", "admin"]}>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                </Route>
              </Routes>
            </div>
          </Layout>
        </Router>
      </AuthProvider>
    </ClerkProvider>
    </ErrorBoundary>
  );
}

export default App;
