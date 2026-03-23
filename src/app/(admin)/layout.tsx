import type { ReactNode } from "react";
import Link from "next/link";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-6">
      <nav className="flex flex-wrap gap-3 rounded-xl border border-border bg-surface p-3 text-sm shadow-card">
        <Link
          href="/clients"
          className="rounded-full border border-border px-4 py-2 text-muted transition hover:text-text"
        >
          Clients
        </Link>
        <Link
          href="/keys"
          className="rounded-full border border-border px-4 py-2 text-muted transition hover:text-text"
        >
          Keys
        </Link>
        <Link
          href="/system"
          className="rounded-full border border-border px-4 py-2 text-muted transition hover:text-text"
        >
          System
        </Link>
      </nav>
      {children}
    </div>
  );
}
