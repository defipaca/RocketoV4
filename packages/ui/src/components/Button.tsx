import React from "react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  children,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses =
    "inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 touch-manipulation relative overflow-hidden group";

  const variantClasses = {
    primary:
      "bg-gradient-to-r from-primary-600 to-secondary-600 text-gray-800 hover:from-primary-500 hover:to-secondary-500 focus:ring-primary-400 disabled:from-gray-600 disabled:to-gray-600 shadow-lg hover:shadow-primary-500/25 hover:shadow-xl",
    secondary:
      "bg-gradient-to-r from-accent-600 to-primary-600 text-white hover:from-accent-500 hover:to-primary-500 focus:ring-accent-400 disabled:from-gray-600 disabled:to-gray-600 shadow-lg hover:shadow-accent-500/25 hover:shadow-xl",
    outline:
      "border-2 border-primary-400/50 text-primary-300 hover:bg-primary-500/10 hover:border-primary-400 focus:ring-primary-400 disabled:border-gray-600 disabled:text-gray-500 hover:shadow-primary-400/20",
    ghost:
      "text-gray-300 hover:bg-dark-hover hover:text-white focus:ring-primary-400 disabled:text-gray-500 hover:shadow-lg",
  };

  const sizeClasses = {
    sm: "px-4 py-2.5 text-xs min-h-[40px]",
    md: "px-6 py-3 text-sm min-h-[48px]",
    lg: "px-8 py-4 text-base min-h-[56px]",
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {/* Animated background shimmer effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />

      {loading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      <span className="relative z-10">{children}</span>
    </button>
  );
}
