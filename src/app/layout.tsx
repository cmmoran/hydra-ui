import type { ReactNode } from "react";
import "./globals.css";
import { EscapeCancelPrompt } from "@/components/EscapeCancelPrompt";
import { PendingChangesProvider } from "@/components/PendingChangesProvider";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata = {
  title: "Hydra Control Plane",
  description: "Admin UI for Ory Hydra",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg text-text">
        <PendingChangesProvider>
          <EscapeCancelPrompt />
          <div className="max-w-6xl mx-auto px-6 py-10">
            <header className="mb-8 flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-border bg-surface p-6 shadow-card">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-muted">
                  Ory Hydra
                </p>
                <h1 className="text-3xl font-semibold tracking-tight">
                  Hydra Control Plane
                </h1>
                <p className="text-sm text-muted">
                  Admin and Public API management UI (server-side only).
                </p>
              </div>
              <ThemeToggle />
            </header>
            {children}
          </div>
        </PendingChangesProvider>
      </body>
    </html>
  );
}
