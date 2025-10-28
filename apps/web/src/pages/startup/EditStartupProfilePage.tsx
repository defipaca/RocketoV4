/** @format */

import { profilesService } from "@rocketo/data";
import type {
  CreateStartupProfileInput,
  StartupProfile,
} from "@rocketo/domain";
import { storageService } from "@rocketo/services";
import { Input, useNotificationContext } from "@rocketo/ui";
import {
  ArrowLeft,
  Building,
  FileText,
  Globe,
  Image,
  Save,
  Trash2,
} from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function EditStartupProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotificationContext();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [startup, setStartup] = useState<StartupProfile | null>(null);
  const [formData, setFormData] = useState<CreateStartupProfileInput>({
    name: "",
    logoUrl: "",
    website: "https://www.",
    description: "",
  });
  const [errors, setErrors] = useState<Partial<CreateStartupProfileInput>>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);

  // Load existing profile
  React.useEffect(() => {
    const loadProfile = async () => {
      if (!user) return;

      setLoading(true);
      try {
        const profile = await profilesService.getStartupByOwner(user.id);
        if (profile) {
          setStartup(profile);
          setFormData({
            name: profile.name,
            logoUrl: profile.logoUrl || "",
            website: profile.website || "https://www.",
            description: profile.description || "",
          });
        } else {
          // No profile exists, redirect to create
          navigate("/startup/create");
        }
      } catch (error) {
        console.error("Failed to load profile:", error);
        navigate("/startup");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user, navigate]);

  const validateForm = (): boolean => {
    const newErrors: Partial<CreateStartupProfileInput> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Company name is required";
    }

    if (formData.website && !isValidUrl(formData.website)) {
      newErrors.website = "Please enter a valid URL";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !startup || !validateForm()) return;

    setSaving(true);
    try {
      let logoUrl = formData.logoUrl;
      if (logoFile) {
        const ext = logoFile.name.split(".").pop()?.toLowerCase() || "png";
        const path = `project-logos/${user.id}-${Date.now()}.${ext}`;
        logoUrl = await storageService.uploadFile(logoFile, path);
      }

      // Update profile using the updateStartupProfile method
      await profilesService.updateStartupProfile(startup.id, {
        ...formData,
        logoUrl,
      });

      // Redirect back to dashboard
      navigate("/startup");
    } catch (error: any) {
      console.error("Failed to update startup profile:", error);
      showError(
        "Update Failed",
        error.message || "Failed to update startup profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!user || !startup) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete your startup profile "${startup.name}"? This action cannot be undone.\n\nNote: You must delete all your quests first before deleting your profile.`
    );

    if (!confirmed) return;

    setDeleting(true);
    try {
      await profilesService.deleteStartupProfile(startup.id, user.id);

      // Show success message
      showSuccess(
        "Profile Deleted",
        "Startup profile deleted successfully! You can now create a new one."
      );

      // Redirect to create new profile
      navigate("/startup/create");
    } catch (error: any) {
      console.error("Failed to delete startup profile:", error);
      showError(
        "Delete Failed",
        error.message || "Failed to delete startup profile"
      );
    } finally {
      setDeleting(false);
    }
  };

  const updateFormData = (
    field: keyof CreateStartupProfileInput,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleWebsiteChange = (value: string) => {
    const prefix = "https://www.";

    // If user deletes the prefix, restore it
    if (!value.startsWith(prefix)) {
      // If user is trying to clear everything, keep the prefix
      if (value === "" || value === "https://" || value === "https://www") {
        setFormData((prev) => ({ ...prev, website: prefix }));
        return;
      }

      // If user pastes a full URL, use it as is
      if (value.startsWith("http://") || value.startsWith("https://")) {
        setFormData((prev) => ({ ...prev, website: value }));
        return;
      }

      // Otherwise, prepend the prefix
      setFormData((prev) => ({ ...prev, website: prefix + value }));
      return;
    }

    // Normal update if prefix is preserved
    setFormData((prev) => ({ ...prev, website: value }));
  };

  if (loading) {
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

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/startup")}
            className="inline-flex items-center px-4 py-2 mb-6 text-sm font-semibold transition-all duration-200 border rounded-lg"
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
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </button>
          <h1 className="mb-2 text-3xl font-bold text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text">
            Edit Project Profile
          </h1>
          <p className="text-gray-300">Update your project information</p>
        </div>

        {/* Form */}
        <div
          className="overflow-hidden border rounded-2xl"
          style={{
            background: "rgba(17, 17, 17, 0.8)",
            borderColor: "rgba(0, 255, 136, 0.2)",
            backdropFilter: "blur(10px)",
          }}
        >
          <div
            className="p-6 border-b"
            style={{ borderColor: "rgba(0, 255, 136, 0.1)" }}
          >
            <h2 className="text-xl font-semibold" style={{ color: "#83EFAA" }}>
              Project Information
            </h2>
          </div>
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Company Name */}
              <div>
                <label
                  htmlFor="name"
                  className="block mb-2 text-sm font-medium text-white"
                >
                  <Building className="inline w-4 h-4 mr-2" />
                  Company Name *
                </label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => updateFormData("name", e.target.value)}
                  placeholder="Enter your company name"
                  className={errors.name ? "border-red-500" : ""}
                  required
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-400">{errors.name}</p>
                )}
              </div>

              {/* Website */}
              <div>
                <label
                  htmlFor="website"
                  className="block mb-2 text-sm font-medium text-white"
                >
                  <Globe className="inline w-4 h-4 mr-2" />
                  Website
                </label>
                <Input
                  id="website"
                  type="url"
                  value={formData.website}
                  onChange={(e) => handleWebsiteChange(e.target.value)}
                  placeholder="yourcompany.com"
                  className={errors.website ? "border-red-500" : ""}
                />
                {errors.website && (
                  <p className="mt-1 text-sm text-red-400">{errors.website}</p>
                )}
              </div>

              {/* Logo */}
              <div>
                <label
                  htmlFor="logoFile"
                  className="block mb-2 text-sm font-medium text-white"
                >
                  <Image className="inline w-4 h-4 mr-2" />
                  Logo
                </label>
                {startup?.logoUrl && (
                  <div className="mb-3">
                    <img
                      src={startup.logoUrl}
                      alt="Current logo"
                      className="object-cover w-16 h-16 border border-gray-600 rounded-lg"
                    />
                    <p className="mt-1 text-sm text-gray-400">Current logo</p>
                  </div>
                )}
                <input
                  id="logoFile"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 text-white bg-gray-800 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="mt-1 text-sm text-gray-400">
                  Upload new logo to replace current one
                </p>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="description"
                  className="block mb-2 text-sm font-medium text-white"
                >
                  <FileText className="inline w-4 h-4 mr-2" />
                  Company Description
                </label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    updateFormData("description", e.target.value)
                  }
                  placeholder="Tell us about your company, what you do, and your mission..."
                  rows={4}
                  className="w-full px-3 py-2 text-white placeholder-gray-400 bg-gray-800 border border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => navigate("/startup")}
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
                    e.currentTarget.style.borderColor = "rgba(60, 60, 60, 0.5)";
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center flex-1 px-4 py-3 font-semibold transition-all duration-200 rounded-lg"
                  style={{
                    background: saving
                      ? "rgba(0, 255, 136, 0.5)"
                      : "linear-gradient(135deg, #83EFAA, #83EFAA)",
                    color: "#000",
                    boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                    cursor: saving ? "not-allowed" : "pointer",
                  }}
                  onMouseEnter={(e) => {
                    if (!saving) {
                      e.currentTarget.style.boxShadow =
                        "0 4px 20px rgba(0, 255, 136, 0.5)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow =
                      "0 2px 10px rgba(0, 255, 136, 0.3)";
                  }}
                >
                  {saving ? (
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
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex items-center justify-center px-4 py-3 font-semibold transition-all duration-200 border rounded-lg"
                  style={{
                    color: deleting ? "#9ca3af" : "#ef4444",
                    borderColor: deleting
                      ? "rgba(60, 60, 60, 0.5)"
                      : "rgba(239, 68, 68, 0.5)",
                    backgroundColor: deleting
                      ? "rgba(17, 17, 17, 0.8)"
                      : "rgba(239, 68, 68, 0.1)",
                    cursor: deleting ? "not-allowed" : "pointer",
                  }}
                  onMouseEnter={(e) => {
                    if (!deleting) {
                      e.currentTarget.style.color = "#dc2626";
                      e.currentTarget.style.borderColor =
                        "rgba(220, 38, 38, 0.7)";
                      e.currentTarget.style.backgroundColor =
                        "rgba(239, 68, 68, 0.2)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = deleting
                      ? "#9ca3af"
                      : "#ef4444";
                    e.currentTarget.style.borderColor = deleting
                      ? "rgba(60, 60, 60, 0.5)"
                      : "rgba(239, 68, 68, 0.5)";
                    e.currentTarget.style.backgroundColor = deleting
                      ? "rgba(17, 17, 17, 0.8)"
                      : "rgba(239, 68, 68, 0.1)";
                  }}
                >
                  {deleting ? (
                    <>
                      <div className="w-5 h-5 mr-2 border-2 border-red-400 rounded-full animate-spin border-t-transparent"></div>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-5 h-5 mr-2" />
                      Delete Profile
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
