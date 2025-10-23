import React from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";

interface LayoutProps {
  isClerkConfigured: boolean;
  children: React.ReactNode;
}

export function Layout({ isClerkConfigured, children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col w-full max-w-full">
      <div className="sticky top-0 z-50">
        <Header isClerkConfigured={isClerkConfigured} />
      </div>
      <main className="flex-1 w-full max-w-full overflow-x-hidden">{children}</main>
      <Footer />
    </div>
  );
}
