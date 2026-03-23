"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DiffPreview } from "./DiffPreview";
import { MultiValueInput } from "./MultiValueInput";
import { OAuth2Client } from "@/lib/hydra/types";
import { usePendingChanges } from "./PendingChangesProvider";

const emptyClient: OAuth2Client = {
  client_id: "",
  client_name: "",
  redirect_uris: [],
  grant_types: ["authorization_code"],
  response_types: ["code"],
  scope: "openid profile",
  audience: [],
  owner: "",
  token_endpoint_auth_method: "client_secret_basic",
};

type ClientFormProps = {
  initial?: OAuth2Client | null;
  action: (formData: FormData) => void;
  submitLabel: string;
  oidcHints?: {
    grantTypes?: string[];
    responseTypes?: string[];
    tokenEndpointAuthMethods?: string[];
  };
};

export function ClientForm({
  initial,
  action,
  submitLabel,
  oidcHints,
}: ClientFormProps) {
  const [draft, setDraft] = useState<OAuth2Client>(initial ?? emptyClient);
  const fieldInitial = useRef<Record<string, string | undefined>>({});
  const { setHasPendingChanges } = usePendingChanges();
  const baseline = initial ?? emptyClient;

  const diffDraft = useMemo(() => {
    const draftClone: Record<string, unknown> = { ...draft };
    return draftClone;
  }, [draft]);

  const hasPendingChanges = useMemo(() => {
    const keys = new Set<string>([
      ...Object.keys(baseline),
      ...Object.keys(draft),
    ]);

    for (const key of keys) {
      const before = baseline[key as keyof OAuth2Client];
      const after = draft[key as keyof OAuth2Client];
      if (JSON.stringify(before) !== JSON.stringify(after)) {
        return true;
      }
    }

    return false;
  }, [baseline, draft]);

  useEffect(() => {
    setHasPendingChanges(hasPendingChanges);
    return () => setHasPendingChanges(false);
  }, [hasPendingChanges, setHasPendingChanges]);

  const scopeValues = useMemo(() => {
    return (draft.scope ?? "")
      .split(/\s+/)
      .map((value) => value.trim())
      .filter(Boolean);
  }, [draft.scope]);

  const isValidUri = (value: string) => {
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  };

  const tokenEndpointSuggestions = useMemo(() => {
    const options = oidcHints?.tokenEndpointAuthMethods ?? [];
    if (options.length === 0) return [];
    const current = (draft.token_endpoint_auth_method ?? "").trim().toLowerCase();
    return options
      .filter((option) => option !== draft.token_endpoint_auth_method)
      .filter((option) =>
        current.length === 0 ? true : option.toLowerCase().startsWith(current),
      )
      .slice(0, 6);
  }, [draft.token_endpoint_auth_method, oidcHints?.tokenEndpointAuthMethods]);

  const handleFieldFocus = (key: string, value: string | undefined) => {
    fieldInitial.current[key] = value;
  };

  const handleFieldEscape = (
    key: string,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    setDraft((prev) => ({
      ...prev,
      [key]: fieldInitial.current[key],
    }));
    event.currentTarget.blur();
  };

  return (
    <form action={action} className="space-y-6">
      <div className="grid gap-4">
        <label className="grid gap-1 text-sm">
          Client ID
          <input
            name="client_id"
            value={draft.client_id}
            readOnly
            placeholder="auto-generated"
            className="border border-border rounded-md px-2 py-1 bg-surface"
          />
        </label>

        <label className="grid gap-1 text-sm">
          Client name
          <input
            name="client_name"
            value={draft.client_name ?? ""}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, client_name: event.target.value }))
            }
            onFocus={() => handleFieldFocus("client_name", draft.client_name ?? "")}
            onKeyDown={(event) => handleFieldEscape("client_name", event)}
            className="border border-border rounded-md px-2 py-1 bg-surface"
          />
        </label>

        <MultiValueInput
          label="Redirect URIs"
          name="redirect_uris"
          value={draft.redirect_uris ?? []}
          onChange={(next) =>
            setDraft((prev) => ({ ...prev, redirect_uris: next }))
          }
          delimiter="comma"
          placeholder="https://example.com/callback"
          helperText="Enter a URI and press Enter."
          validateItem={isValidUri}
        />

        <MultiValueInput
          label="Grant types"
          name="grant_types"
          value={draft.grant_types ?? []}
          onChange={(next) =>
            setDraft((prev) => ({ ...prev, grant_types: next }))
          }
          delimiter="comma"
          placeholder="authorization_code"
          helperText="Press Enter to add another grant type."
          suggestions={oidcHints?.grantTypes}
        />

        <MultiValueInput
          label="Response types"
          name="response_types"
          value={draft.response_types ?? []}
          onChange={(next) =>
            setDraft((prev) => ({ ...prev, response_types: next }))
          }
          delimiter="comma"
          placeholder="code"
          helperText="Press Enter to add another response type."
          suggestions={oidcHints?.responseTypes}
        />

        <MultiValueInput
          label="Scope"
          name="scope"
          value={scopeValues}
          onChange={(next) =>
            setDraft((prev) => ({ ...prev, scope: next.join(" ") }))
          }
          delimiter="space"
          placeholder="openid profile"
          helperText="Scopes are space-delimited."
        />

        <MultiValueInput
          label="Audience"
          name="audience"
          value={draft.audience ?? []}
          onChange={(next) =>
            setDraft((prev) => ({ ...prev, audience: next }))
          }
          delimiter="comma"
          placeholder="https://api.example.com"
          helperText="Press Enter to add another audience value."
        />

        <label className="grid gap-1 text-sm">
          Owner
          <input
            name="owner"
            value={draft.owner ?? ""}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, owner: event.target.value }))
            }
            onFocus={() => handleFieldFocus("owner", draft.owner ?? "")}
            onKeyDown={(event) => handleFieldEscape("owner", event)}
            className="border border-border rounded-md px-2 py-1 bg-surface"
          />
        </label>

        <label className="grid gap-1 text-sm">
          Token endpoint auth method
          <input
            name="token_endpoint_auth_method"
            value={draft.token_endpoint_auth_method ?? ""}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                token_endpoint_auth_method: event.target.value,
              }))
            }
            onFocus={() =>
              handleFieldFocus(
                "token_endpoint_auth_method",
                draft.token_endpoint_auth_method,
              )
            }
            onKeyDown={(event) =>
              handleFieldEscape("token_endpoint_auth_method", event)
            }
            className="border border-border rounded-md px-2 py-1 bg-surface"
          />
          {tokenEndpointSuggestions.length > 0 ? (
            <div className="flex flex-wrap gap-2 rounded-md border border-border bg-bg px-2 py-2">
              {tokenEndpointSuggestions.map((method) => (
                <button
                  key={method}
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      token_endpoint_auth_method: method,
                    }))
                  }
                  className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-text hover:bg-bg"
                >
                  {method}
                </button>
              ))}
            </div>
          ) : null}
        </label>
      </div>

      <DiffPreview original={initial as Record<string, unknown> ?? null} draft={diffDraft} />

      <button
        type="submit"
        className="rounded-full bg-accent px-5 py-2 text-sm text-accent-text shadow-card"
      >
        {submitLabel}
      </button>
    </form>
  );
}
