import { profilesService } from "@rocketo/data";
import type { CreateStartupProfileInput } from "@rocketo/domain";
import { Button, Card, CardContent, CardHeader, Input } from "@rocketo/ui";
import {
  ArrowLeft,
  Building,
  CheckCircle,
  FileText,
  Globe,
  Image,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { storageService } from "@rocketo/services";
import React, { useState } from "react";


export function CreateStartupProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"form" | "success">("form");
  const [formData, setFormData] = useState<CreateStartupProfileInput>({
    name: "",
    logoUrl: "",
    website: "https://www.",
    description: "",
    industry: "",
  });
  const [errors, setErrors] = useState<Partial<CreateStartupProfileInput>>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [createdProfile, setCreatedProfile] = useState<any>(null);

  // Check for existing profile on mount
  React.useEffect(() => {
    const checkExistingProfile = async () => {
      if (!user) return;
      
      try {
        const existingProfile = await profilesService.getStartupByOwner(user.id);
        if (existingProfile) {
          console.log("User already has a profile, redirecting to dashboard");
          navigate("/startup");
          return;
        }
      } catch (error) {
        console.log("No existing profile found, allowing creation");
        // This is expected for new users
      }
    };

    checkExistingProfile();
  }, [user, navigate]);

  const validateForm = (): boolean => {
    const newErrors: Partial<CreateStartupProfileInput> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Project name is required";
    }

    if (!formData.industry) {
      newErrors.industry = "Please select an industry";
    }

    if (formData.website && !isValidUrl(formData.website)) {
      newErrors.website = "Please enter a valid URL";
    }

    if (formData.logoUrl && !isValidUrl(formData.logoUrl)) {
      newErrors.logoUrl = "Please enter a valid image URL";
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
    if (!user || !validateForm()) return;
  
    setLoading(true);
    try {
      let logoUrl = formData.logoUrl;
      if (logoFile) {
        console.log("Starting logo upload...", { fileName: logoFile.name, size: logoFile.size });
        const ext = logoFile.name.split(".").pop()?.toLowerCase() || "png";
        const path = `${user.id}-${Date.now()}.${ext}`;
        console.log("Upload path:", path);
        logoUrl = await storageService.uploadFile(logoFile, path);
        console.log("Upload successful, logo URL:", logoUrl);
      }
      
      const createdProfile = await profilesService.requestStartupVerification({ ...formData, logoUrl }, user.id);
      
      // Store the created profile to pass to dashboard
      setCreatedProfile(createdProfile);
      setStep("success");
    } catch (error: any) {
      console.error("Failed to create profile:", error);
      
      // Show error notification instead of alert
      const notification = document.createElement('div');
      notification.className = 'fixed top-4 right-4 bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 max-w-md';
      notification.innerHTML = `
        <div class="flex items-center gap-2">
          <span class="text-lg">⚠️</span>
          <span>Failed to create profile: ${error.message || "Unknown error"}</span>
        </div>
      `;
      document.body.appendChild(notification);
      
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 5000);
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (
    field: keyof CreateStartupProfileInput,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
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

  const handleBack = () => {
    navigate("/startup");
  };

  const handleContinue = () => {
    navigate("/startup", { 
      state: { createdProfile } 
    });
  };

  if (step === "success") {
    return (
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-900 min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-4">
            Project Profile Created Successfully!
          </h1>
          <p className="text-gray-300 mb-8 max-w-lg mx-auto">
            Your project profile has been created and verified! You can now start creating quests to engage with the community.
          </p>
          <div className="space-y-4">
            <Button size="lg" onClick={handleContinue}>
              Go to Dashboard
            </Button>
            <div className="text-sm text-gray-400">
              Ready to create your first quest?
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <Button
          variant="outline"
          onClick={handleBack}
          className="mb-6 text-white border-white hover:bg-gray-800"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <h1 className="text-3xl font-bold text-white mb-2">
          Create Project Profile
        </h1>
        <p className="text-gray-300">
          Tell us about your project to get verified and start creating
          campaigns
        </p>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold text-white">
            Project Information
          </h2>
          <p className="text-gray-300 text-sm">
            All fields marked with * are required. This information will be
            reviewed by our team.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Project Name */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-white mb-2"
              >
                <Building className="h-4 w-4 inline mr-2" />
                Project Name *
              </label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => updateFormData("name", e.target.value)}
                placeholder="Enter your project name"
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
              <p className="text-gray-400 text-sm mt-1">
                Your company website helps us verify your business
              </p>
            </div>

            {/* Industry */}
            <div>
              <label
                htmlFor="industry"
                className="block text-sm font-medium text-white mb-2"
              >
                <Building className="h-4 w-4 inline mr-2" />
                Industry *
              </label>
              <select
                id="industry"
                value={formData.industry}
                onChange={(e) => updateFormData("industry", e.target.value)}
                className="w-full px-3 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select your industry</option>
                <option value="Technology">Technology</option>
                <option value="Fintech">Fintech</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Education">Education</option>
                <option value="E-commerce">E-commerce</option>
                <option value="SaaS">SaaS</option>
                <option value="AI/ML">AI/ML</option>
                <option value="Blockchain/Crypto">Blockchain/Crypto</option>
                <option value="Gaming">Gaming</option>
                <option value="Social Media">Social Media</option>
                <option value="Real Estate">Real Estate</option>
                <option value="Food & Beverage">Food & Beverage</option>
                <option value="Fashion">Fashion</option>
                <option value="Travel">Travel</option>
                <option value="Transportation">Transportation</option>
                <option value="Energy">Energy</option>
                <option value="Manufacturing">Manufacturing</option>
                <option value="Media & Entertainment">Media & Entertainment</option>
                <option value="Non-profit">Non-profit</option>
                <option value="Other">Other</option>
              </select>
              {errors.industry && (
                <p className="text-red-400 text-sm mt-1">{errors.industry}</p>
              )}
              <p className="text-gray-400 text-sm mt-1">
                This helps users discover projects in their area of interest
              </p>
            </div>

            {/* Logo URL */}
            <div>
              <label htmlFor="logoFile" className="block text-sm font-medium text-white mb-2">
                <Image className="h-4 w-4 inline mr-2" />
                Logo
              </label>
              <input
                id="logoFile"
                type="file"
                accept="image/*"
                onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                className="w-full px-3 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="text-gray-400 text-sm mt-1">Upload your project logo (PNG/JPG/SVG, max 5MB)</p>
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
              <p className="text-gray-400 text-sm mt-1">
                Help the community understand what your company does
              </p>
            </div>

            {/* Review Notice */}
            <div className="bg-emerald-900/30 border border-emerald-700 rounded-lg p-4">
              <h3 className="text-emerald-200 font-medium mb-2">Beta Fast-Track</h3>
              <ul className="text-emerald-300 text-sm space-y-1">
                <li>• Your project profile is auto-verified in beta</li>
                <li>• You can create quests immediately</li>
              </ul>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                className="flex-1 text-white border-white"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={loading}
                className="flex-1 text-white border-white"
              >
                Submit for Review
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
