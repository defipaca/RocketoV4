/** @format */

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
        className="fixed z-40 flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-3 text-gray-600 transition-all duration-300 transform rounded-full shadow-lg bottom-4 sm:bottom-6 right-4 sm:right-6 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 hover:shadow-xl hover:scale-110 group max-w-[calc(100vw-2rem)] sm:max-w-none"
        style={{
          background:
            "linear-gradient(135deg, #83EFAA 0%, #00ffaa 50%, #00ff55 100%)",
          boxShadow: "0 4px 20px rgba(0, 255, 136, 0.3)",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = "0 6px 25px rgba(0, 255, 136, 0.5)";
          e.currentTarget.style.transform = "translateY(-2px) scale(1.05)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = "0 4px 20px rgba(0, 255, 136, 0.3)";
          e.currentTarget.style.transform = "translateY(0) scale(1)";
        }}
        title="Share Beta Feedback"
      >
        <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:rotate-12" />
        <span className="text-xs sm:text-sm font-medium hidden sm:inline">Share Feedback</span>
        <span className="text-xs font-medium sm:hidden">Feedback</span>
        <div className="absolute w-3 h-3 rounded-full -top-2 -left-2 bg-emerald-400 animate-pulse"></div>
      </button>

      <BetaFeedbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        context={context}
      />
    </>
  );
}
