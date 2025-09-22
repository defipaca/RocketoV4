import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Button, Card, CardContent, CardHeader, Input } from "@rocketo/ui";
import { Settings, User, Mail, Save, ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { profilesService } from "@rocketo/data";
import type { UserProfile } from "@rocketo/domain";

export function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [, setUserProfile] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    displayName: "",
  });

  // Load user profile data when component mounts or user changes
  useEffect(() => {
    if (user?.id) {
      loadUserProfile();
    }
  }, [user?.id]);

  const loadUserProfile = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      const profile = await profilesService.getUserProfile(user.id);
      
      if (profile) {
        setUserProfile(profile);
        setFormData({
          username: profile.username || user.email?.split("@")[0] || "",
          email: profile.email || user.email || "",
          displayName: profile.displayName || profile.username || user.email?.split("@")[0] || "",
        });
      } else {
        // If no profile exists, use Clerk data as fallback
        setFormData({
          username: user.email?.split("@")[0] || "",
          email: user.email || "",
          displayName: user.email?.split("@")[0] || "",
        });
      }
    } catch (error) {
      console.error("Failed to load user profile:", error);
      // Fallback to Clerk data
      setFormData({
        username: user.email?.split("@")[0] || "",
        email: user.email || "",
        displayName: user.email?.split("@")[0] || "",
      });
    } finally {
      setLoading(false);
    }
  };

  // Show loading if auth is still loading
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // Show error if no user
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Not Authenticated</h1>
          <p className="text-gray-400 mb-6">Please sign in to view your settings.</p>
          <Button onClick={() => navigate("/auth/signin")}>
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  const handleSave = async () => {
    if (!user) {
      alert("Please sign in to update your profile");
      return;
    }

    setLoading(true);
    try {
      console.log("Saving profile:", formData);
      
      // Update user profile in database
      await profilesService.updateUserProfile(user.id, {
        username: formData.username,
        displayName: formData.displayName,
        email: formData.email,
      });
      
      // Reload the profile data to show updated information
      await loadUserProfile();
      
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Failed to update profile:", error);
      alert("Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      {/* Header */}
      <div className="bg-gray-800/40 backdrop-blur-sm border-b border-gray-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back</span>
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                <Settings className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Settings</h1>
                <p className="text-gray-400">Manage your account preferences</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Settings */}
          <div className="lg:col-span-2">
            <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-blue-400" />
                  <h2 className="text-xl font-bold text-white">Profile Information</h2>
                </div>
                <p className="text-gray-400">Update your personal information and preferences</p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Display Name
                  </label>
                  <Input
                    value={formData.displayName}
                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                    placeholder="Enter your display name"
                    className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Username
                  </label>
                  <Input
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="Enter your username"
                    className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Enter your email"
                      className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 pl-10"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Email changes require verification
                  </p>
                </div>

                <div className="flex gap-4">
                  <Button
                    onClick={handleSave}
                    disabled={loading}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white font-semibold"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {loading ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate(-1)}
                    className="border-gray-600 text-gray-300 hover:bg-gray-700"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Account Info */}
          <div className="space-y-6">
            <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700">
              <CardHeader>
                <h3 className="text-lg font-bold text-white">Account Status</h3>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Role</span>
                  <span className="px-2 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-bold border border-blue-500/50">
                    {user?.clerkRole?.replace("_", " ")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Status</span>
                  <span className="px-2 py-1 bg-green-500/20 text-green-300 rounded-full text-xs font-bold border border-green-500/50">
                    Active
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Member Since</span>
                  <span className="text-gray-400 text-sm">Beta User</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700">
              <CardHeader>
                <h3 className="text-lg font-bold text-white">Quick Actions</h3>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link
                  to="/profile"
                  className="flex items-center gap-3 p-3 text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-lg transition-colors"
                >
                  <User className="h-4 w-4" />
                  <span>Edit Profile</span>
                </Link>
                <button
                  onClick={() => navigate("/rewards")}
                  className="flex items-center gap-3 p-3 text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-lg transition-colors w-full text-left"
                >
                  <span>💰</span>
                  <span>View Wallet</span>
                </button>
                <button
                  onClick={() => navigate("/community")}
                  className="flex items-center gap-3 p-3 text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-lg transition-colors w-full text-left"
                >
                  <span>🎮</span>
                  <span>Browse Quests</span>
                </button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
