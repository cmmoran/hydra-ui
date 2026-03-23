import { EscapableInput } from "@/components/EscapableInput";
import { EscapableTextarea } from "@/components/EscapableTextarea";
import { createAdminClient } from "@/lib/hydra/adminClient";
import { loadHydraConfigFromEnv } from "@/lib/hydra/config";
import { mapHydraError } from "@/lib/hydra/errors";
import {
  createJwkSetAction,
  deleteJwkSetAction,
  rotateJwkSetAction,
} from "./actions";

export default async function KeysPage() {
  const config = loadHydraConfigFromEnv();
  const admin = createAdminClient(config);

  try {
    const keySets = await admin.listJwkSets();

    return (
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold">JWK Sets</h2>
          <p className="text-sm text-muted">
            Create, rotate, and delete JSON Web Key sets.
          </p>
        </div>

        <form action={createJwkSetAction} className="space-y-2 rounded-2xl border border-border bg-surface p-6 shadow-card">
          <div className="grid gap-3">
            <label className="text-sm">
              Set ID
              <EscapableInput
                name="set_id"
                className="border border-border rounded-md px-2 py-1 w-full bg-surface"
                required
              />
            </label>
            <label className="text-sm">
              Keys (JSON array)
              <EscapableTextarea
                name="keys"
                rows={5}
                className="border border-border rounded-md px-2 py-1 w-full font-mono text-xs bg-surface"
                placeholder='[{"kty":"RSA","kid":"hydra-1",...}]'
              />
            </label>
          </div>
          <button
            type="submit"
            className="rounded-full bg-accent px-4 py-2 text-sm text-accent-text shadow-card"
          >
            Create / Update set
          </button>
        </form>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Existing sets</h3>
          <ul className="space-y-2">
            {keySets.map((setId) => (
              <li key={setId} className="border border-border rounded-xl p-4 bg-surface shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-sm">{setId}</span>
                  <div className="flex gap-2">
                    <form action={rotateJwkSetAction.bind(null, setId)}>
                      <button
                        type="submit"
                        className="rounded-full bg-accent px-4 py-2 text-xs text-accent-text"
                      >
                        Rotate
                      </button>
                    </form>
                    <form action={deleteJwkSetAction.bind(null, setId)}>
                      <button
                        type="submit"
                        className="rounded-full bg-danger px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-900"
                      >
                        Delete
                      </button>
                    </form>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  } catch (error) {
    const uiError = mapHydraError(error as any);
    return (
      <section className="rounded-xl border border-border bg-surface p-4 shadow-card">
        <h2 className="text-lg font-semibold">Unable to load JWK sets</h2>
        <p className="text-sm text-muted mt-2">{uiError.title}</p>
        <p className="text-xs text-muted">{uiError.detail}</p>
      </section>
    );
  }
}
