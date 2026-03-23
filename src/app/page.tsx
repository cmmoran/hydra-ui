import Link from "next/link";

export default function HomePage() {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Overview</h2>
      <p className="text-sm text-muted">
        Choose a resource area to manage Hydra Admin and Public APIs.
      </p>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
          <h3 className="text-lg font-semibold">Admin</h3>
          <p className="text-sm text-muted">
            Manage clients, keys, sessions, tokens, and system metadata.
          </p>
          <div className="mt-3 flex gap-2 text-sm">
            <Link className="rounded-full border border-border px-3 py-1 text-muted hover:text-text" href="/clients">
              Clients
            </Link>
            <Link className="rounded-full border border-border px-3 py-1 text-muted hover:text-text" href="/keys">
              Keys
            </Link>
            <Link className="rounded-full border border-border px-3 py-1 text-muted hover:text-text" href="/system">
              System
            </Link>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
          <h3 className="text-lg font-semibold">Public</h3>
          <p className="text-sm text-muted">
            Read-only metadata endpoints for diagnostics.
          </p>
          <p className="text-sm text-muted mt-2">
            Public endpoints can be added under /public in the App Router.
          </p>
        </div>
      </div>
    </section>
  );
}
