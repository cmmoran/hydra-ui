"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DiffPreview } from "./DiffPreview";
import { EscapableTextarea } from "./EscapableTextarea";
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

const textFields: Array<{
  key: keyof OAuth2Client;
  label: string;
  type?: string;
  placeholder?: string;
}> = [
  { key: "client_name", label: "Client name" },
  { key: "client_secret", label: "Client secret", type: "password" },
  { key: "client_uri", label: "Client URI", placeholder: "https://example.com" },
  { key: "logo_uri", label: "Logo URI", placeholder: "https://example.com/logo.png" },
  { key: "owner", label: "Owner" },
  { key: "policy_uri", label: "Policy URI", placeholder: "https://example.com/privacy" },
  { key: "tos_uri", label: "Terms of service URI", placeholder: "https://example.com/terms" },
  { key: "jwks_uri", label: "JWKS URI", placeholder: "https://example.com/.well-known/jwks.json" },
  { key: "sector_identifier_uri", label: "Sector identifier URI" },
  { key: "subject_type", label: "Subject type", placeholder: "public" },
  { key: "access_token_strategy", label: "Access token strategy", placeholder: "opaque" },
  { key: "token_endpoint_auth_method", label: "Token endpoint auth method" },
  { key: "token_endpoint_auth_signing_alg", label: "Token endpoint auth signing alg" },
  { key: "request_object_signing_alg", label: "Request object signing alg" },
  { key: "userinfo_signed_response_alg", label: "Userinfo signed response alg" },
  { key: "backchannel_logout_uri", label: "Backchannel logout URI" },
  { key: "frontchannel_logout_uri", label: "Frontchannel logout URI" },
  {
    key: "registration_access_token",
    label: "Registration access token",
    type: "password",
  },
  { key: "registration_client_uri", label: "Registration client URI" },
];

const lifespanFields: Array<{ key: keyof OAuth2Client; label: string }> = [
  {
    key: "authorization_code_grant_access_token_lifespan",
    label: "Authorization code access token lifespan",
  },
  {
    key: "authorization_code_grant_id_token_lifespan",
    label: "Authorization code ID token lifespan",
  },
  {
    key: "authorization_code_grant_refresh_token_lifespan",
    label: "Authorization code refresh token lifespan",
  },
  {
    key: "client_credentials_grant_access_token_lifespan",
    label: "Client credentials access token lifespan",
  },
  {
    key: "device_authorization_grant_access_token_lifespan",
    label: "Device authorization access token lifespan",
  },
  {
    key: "device_authorization_grant_id_token_lifespan",
    label: "Device authorization ID token lifespan",
  },
  {
    key: "device_authorization_grant_refresh_token_lifespan",
    label: "Device authorization refresh token lifespan",
  },
  { key: "implicit_grant_access_token_lifespan", label: "Implicit access token lifespan" },
  { key: "implicit_grant_id_token_lifespan", label: "Implicit ID token lifespan" },
  {
    key: "jwt_bearer_grant_access_token_lifespan",
    label: "JWT bearer access token lifespan",
  },
  {
    key: "refresh_token_grant_access_token_lifespan",
    label: "Refresh token access token lifespan",
  },
  {
    key: "refresh_token_grant_id_token_lifespan",
    label: "Refresh token ID token lifespan",
  },
  {
    key: "refresh_token_grant_refresh_token_lifespan",
    label: "Refresh token refresh token lifespan",
  },
];

