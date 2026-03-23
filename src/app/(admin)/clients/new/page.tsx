import Link from "next/link";
import { ClientForm } from "@/components/ClientForm";
import { loadHydraConfigFromEnv } from "@/lib/hydra/config";
import { buildOidcHints } from "@/lib/hydra/oidcFallbacks";
import { createPublicClient } from "@/lib/hydra/publicClient";
import { createClientAction } from "../actions";

export default async function NewClientPage() {
  const config = loadHydraConfigFromEnv();
  const publicClient = createPublicClient(config);
  let oidcHints = buildOidcHints();

  try {
    const discovery = await publicClient.openIdConfiguration();
    oidcHints = buildOidcHints(discovery);
  } catch {
    oidcHints = buildOidcHints();
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Create Client</h2>
        <Link href="/clients" className="text-sm text-muted underline">
          Back to list
        </Link>
      </div>
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
        <ClientForm
          action={createClientAction}
          submitLabel="Create client"
          oidcHints={oidcHints}
        />
      </div>
    </section>
  );
}
