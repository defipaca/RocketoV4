import { profilesService } from "@rocketo/data";
import type { UserProfile } from "@rocketo/domain";
import { Card, CardContent, Input, useNotificationContext } from "@rocketo/ui";
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle,
  Edit3,
  Mail,
  Save,
  Shield,
  Star,
  User,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotificationContext();
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [, setUserProfile] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState({
    displayName: "",
    email: "",
    bio: "Community member passionate about supporting innovative projects and earning rewards!",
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
          displayName:
            profile.displayName ||
            profile.username ||
            user.email?.split("@")[0] ||
            "",
          email: profile.email || user.email || "",
          bio: "Community member passionate about supporting innovative projects and earning rewards!",
        });
      } else {
        // If no profile exists, use Clerk data as fallback
        setFormData({
          displayName: user.email?.split("@")[0] || "",
          email: user.email || "",
          bio: "Community member passionate about supporting innovative projects and earning rewards!",
        });
      }
    } catch (error) {
      console.error("Failed to load user profile:", error);
      // Fallback to Clerk data
      setFormData({
        displayName: user.email?.split("@")[0] || "",
        email: user.email || "",
        bio: "Community member passionate about supporting innovative projects and earning rewards!",
      });
    } finally {
      setLoading(false);
    }
  };

  // Show loading if auth is still loading
  if (authLoading) {
    return (
      <div
        className="relative w-full min-h-screen px-4 py-8"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.08,
            }}
          ></div>
          <div
            className="absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.06,
              animationDelay: "1s",
            }}
          ></div>
        </div>

        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div
              className="w-12 h-12 mx-auto mb-4 border-4 rounded-full animate-spin border-t-transparent"
              style={{ borderColor: "#83EFAA" }}
            ></div>
            <p className="text-gray-400">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show error if no user
  if (!user) {
    return (
      <div
        className="relative w-full min-h-screen px-4 py-8"
        style={{ backgroundColor: "#0B0B0B" }}
      >
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float"
            style={{
              background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
              opacity: 0.08,
            }}
          ></div>
        </div>

        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div
              className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
              }}
            >
              <User className="w-8 h-8 text-black" />
            </div>
            <h1 className="text-3xl font-bold text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text mb-4">
              Not Authenticated
            </h1>
            <p className="text-gray-300 mb-8 text-lg">
              Please sign in to view your profile.
            </p>
            <button
              onClick={() => navigate("/auth/signin")}
              className="inline-flex items-center gap-2 px-6 py-3 font-bold transition-all duration-200 rounded-lg"
              style={{
                background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                color: "#000",
                boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 4px 20px rgba(0, 255, 136, 0.5)";
                e.currentTarget.style.transform = "scale(1.05)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 2px 10px rgba(0, 255, 136, 0.3)";
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              <Zap className="w-5 h-5" />
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSave = async () => {
    if (!user) {
      showError('Authentication Required', 'Please sign in to update your profile');
      return;
    }

    setLoading(true);
    try {
      // Update user profile in database
      await profilesService.updateUserProfile(user.id, {
        username: formData.displayName,
        displayName: formData.displayName,
        email: formData.email,
      });

      // Reload the profile data to show updated information
      await loadUserProfile();

      setEditing(false);
      showSuccess('Profile Updated', 'Profile updated successfully!');
    } catch (error) {
      console.error("Failed to update profile:", error);
      showError('Update Failed', 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative w-full min-h-screen px-4 py-8 mx-auto sm:px-6 lg:px-8"
      style={{ backgroundColor: "#0B0B0B" }}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.08,
          }}
        ></div>
        <div
          className="absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float"
          style={{
            background: "linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)",
            opacity: 0.06,
            animationDelay: "1s",
          }}
        ></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 mb-6 text-sm font-semibold transition-all duration-200 border rounded-lg group"
            style={{
              color: "#83EFAA",
              borderColor: "rgba(0, 255, 136, 0.3)",
              backgroundColor: "rgba(0, 255, 136, 0.05)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.5)";
              e.currentTarget.style.backgroundColor = "rgba(0, 255, 136, 0.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(0, 255, 136, 0.3)";
              e.currentTarget.style.backgroundColor = "rgba(0, 255, 136, 0.05)";
            }}
          >
            <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
            Back to Home
          </Link>

          <div className="text-center">
            <h1 className="flex items-center justify-center gap-3 mb-4 text-3xl font-black text-transparent lg:text-4xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
              <User className="w-8 h-8" style={{ color: "#83EFAA" }} />
              Edit Profile
            </h1>
            <p className="max-w-xl mx-auto text-lg text-gray-300">
              Customize your profile information and preferences
            </p>
          </div>
        </div>

        {/* Profile Form */}
        <Card className="mb-8 overflow-hidden border rounded-2xl">
          <CardContent className="p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div
                  className="flex items-center justify-center w-12 h-12 rounded-xl"
                  style={{
                    background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                  }}
                >
                  <User className="w-6 h-6 text-black" />
                </div>
                <div>
                  <h2
                    className="text-xl font-bold"
                    style={{ color: "#83EFAA" }}
                  >
                    Profile Information
                  </h2>
                  <p className="text-sm text-gray-300">
                    Update your personal information and bio
                  </p>
                </div>
              </div>
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center px-4 py-2 font-semibold transition-all duration-200 border rounded-lg"
                  style={{
                    color: "#83EFAA",
                    borderColor: "rgba(0, 255, 136, 0.3)",
                    backgroundColor: "rgba(0, 255, 136, 0.05)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(0, 255, 136, 0.5)";
                    e.currentTarget.style.backgroundColor =
                      "rgba(0, 255, 136, 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor =
                      "rgba(0, 255, 136, 0.3)";
                    e.currentTarget.style.backgroundColor =
                      "rgba(0, 255, 136, 0.05)";
                  }}
                >
                  <Edit3 className="w-4 h-4 mr-2" />
                  Edit
                </button>
              )}
            </div>
            <div className="space-y-6">
              <div>
                <label
                  className="flex items-center gap-2 mb-2 text-sm font-bold"
                  style={{ color: "#83EFAA" }}
                >
                  <User className="w-4 h-4" /> Display Name *
                </label>
                {editing ? (
                  <Input
                    value={formData.displayName}
                    onChange={(e) =>
                      setFormData({ ...formData, displayName: e.target.value })
                    }
                    placeholder="Enter your display name"
                    className="bg-gray-700/80 text-white placeholder-gray-400 transition-all duration-300"
                    style={{
                      borderColor: "rgba(0, 255, 136, 0.3)",
                    }}
                  />
                ) : (
                  <div className="p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white">
                    {formData.displayName}
                  </div>
                )}
              </div>

              <div>
                <label
                  className="flex items-center gap-2 mb-2 text-sm font-bold"
                  style={{ color: "#83EFAA" }}
                >
                  <Mail className="w-4 h-4" /> Email Address *
                </label>
                {editing ? (
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="Enter your email"
                      className="bg-gray-700/80 text-white placeholder-gray-400 pl-10 transition-all duration-300"
                      style={{
                        borderColor: "rgba(0, 255, 136, 0.3)",
                      }}
                    />
                  </div>
                ) : (
                  <div className="p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-400" />
                    {formData.email}
                  </div>
                )}
              </div>

              <div>
                <label
                  className="flex items-center gap-2 mb-2 text-sm font-bold"
                  style={{ color: "#83EFAA" }}
                >
                  <Star className="w-4 h-4" /> Bio
                </label>
                {editing ? (
                  <textarea
                    value={formData.bio}
                    onChange={(e) =>
                      setFormData({ ...formData, bio: e.target.value })
                    }
                    placeholder="Tell us about yourself..."
                    rows={4}
                    className="w-full p-3 bg-gray-700/80 border border-gray-600 rounded-lg text-white placeholder-gray-400 resize-none transition-all duration-300"
                    style={{
                      borderColor: "rgba(0, 255, 136, 0.3)",
                    }}
                  />
                ) : (
                  <div className="p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white">
                    {formData.bio}
                  </div>
                )}
              </div>

              {editing && (
                <div className="flex gap-4 pt-4">
                  <button
                    onClick={() => setEditing(false)}
                    className="flex-1 px-4 py-3 font-semibold transition-all duration-200 border rounded-lg"
                    style={{
                      color: "#d1d5db",
                      borderColor: "rgba(60, 60, 60, 0.5)",
                      backgroundColor: "rgba(17, 17, 17, 0.8)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = "#83EFAA";
                      e.currentTarget.style.borderColor =
                        "rgba(0, 255, 136, 0.5)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = "#d1d5db";
                      e.currentTarget.style.borderColor =
                        "rgba(60, 60, 60, 0.5)";
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={loading}
                    className="flex items-center justify-center flex-1 px-4 py-3 font-semibold transition-all duration-200 rounded-lg"
                    style={{
                      background: loading
                        ? "rgba(0, 255, 136, 0.5)"
                        : "linear-gradient(135deg, #83EFAA, #83EFAA)",
                      color: "#000",
                      boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                      cursor: loading ? "not-allowed" : "pointer",
                    }}
                    onMouseEnter={(e) => {
                      if (!loading) {
                        e.currentTarget.style.boxShadow =
                          "0 4px 20px rgba(0, 255, 136, 0.5)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow =
                        "0 2px 10px rgba(0, 255, 136, 0.3)";
                    }}
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 mr-2 border-2 border-black rounded-full animate-spin border-t-transparent"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5 mr-2" />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Profile Preview */}
        <Card className="mb-8 overflow-hidden border rounded-2xl">
          <CardContent className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div
                className="flex items-center justify-center w-12 h-12 rounded-xl"
                style={{
                  background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                }}
              >
                <Star className="w-6 h-6 text-black" />
              </div>
              <div>
                <h2 className="text-xl font-bold" style={{ color: "#83EFAA" }}>
                  Profile Preview
                </h2>
                <p className="text-sm text-gray-300">
                  How your profile appears to others
                </p>
              </div>
            </div>

            <div className="text-center">
              <div
                className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                }}
              >
                <User className="h-10 w-10 text-black" />
              </div>
              <h4 className="text-xl font-bold text-white mb-1">
                {formData.displayName}
              </h4>
              <p className="text-gray-400 text-sm mb-3">{formData.email}</p>
              <p className="text-gray-300 text-sm leading-relaxed">
                {formData.bio}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="mb-8 overflow-hidden border rounded-2xl">
          <CardContent className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div
                className="flex items-center justify-center w-12 h-12 rounded-xl"
                style={{
                  background: "linear-gradient(135deg, #83EFAA, #83EFAA)",
                }}
              >
                <Award className="w-6 h-6 text-black" />
              </div>
              <div>
                <h2 className="text-xl font-bold" style={{ color: "#83EFAA" }}>
                  Quick Stats
                </h2>
                <p className="text-sm text-gray-300">
                  Your account information
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div
                className="flex items-center justify-between p-3 border rounded-lg"
                style={{ borderColor: "rgba(0, 255, 136, 0.1)" }}
              >
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4" style={{ color: "#83EFAA" }} />
                  <span className="text-gray-300">Role</span>
                </div>
                <span
                  className="px-3 py-1 rounded-full text-xs font-bold"
                  style={{
                    background: "rgba(0, 255, 136, 0.1)",
                    color: "#83EFAA",
                    border: "1px solid rgba(0, 255, 136, 0.3)",
                  }}
                >
                  {user?.clerkRole?.replace("_", " ")}
                </span>
              </div>
              <div
                className="flex items-center justify-between p-3 border rounded-lg"
                style={{ borderColor: "rgba(0, 255, 136, 0.1)" }}
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" style={{ color: "#83EFAA" }} />
                  <span className="text-gray-300">Member Since</span>
                </div>
                <span className="text-white font-bold">Beta User</span>
              </div>
              <div
                className="flex items-center justify-between p-3 border rounded-lg"
                style={{ borderColor: "rgba(0, 255, 136, 0.1)" }}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle
                    className="w-4 h-4"
                    style={{ color: "#83EFAA" }}
                  />
                  <span className="text-gray-300">Status</span>
                </div>
                <span className="text-white font-bold">Active</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
