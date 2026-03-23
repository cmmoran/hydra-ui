"use client";

import { useMemo } from "react";

type DiffPreviewProps = {
  original: Record<string, unknown> | null | undefined;
  draft: Record<string, unknown>;
};

function diffObjects(
  original: Record<string, unknown> | null | undefined,
  draft: Record<string, unknown>
) {
  const changes: Array<{ field: string; before?: unknown; after?: unknown }> = [];
  const keys = new Set<string>([...Object.keys(original ?? {}), ...Object.keys(draft)]);

  for (const key of keys) {
    const before = original ? original[key] : undefined;
    const after = draft[key];
    const changed = JSON.stringify(before) !== JSON.stringify(after);
    if (changed) {
      changes.push({ field: key, before, after });
    }
  }

  return changes;
}

export function DiffPreview({ original, draft }: DiffPreviewProps) {
  const changes = useMemo(() => diffObjects(original, draft), [original, draft]);

  if (changes.length === 0) {
    return <p className="text-sm text-muted">No changes detected.</p>;
  }

  return (
    <div className="border border-border rounded-xl p-4 bg-bg">
      <h3 className="text-sm font-semibold">Pending changes</h3>
      <ul className="mt-3 space-y-2 text-sm">
        {changes.map((change) => (
          <li key={change.field} className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <span className="font-medium">{change.field}</span>
            <pre className="bg-surface p-2 rounded-lg border border-border text-xs overflow-auto">
              {JSON.stringify(change.before, null, 2)}
            </pre>
            <pre className="bg-surface p-2 rounded-lg border border-border text-xs overflow-auto">
              {JSON.stringify(change.after, null, 2)}
            </pre>
          </li>
        ))}
      </ul>
    </div>
  );
}
