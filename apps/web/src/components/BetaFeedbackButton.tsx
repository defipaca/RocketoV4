import { MessageSquare } from "lucide-react";
import { useState } from "react";
import { BetaFeedbackModal } from "./BetaFeedbackModal";

interface BetaFeedbackButtonProps {
  context?: string;
}

export function BetaFeedbackButton({ context }: BetaFeedbackButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 group flex items-center gap-2"
        title="Share Beta Feedback"
      >
        <MessageSquare className="h-5 w-5 group-hover:rotate-12 transition-transform duration-300" />
        <span className="text-sm font-medium">Share Feedback</span>
        <div className="absolute -top-2 -left-2 w-3 h-3 bg-orange-500 rounded-full animate-pulse"></div>
      </button>

      <BetaFeedbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        context={context}
      />
    </>
  );
}
