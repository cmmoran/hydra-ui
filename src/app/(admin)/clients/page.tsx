import Link from "next/link";
import { ClientsTable } from "@/components/ClientsTable";
import { createAdminClient } from "@/lib/hydra/adminClient";
import { loadHydraConfigFromEnv } from "@/lib/hydra/config";
import { mapHydraError } from "@/lib/hydra/errors";

export default async function ClientsPage() {
  const config = loadHydraConfigFromEnv();
  const admin = createAdminClient(config);

  try {
    const clients = await admin.listClients({ pageSize: 50 });

    return (
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">OAuth2 Clients</h2>
          <Link
            href="/clients/new"
            className="rounded-full bg-accent px-4 py-2 text-sm text-accent-text shadow-card"
          >
            New Client
          </Link>
        </div>
        <ClientsTable clients={clients} />
      </section>
    );
  } catch (error) {
    const uiError = mapHydraError(error as any);
    return (
      <section className="rounded-xl border border-border bg-surface p-4 shadow-card">
        <h2 className="text-lg font-semibold">Unable to load clients</h2>
        <p className="text-sm text-muted mt-2">{uiError.title}</p>
        <p className="text-xs text-muted">{uiError.detail}</p>
      </section>
    );
  }
}
