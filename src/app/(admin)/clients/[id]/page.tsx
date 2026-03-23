import Link from "next/link";
import { cookies } from "next/headers";
import { ClientForm } from "@/components/ClientForm";
import { CreatedClientSecretBanner } from "@/components/CreatedClientSecretBanner";
import { EscapableInput } from "@/components/EscapableInput";
import { createAdminClient } from "@/lib/hydra/adminClient";
import { loadHydraConfigFromEnv } from "@/lib/hydra/config";
import { mapHydraError } from "@/lib/hydra/errors";
import { buildOidcHints } from "@/lib/hydra/oidcFallbacks";
import { createPublicClient } from "@/lib/hydra/publicClient";
import { confirmDeleteClientAction, updateClientAction } from "../actions";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const config = loadHydraConfigFromEnv();
  const admin = createAdminClient(config);
  const publicClient = createPublicClient(config);
  let oidcHints = buildOidcHints();

  try {
    const { id } = await params;
    const client = await admin.getClient(id);
    const cookieStore = await cookies();
    const createdClientId = cookieStore.get("hydra_created_client_id")?.value;
    const createdClientSecret = cookieStore.get("hydra_created_client_secret")?.value;
    const showCreatedSecret =
      createdClientId === client.client_id && Boolean(createdClientSecret);
    try {
      const discovery = await publicClient.openIdConfiguration();
      oidcHints = buildOidcHints(discovery);
    } catch {
      oidcHints = buildOidcHints();
    }

    return (
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Edit Client</h2>
            <p className="text-sm text-muted">
              {client.client_name ?? "Unnamed client"} ({client.client_id})
            </p>
          </div>
          <Link href="/clients" className="text-sm text-muted underline">
            Back to list
          </Link>
        </div>

        {showCreatedSecret && createdClientSecret ? (
          <CreatedClientSecretBanner
            clientId={client.client_id}
            clientSecret={createdClientSecret}
          />
        ) : null}

        <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
          <ClientForm
            initial={client}
            action={updateClientAction.bind(null, client.client_id)}
            submitLabel="Save changes"
            oidcHints={oidcHints}
          />
        </div>

        <form
          action={confirmDeleteClientAction.bind(null, client.client_id)}
          className="rounded-2xl border border-border bg-surface p-6 shadow-card"
        >
          <p className="text-sm text-muted">
            Deleting a client is irreversible. Type the client ID to confirm.
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <EscapableInput
              name="confirm"
              placeholder="client_id"
              className="border border-border rounded-md px-2 py-1 text-sm bg-surface"
              required
            />
            <button
              type="submit"
              className="rounded-full bg-danger px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-900"
            >
              Delete client
            </button>
          </div>
        </form>
      </section>
    );
  } catch (error) {
    const uiError = mapHydraError(error as any);
    return (
      <section className="rounded-xl border border-border bg-surface p-4 shadow-card">
        <h2 className="text-lg font-semibold">Unable to load client</h2>
        <p className="text-sm text-muted mt-2">{uiError.title}</p>
        <p className="text-xs text-muted">{uiError.detail}</p>
      </section>
    );
  }
}
