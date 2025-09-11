import { useAnalytics } from "@rocketo/data";
import { Button, Input, Textarea } from "@rocketo/ui";
import { MessageSquare, X } from "lucide-react";
import { useState } from "react";

interface BetaFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  context?: string; // Where the feedback is coming from
}

export function BetaFeedbackModal({ isOpen, onClose, context = "general" }: BetaFeedbackModalProps) {
  const [feedback, setFeedback] = useState("");
  const [email, setEmail] = useState("");
  const [feedbackType, setFeedbackType] = useState<"bug" | "feature_request" | "general">("general");
  const [rating, setRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const { trackBetaFeedback } = useAnalytics();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim()) return;

    setIsSubmitting(true);
    try {
      await trackBetaFeedback(feedbackType, feedback, rating);
      
      // Also track the context and email for follow-up
      await trackBetaFeedback('feedback_with_context', JSON.stringify({
        feedback,
        email,
        context,
        rating,
        timestamp: new Date().toISOString(),
        page_url: window.location.href
      }));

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
            <MessageSquare className="h-6 w-6 text-blue-400" />
            <h3 className="text-lg font-bold text-white">Beta Feedback</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-4">🙏</div>
            <h4 className="text-xl font-bold text-white mb-2">Thank you!</h4>
            <p className="text-gray-300">Your feedback helps us build a better product.</p>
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
                  { value: "feature_request", label: "💡 Feature", color: "blue" },
                  { value: "general", label: "💭 General", color: "emerald" }
                ].map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setFeedbackType(type.value as any)}
                    className={`p-2 rounded-lg text-xs font-medium transition-all ${
                      feedbackType === type.value
                        ? `bg-${type.color}-900/30 border-${type.color}-500 text-${type.color}-300 border`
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
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-2xl transition-colors ${
                      star <= rating ? "text-yellow-400" : "text-gray-600 hover:text-yellow-500"
                    }`}
                  >
                    ⭐
                  </button>
                ))}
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
                className="flex-1 bg-blue-600 hover:bg-blue-500"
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

