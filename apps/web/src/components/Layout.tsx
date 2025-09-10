import React from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";

interface LayoutProps {
  isClerkConfigured: boolean;
  children: React.ReactNode;
}

export function Layout({ isClerkConfigured, children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header isClerkConfigured={isClerkConfigured} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
