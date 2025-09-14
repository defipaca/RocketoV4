import { profilesService } from "@rocketo/data";
import type { CreateStartupProfileInput, StartupProfile } from "@rocketo/domain";
import { Button, Card, CardContent, CardHeader, Input } from "@rocketo/ui";
import {
  ArrowLeft,
  Building,
  FileText,
  Globe,
  Image,
} from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { storageService } from "@rocketo/services";

export function EditStartupProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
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
          navigate("/startup/profile/create");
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

      // Update profile using the same create function (it should handle updates)
      await profilesService.requestStartupVerification({ ...formData, logoUrl }, user.id);
      
      // Redirect back to dashboard
      navigate("/startup");
    } catch (error: any) {
      console.error("Failed to update startup profile:", error);
      alert(error.message || "Failed to update startup profile");
    } finally {
      setSaving(false);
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
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <Button
          variant="outline"
          onClick={() => navigate("/startup")}
          className="mb-6 text-white border-white hover:bg-gray-800"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <h1 className="text-3xl font-bold text-white mb-2">
          Edit Project Profile
        </h1>
        <p className="text-gray-300">
          Update your project information
        </p>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold text-white">
            Project Information
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Company Name */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-white mb-2"
              >
                <Building className="h-4 w-4 inline mr-2" />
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
                <p className="text-red-400 text-sm mt-1">{errors.name}</p>
              )}
            </div>

            {/* Website */}
            <div>
              <label
                htmlFor="website"
                className="block text-sm font-medium text-white mb-2"
              >
                <Globe className="h-4 w-4 inline mr-2" />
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
                <p className="text-red-400 text-sm mt-1">{errors.website}</p>
              )}
            </div>

            {/* Logo */}
            <div>
              <label htmlFor="logoFile" className="block text-sm font-medium text-white mb-2">
                <Image className="h-4 w-4 inline mr-2" />
                Logo
              </label>
              {startup?.logoUrl && (
                <div className="mb-3">
                  <img
                    src={startup.logoUrl}
                    alt="Current logo"
                    className="w-16 h-16 object-cover rounded-lg border border-gray-600"
                  />
                  <p className="text-gray-400 text-sm mt-1">Current logo</p>
                </div>
              )}
              <input
                id="logoFile"
                type="file"
                accept="image/*"
                onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                className="w-full px-3 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="text-gray-400 text-sm mt-1">Upload new logo to replace current one</p>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-white mb-2"
              >
                <FileText className="h-4 w-4 inline mr-2" />
                Company Description
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => updateFormData("description", e.target.value)}
                placeholder="Tell us about your company, what you do, and your mission..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 resize-none"
              />
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/startup")}
                className="flex-1 text-white border-white"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={saving}
                className="flex-1 text-white border-white"
              >
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}