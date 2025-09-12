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
import { AuthProvider, DummyAuthProvider } from "./contexts/AuthContext";
import { VITE_CLERK_PUBLISHABLE_KEY } from "./env";
import { HomePage } from "./pages/HomePage";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminDataDashboard } from "./pages/admin/AdminDataDashboard";
import { SignInPage } from "./pages/auth/SignInPage";
import { SignUpPage } from "./pages/auth/SignUpPage";
import { CommunityDashboard } from "./pages/community/CommunityDashboard";
import { BrowseQuestsPage } from "./pages/community/BrowseQuestsPage";
import { QuestDetailsPage } from "./pages/community/QuestDetailsPage";
import { WalletPage } from "./pages/community/WalletPage";
import { CreateCampaignPage } from "./pages/startup/CreateCampaignPage";
import { CreateStartupProfilePage } from "./pages/startup/CreateStartupProfilePage";
import { StartupDashboard } from "./pages/startup/StartupDashboard";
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
        <Layout isClerkConfigured={false}>
          <div className="min-h-screen bg-gray-50">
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

                <Route path="startup/*" element={<StartupDashboard />} />
                <Route path="community/*" element={<CommunityDashboard />} />
                <Route path="admin/*" element={<AdminDashboard />} />
                
                {/* Add missing routes for beta mode */}
                <Route path="startup/campaigns/new" element={<CreateCampaignPage />} />
                <Route path="startup/profile/create" element={<CreateStartupProfilePage />} />
                <Route path="startup/profile/edit" element={<EditStartupProfilePage />} />
                <Route path="startup/campaigns/:id/edit" element={<EditCampaignPage />} />
                <Route path="startup/subscribe" element={<SubscribePage />} />
                <Route path="community/quest/:id" element={<QuestDetailsPage />} />
                <Route path="community/wallet" element={<WalletPage />} />
              </Route>
            </Routes>
          </div>
        </Layout>
      </Router>
    </DummyAuthProvider>
  );
}

function App() {
  if (!isClerkConfigured()) {
    return <AppWithoutClerk />;
  }

  return (
    <ErrorBoundary>
      <ClerkProvider publishableKey={clerkPubKey}>
        <AuthProvider>
          <Router>
            <Layout isClerkConfigured={true}>
              <div className="min-h-screen bg-gray-50">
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
                        </Routes>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="community/*"
                    element={
                      <ProtectedRoute roles={["community"]}>
                        <Routes>
                          <Route index element={<CommunityDashboard />} />
                          <Route
                            path="quest/:id"
                            element={<QuestDetailsPage />}
                          />
                          <Route path="wallet" element={<WalletPage />} />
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
