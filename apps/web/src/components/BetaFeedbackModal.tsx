import { betaFeedbackService, useAnalytics } from "@rocketo/data";
import { Button, Input, Textarea, useNotificationContext } from "@rocketo/ui";
import { MessageSquare, Star, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

interface BetaFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  context?: string; // Where the feedback is coming from
}

export function BetaFeedbackModal({
  isOpen,
  onClose,
  context = "general",
}: BetaFeedbackModalProps) {
  const { user } = useAuth();
  const { showError } = useNotificationContext();
  const [feedback, setFeedback] = useState("");
  const [email, setEmail] = useState("");
  const [feedbackType, setFeedbackType] = useState<
    "bug" | "feature_request" | "general"
  >("general");
  const [rating, setRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const { trackBetaFeedback } = useAnalytics();

  // Reset form function
  const resetForm = () => {
    setFeedback("");
    setEmail("");
    setFeedbackType("general");
    setRating(0);
    setSubmitted(false);
  };

  // Reset form when modal is closed
  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim()) return;

    setIsSubmitting(true);
    try {
      // Save to database using the real service
      await betaFeedbackService.createFeedback({
        userId: user?.id,
        email: email || undefined,
        type: feedbackType === "feature_request" ? "feature" : feedbackType,
        title: `${
          feedbackType === "bug"
            ? "Bug Report"
            : feedbackType === "feature_request"
            ? "Feature Request"
            : "General Feedback"
        }`,
        description: feedback,
        rating: rating || undefined,
      });

      // Also track analytics
      await trackBetaFeedback(feedbackType, feedback, rating);

      // Track the context for follow-up
      await trackBetaFeedback(
        "general",
        JSON.stringify({
          feedback,
          email,
          context,
          rating,
          timestamp: new Date().toISOString(),
          page_url: window.location.href,
        })
      );

      setSubmitted(true);
      setTimeout(() => {
        onClose();
        setSubmitted(false);
        setFeedback("");
        setEmail("");
        setRating(0);
      }, 2000);
    } catch (error) {
      console.error("Failed to submit feedback:", error);
      showError(
        "Submission Failed",
        "Failed to submit feedback. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-xl max-w-md w-full p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <MessageSquare className="h-6 w-6 text-emerald-400" />
            <h3 className="text-lg font-bold text-white">Beta Feedback</h3>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-4">🙏</div>
            <h4 className="text-xl font-bold text-white mb-2">Thank you!</h4>
            <p className="text-gray-300 mb-4">
              Your feedback helps us build a better product.
            </p>
            <div className="flex gap-3 justify-center">
              <Button
                onClick={handleClose}
                className="text-white font-medium px-6 py-2 rounded-lg transition-all duration-200"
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
                Close
              </Button>
              <Button
                onClick={() => {
                  resetForm();
                  setSubmitted(false);
                }}
                variant="outline"
                className="text-emerald-400 border-emerald-500 hover:text-white hover:border-emerald-400 hover:bg-emerald-500/10"
              >
                Submit Another
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Feedback Type */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                What kind of feedback is this?
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "bug", label: "🐛 Bug", color: "red" },
                  {
                    value: "feature_request",
                    label: "💡 Feature",
                    color: "blue",
                  },
                  { value: "general", label: "💭 General", color: "emerald" },
                ].map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setFeedbackType(type.value as any)}
                    className={`p-2 rounded-lg text-xs font-medium transition-all ${
                      feedbackType === type.value
                        ? type.value === "general"
                          ? "bg-emerald-900/30 border-emerald-500 text-emerald-300 border"
                          : type.value === "bug"
                          ? "bg-red-900/30 border-red-500 text-red-300 border"
                          : "bg-blue-900/30 border-blue-500 text-blue-300 border"
                        : "bg-gray-700/50 border border-gray-600 text-gray-300 hover:border-gray-500"
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                How would you rate your experience? (optional)
              </label>
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="transition-colors hover:scale-110 transform"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= rating
                            ? "text-yellow-400 fill-current"
                            : "text-gray-500 hover:text-yellow-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                {rating > 0 && (
                  <button
                    type="button"
                    onClick={() => setRating(0)}
                    className="text-sm text-gray-400 hover:text-gray-300 ml-2"
                  >
                    Clear
                  </button>
                )}
                {rating > 0 && (
                  <span className="text-sm text-gray-300 ml-2">{rating}/5</span>
                )}
              </div>
            </div>

            {/* Feedback Text */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Your feedback *
              </label>
              <Textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Tell us what you think, what's broken, or what you'd like to see..."
                rows={4}
                className="w-full bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email (optional - for follow-up)
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!feedback.trim() || isSubmitting}
                className="flex-1 text-white font-medium transition-all duration-200"
                style={{
                  background:
                    "linear-gradient(135deg, #83EFAA 0%, #83EFAA 50%, #83EFAA 100%)",
                  boxShadow: "0 2px 10px rgba(0, 255, 136, 0.3)",
                }}
                onMouseEnter={(e) => {
                  if (!e.currentTarget.disabled) {
                    e.currentTarget.style.boxShadow =
                      "0 4px 20px rgba(0, 255, 136, 0.5)";
                    e.currentTarget.style.transform = "translateY(-1px)";
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 2px 10px rgba(0, 255, 136, 0.3)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                {isSubmitting ? "Sending..." : "Send Feedback"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
