import type { ProofType } from "@rocketo/domain";
import { storageService } from "@rocketo/services";
import { Image, Link, Type, Upload, X } from "lucide-react";
import React, { useRef, useState } from "react";
import { Button } from "./Button";
import { Input, Textarea } from "./Input";
import { Modal } from "./Modal";

export interface ProofUploaderProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (proof: {
    url?: string;
    text?: string;
    email?: string;
  }) => Promise<void>;
  proofType?: ProofType;
  taskTitle: string;
  collectEmail?: boolean;
  emailPurpose?: string;
  onError?: (message: string) => void;
}

export function ProofUploader({
  isOpen,
  onClose,
  onSubmit,
  proofType,
  taskTitle,
  collectEmail = false,
  emailPurpose,
  onError,
}: ProofUploaderProps) {
  const [proofUrl, setProofUrl] = useState("");
  const [proofText, setProofText] = useState("");
  const [participantEmail, setParticipantEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        if (onError) {
          onError("Please select an image file (PNG, JPG, GIF, etc.)");
        } else {
          alert("Please select an image file (PNG, JPG, GIF, etc.)");
        }
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        if (onError) {
          onError("File size must be less than 10MB");
        } else {
          alert("File size must be less than 10MB");
        }
        return;
      }

      setSelectedFile(file);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setUploadedImageUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let finalProofUrl = proofUrl || uploadedImageUrl;

      // Upload file if one is selected and not already uploaded
      if (selectedFile && !uploadedImageUrl) {
        const timestamp = Date.now();

        // Sanitize filename - remove spaces, special characters, and encode properly
        const sanitizedName = selectedFile.name
          .normalize("NFD") // Normalize unicode characters
          .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
          .replace(/[^a-zA-Z0-9.-]/g, "_") // Replace special chars and spaces with underscore
          .replace(/_{2,}/g, "_") // Replace multiple underscores with single
          .replace(/^_+|_+$/g, "") // Remove leading/trailing underscores
          .substring(0, 100); // Limit filename length

        const fileName = `proof_${timestamp}_${sanitizedName}`;
        const filePath = fileName; // Don't add quest-proofs prefix here, storage service handles bucket

        console.log("Uploading screenshot proof:", {
          originalName: selectedFile.name,
          sanitizedName,
          fileName,
          filePath,
        });
        finalProofUrl = await storageService.uploadFile(selectedFile, filePath);
        setUploadedImageUrl(finalProofUrl);
        console.log("Screenshot uploaded successfully:", finalProofUrl);
      }

      await onSubmit({
        url: finalProofUrl || undefined,
        text: proofText || undefined,
        email: collectEmail ? participantEmail : undefined,
      });

      // Reset form
      setProofUrl("");
      setProofText("");
      setParticipantEmail("");
      setSelectedFile(null);
      setUploadedImageUrl("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onClose();
    } catch (error) {
      console.error("Failed to submit proof:", error);

      // Provide more specific error messages
      let errorMessage = "Failed to submit proof. Please try again.";
      if (error instanceof Error) {
        if (error.message.includes("Invalid key")) {
          errorMessage =
            "File upload failed due to invalid filename. Please rename your file and try again.";
        } else if (error.message.includes("too large")) {
          errorMessage =
            "File is too large. Please use a file smaller than 10MB.";
        } else if (
          error.message.includes("network") ||
          error.message.includes("fetch")
        ) {
          errorMessage =
            "Network error. Please check your connection and try again.";
        } else if (error.message.includes("unauthorized")) {
          errorMessage =
            "Authentication error. Please refresh the page and try again.";
        }
      }

      if (onError) {
        onError(errorMessage);
      } else {
        alert(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const getProofTypeIcon = () => {
    switch (proofType) {
      case "link":
        return <Link className="h-5 w-5" />;
      case "text":
        return <Type className="h-5 w-5" />;
      case "screenshot":
        return <Upload className="h-5 w-5" />;
      default:
        return <Upload className="h-5 w-5" />;
    }
  };

  const getProofTypeLabel = () => {
    switch (proofType) {
      case "link":
        return "Link Proof";
      case "text":
        return "Text Proof";
      case "screenshot":
        return "Screenshot Proof";
      default:
        return "Submit Proof";
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Submit ${getProofTypeLabel()}`}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
          {getProofTypeIcon()}
          <div>
            <h4 className="font-medium text-gray-900">{taskTitle}</h4>
            <p className="text-sm text-gray-600">
              {proofType
                ? `Submit your ${proofType} proof to complete this task`
                : "Submit proof using any of the methods below to complete this task"}
            </p>
          </div>
        </div>

        {!proofType && (
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-700 mb-2">
              <strong>Choose your proof method:</strong>
            </p>
            <ul className="text-xs text-gray-600 space-y-1">
              <li>
                • <strong>Screenshot:</strong> Upload an image showing your
                completed work
              </li>
              <li>
                • <strong>Link:</strong> Provide a URL to your completed work
              </li>
              <li>
                • <strong>Description:</strong> Write details about what you
                completed
              </li>
            </ul>
          </div>
        )}

        {/* Show URL input for link proof type or when no specific type is set */}
        {(!proofType || proofType === "link") && (
          <Input
            label="Proof URL"
            type="url"
            value={proofUrl}
            onChange={(e) => setProofUrl(e.target.value)}
            placeholder="https://example.com/proof"
            helperText="Provide a link to your completed work"
          />
        )}

        {/* Show text input for text proof type or when no specific type is set */}
        {(!proofType || proofType === "text") && (
          <Textarea
            label="Proof Description"
            value={proofText}
            onChange={(e) => setProofText(e.target.value)}
            placeholder="Describe what you completed..."
            rows={4}
            helperText="Provide details about your completed work"
          />
        )}

        {/* Show screenshot upload for screenshot proof type or when no specific type is set */}
        {(!proofType || proofType === "screenshot") && (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Screenshot Proof
            </label>

            {/* File Upload Area */}
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />

              {!selectedFile && !uploadedImageUrl ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
                >
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 mb-1">
                    Click to upload screenshot
                  </p>
                  <p className="text-xs text-gray-500">
                    PNG, JPG, GIF up to 10MB
                  </p>
                </div>
              ) : (
                <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Image className="h-5 w-5 text-blue-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {selectedFile?.name || "Uploaded screenshot"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {selectedFile
                            ? `${(selectedFile.size / 1024 / 1024).toFixed(
                                2
                              )} MB`
                            : "Ready to submit"}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {uploadedImageUrl && (
                    <div className="mt-3">
                      <img
                        src={uploadedImageUrl}
                        alt="Uploaded proof"
                        className="max-w-full h-auto rounded border max-h-40 object-contain"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            <p className="text-xs text-gray-500">
              Upload a screenshot showing your completed task
            </p>
          </div>
        )}

        {collectEmail && (
          <Input
            label="Email Address"
            type="email"
            value={participantEmail}
            onChange={(e) => setParticipantEmail(e.target.value)}
            placeholder="your@email.com"
            helperText={
              emailPurpose || "We'll use this to deliver your custom reward"
            }
            required
          />
        )}

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="flex-1 py-3 font-medium border-gray-600 text-gray-300 hover:bg-gray-700 hover:border-gray-500"
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={loading}
            disabled={
              (!proofUrl && !proofText && !selectedFile && !uploadedImageUrl) ||
              (collectEmail && !participantEmail)
            }
            className="flex-1 py-3 font-medium bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading && selectedFile && !uploadedImageUrl
              ? "Uploading..."
              : "Submit Proof"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
