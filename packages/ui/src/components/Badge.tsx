import React from "react";

export interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "error" | "info" | "dark";
  size?: "sm" | "md";
  className?: string;
}

export function Badge({
  children,
  variant = "default",
  size = "md",
  className = "",
}: BadgeProps) {
  const baseClasses = "inline-flex items-center font-semibold rounded-full backdrop-blur-sm border";

  const variantClasses = {
    default: "bg-gray-800/60 text-gray-200 border-gray-600/50",
    success: "bg-emerald-500/20 text-emerald-300 border-emerald-400/30 shadow-emerald-500/20",
    warning: "bg-amber-500/20 text-amber-300 border-amber-400/30 shadow-amber-500/20",
    error: "bg-red-500/20 text-red-300 border-red-400/30 shadow-red-500/20",
    info: "bg-cyan-500/20 text-cyan-300 border-cyan-400/30 shadow-cyan-500/20",
    dark: "bg-gray-800/80 text-gray-200 border-gray-600/50 shadow-lg",
  };

  const sizeClasses = {
    sm: "px-3 py-1 text-xs",
    md: "px-4 py-1.5 text-sm",
  };

  return (
    <span
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {children}
    </span>
  );
}
