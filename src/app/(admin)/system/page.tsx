import { createAdminClient } from "@/lib/hydra/adminClient";
import { loadHydraConfigFromEnv } from "@/lib/hydra/config";
import { mapHydraError } from "@/lib/hydra/errors";

export default async function SystemPage() {
  const config = loadHydraConfigFromEnv();
  const admin = createAdminClient(config);

  try {
    const [ready, alive, version] = await Promise.all([
      admin.healthReady(),
      admin.healthAlive(),
      admin.getVersion(),
    ]);

    return (
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">System</h2>
          <p className="text-sm text-muted">
            Health and version metadata from the Admin API.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="border border-border rounded-xl bg-surface p-4 shadow-card">
            <h3 className="text-sm font-semibold">Readiness</h3>
            <p className="text-sm text-muted">{ready.status}</p>
          </div>
          <div className="border border-border rounded-xl bg-surface p-4 shadow-card">
            <h3 className="text-sm font-semibold">Liveness</h3>
            <p className="text-sm text-muted">{alive.status}</p>
          </div>
          <div className="border border-border rounded-xl bg-surface p-4 shadow-card">
            <h3 className="text-sm font-semibold">Version</h3>
            <p className="text-sm text-muted font-mono">
              {version.version ?? "unknown"}
            </p>
          </div>
        </div>
      </section>
    );
  } catch (error) {
    const uiError = mapHydraError(error as any);
    return (
      <section className="rounded-xl border border-border bg-surface p-4 shadow-card">
        <h2 className="text-lg font-semibold">Unable to load system status</h2>
        <p className="text-sm text-muted mt-2">{uiError.title}</p>
        <p className="text-xs text-muted">{uiError.detail}</p>
      </section>
    );
  }
}