const booleanFields: Array<{ key: keyof OAuth2Client; label: string }> = [
  {
    key: "backchannel_logout_session_required",
    label: "Backchannel logout session required",
  },
  {
    key: "frontchannel_logout_session_required",
    label: "Frontchannel logout session required",
  },
  { key: "skip_consent", label: "Skip consent" },
  { key: "skip_logout_consent", label: "Skip logout consent" },
];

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
  const [jsonDrafts, setJsonDrafts] = useState(() => ({
    jwks: formatJson(initial?.jwks),
    metadata: formatJson(initial?.metadata),
  }));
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

  const setStringField = (key: keyof OAuth2Client, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const setBooleanField = (key: keyof OAuth2Client, value: string) => {
    setDraft((prev) => ({
      ...prev,
      [key]: value === "" ? undefined : value === "true",
    }));
  };

  const setJsonField = (key: "jwks" | "metadata", value: string) => {
    setJsonDrafts((prev) => ({ ...prev, [key]: value }));
    if (value.trim() === "") {
      setDraft((prev) => ({ ...prev, [key]: undefined }));
      return;
    }

    try {
      const parsed = JSON.parse(value);
      setDraft((prev) => ({ ...prev, [key]: parsed }));
    } catch {
      // Keep the raw form value so the server action can return the parse error.
    }
  };

  return (
    <form action={action} className="space-y-6">
      <div className="grid gap-4">
        <label className="grid gap-1 text-sm">
          Client ID
          <input
            name="client_id"
            value={draft.client_id}
            readOnly={Boolean(initial)}
            placeholder="auto-generated"
            onChange={(event) => setStringField("client_id", event.target.value)}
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
          label="Post logout redirect URIs"
          name="post_logout_redirect_uris"
          value={draft.post_logout_redirect_uris ?? []}
          onChange={(next) =>
            setDraft((prev) => ({ ...prev, post_logout_redirect_uris: next }))
          }
          delimiter="comma"
          placeholder="https://example.com/logout/callback"
          helperText="Enter a URI and press Enter."
          validateItem={isValidUri}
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

        <MultiValueInput
          label="Allowed CORS origins"
          name="allowed_cors_origins"
          value={draft.allowed_cors_origins ?? []}
          onChange={(next) =>
            setDraft((prev) => ({ ...prev, allowed_cors_origins: next }))
          }
          delimiter="comma"
          placeholder="https://example.com"
          helperText="Press Enter to add another origin."
        />

        <MultiValueInput
          label="Contacts"
          name="contacts"
          value={draft.contacts ?? []}
          onChange={(next) => setDraft((prev) => ({ ...prev, contacts: next }))}
          delimiter="comma"
          placeholder="admin@example.com"
          helperText="Press Enter to add another contact."
        />

        <MultiValueInput
          label="Request URIs"
          name="request_uris"
          value={draft.request_uris ?? []}
          onChange={(next) =>
            setDraft((prev) => ({ ...prev, request_uris: next }))
          }
          delimiter="comma"
          placeholder="https://example.com/request.jwt"
          helperText="Enter a URI and press Enter."
          validateItem={isValidUri}
        />

        <div className="grid gap-4 md:grid-cols-2">
          {textFields.map((field) => (
            <label key={field.key} className="grid gap-1 text-sm">
              {field.label}
              <input
                name={field.key}
                type={field.type ?? "text"}
                value={(draft[field.key] as string | undefined) ?? ""}
                placeholder={field.placeholder}
                onChange={(event) => setStringField(field.key, event.target.value)}
                onFocus={() =>
                  handleFieldFocus(
                    field.key,
                    (draft[field.key] as string | undefined) ?? "",
                  )
                }
                onKeyDown={(event) => handleFieldEscape(field.key, event)}
                className="border border-border rounded-md px-2 py-1 bg-surface"
              />
              {field.key === "token_endpoint_auth_method" &&
              oidcHints?.tokenEndpointAuthMethods?.length ? (
                <div className="flex flex-wrap gap-2 rounded-md border border-border bg-bg px-2 py-2">
                  {oidcHints.tokenEndpointAuthMethods.map((method) => (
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
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {booleanFields.map((field) => (
            <label key={field.key} className="grid gap-1 text-sm">
              {field.label}
              <select
                name={field.key}
                value={
                  draft[field.key] === undefined
                    ? ""
                    : draft[field.key]
                      ? "true"
                      : "false"
                }
                onChange={(event) => setBooleanField(field.key, event.target.value)}
                className="border border-border rounded-md px-2 py-1 bg-surface"
              >
                <option value="">Unset</option>
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            </label>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {lifespanFields.map((field) => (
            <label key={field.key} className="grid gap-1 text-sm">
              {field.label}
              <input
                name={field.key}
                value={(draft[field.key] as string | undefined) ?? ""}
                placeholder="1h"
                onChange={(event) => setStringField(field.key, event.target.value)}
                onFocus={() =>
                  handleFieldFocus(
                    field.key,
                    (draft[field.key] as string | undefined) ?? "",
                  )
                }
                onKeyDown={(event) => handleFieldEscape(field.key, event)}
                className="border border-border rounded-md px-2 py-1 bg-surface"
              />
            </label>
          ))}
        </div>

        <label className="grid gap-1 text-sm">
          JWKS
          <EscapableTextarea
            name="jwks"
            value={jsonDrafts.jwks}
            onChange={(event) => setJsonField("jwks", event.target.value)}
            className="min-h-36 border border-border rounded-md px-2 py-1 bg-surface font-mono text-xs"
          />
        </label>

        <label className="grid gap-1 text-sm">
          Metadata
          <EscapableTextarea
            name="metadata"
            value={jsonDrafts.metadata}
            onChange={(event) => setJsonField("metadata", event.target.value)}
            className="min-h-36 border border-border rounded-md px-2 py-1 bg-surface font-mono text-xs"
          />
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

function formatJson(value: unknown) {
  if (value === undefined || value === null || value === "") return "";
  return JSON.stringify(value, null, 2);
}
