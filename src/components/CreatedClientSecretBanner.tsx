"use client";

import { useState } from "react";
import { clearCreatedClientSecretAction } from "@/app/(admin)/clients/actions";

type CreatedClientSecretBannerProps = {
  clientId: string;
  clientSecret?: string;
  createdClientJson?: string;
};

export function CreatedClientSecretBanner({
  clientId,
  clientSecret,
  createdClientJson,
}: CreatedClientSecretBannerProps) {
  const [revealed, setRevealed] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-card space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-base font-semibold">Created client</h3>
          {clientSecret ? (
            <p className="text-sm text-muted">
              Copy this secret now. For security, Hydra will not show it again.
            </p>
          ) : null}
        </div>
        <form action={clearCreatedClientSecretAction}>
          <button
            type="submit"
            className="rounded-full border border-border bg-bg p-2 text-muted hover:text-text"
            aria-label="Dismiss client secret"
            title="Dismiss"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="M6 6 18 18" />
            </svg>
          </button>
        </form>
      </div>

      <dl className="grid gap-3 text-sm">
        <div className="grid gap-1 md:grid-cols-[140px,1fr] md:items-center">
          <dt className="text-muted">Client ID</dt>
          <dd className="flex flex-wrap items-center gap-2">
            <span className="min-w-[200px] flex-1 font-mono text-text">
              {clientId}
            </span>
            <button
              type="button"
              onClick={async () => {
                if (await copyText(clientId)) {
                  setCopiedId(true);
                  window.setTimeout(() => setCopiedId(false), 1500);
                } else {
                  setCopiedId(false);
                }
              }}
              className="rounded-full border border-border bg-bg p-2 text-muted hover:text-text"
              aria-label="Copy client ID"
              title={copiedId ? "Copied" : "Copy"}
            >
              {copiedId ? (
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              )}
            </button>
          </dd>
        </div>
        {clientSecret ? (
          <div className="grid gap-2 md:grid-cols-[140px,1fr] md:items-center">
            <dt className="text-muted">Client secret</dt>
            <dd className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] flex-1">
                <input
                  type={revealed ? "text" : "password"}
                  value={clientSecret}
                  readOnly
                  autoComplete="off"
                  className="w-full rounded-md border border-border bg-bg px-2 py-1 pr-10 text-sm font-mono text-text"
                />
                <button
                  type="button"
                  onClick={() => setRevealed((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-bg p-1 text-muted hover:text-text"
                  aria-pressed={revealed}
                  aria-label={revealed ? "Hide client secret" : "Reveal client secret"}
                  title={revealed ? "Hide" : "Reveal"}
                >
                  {revealed ? (
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 3 21 21" />
                      <path d="M10.5 10.5a2.5 2.5 0 0 0 3 3" />
                      <path d="M7.1 7.1A10.12 10.12 0 0 0 2 12s3.8 7 10 7a9.2 9.2 0 0 0 4.1-.9" />
                      <path d="M9.9 4.2A9.2 9.2 0 0 1 12 5c6.2 0 10 7 10 7a16.6 16.6 0 0 1-4.2 5.1" />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (await copyText(clientSecret)) {
                    setCopiedSecret(true);
                    window.setTimeout(() => setCopiedSecret(false), 1500);
                  } else {
                    setCopiedSecret(false);
                  }
                }}
                className="rounded-full border border-border bg-bg p-2 text-muted hover:text-text"
                aria-label="Copy client secret"
                title={copiedSecret ? "Copied" : "Copy"}
              >
                {copiedSecret ? (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                )}
              </button>
            </dd>
          </div>
        ) : null}
      </dl>

      {createdClientJson ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold">Created client JSON</h4>
            <button
              type="button"
              onClick={async () => {
                if (await copyText(createdClientJson)) {
                  setCopiedJson(true);
                  window.setTimeout(() => setCopiedJson(false), 1500);
                } else {
                  setCopiedJson(false);
                }
              }}
              className="rounded-full border border-border bg-bg px-3 py-1 text-xs font-semibold uppercase tracking-wide text-muted hover:text-text"
              aria-label="Copy created client JSON"
              title={copiedJson ? "Copied" : "Copy"}
            >
              {copiedJson ? "Copied" : "Copy JSON"}
            </button>
          </div>
          <pre className="max-h-80 overflow-auto rounded-md border border-border bg-bg p-3 text-xs text-text">
            <code>{createdClientJson}</code>
          </pre>
        </div>
      ) : null}

      <form action={clearCreatedClientSecretAction}>
        <button
          type="submit"
          className="rounded-full border border-border px-4 py-1 text-xs font-semibold uppercase tracking-wide text-muted hover:text-text"
        >
          Dismiss
        </button>
      </form>
    </section>
  );
}

async function copyText(value: string) {
  if (typeof window === "undefined") return false;

  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to the textarea copy path.
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  textarea.style.top = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  try {
    return document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
}
