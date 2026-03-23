"use client";

import { useEffect, useState } from "react";
import { usePendingChanges } from "./PendingChangesProvider";

function isEditableElement(element: Element | null) {
  if (!element) return false;
  const tag = element.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return true;
  if (element instanceof HTMLElement && element.isContentEditable) return true;
  return false;
}

export function EscapeCancelPrompt() {
  const [open, setOpen] = useState(false);
  const { hasPendingChanges } = usePendingChanges();

  useEffect(() => {
    if (!hasPendingChanges) {
      setOpen(false);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (open) {
        if (event.key === "Escape") {
          event.preventDefault();
          setOpen(false);
          return;
        }
        if (event.key === "Enter") {
          event.preventDefault();
          window.location.reload();
        }
        return;
      }

      if (event.key !== "Escape") return;
      if (isEditableElement(document.activeElement)) return;

      event.preventDefault();
      setOpen(true);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, hasPendingChanges]);

  if (!open || !hasPendingChanges) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-card">
        <h2 className="text-lg font-semibold">Cancel pending changes?</h2>
        <p className="mt-2 text-sm text-muted">
          Press Enter to discard changes or Escape to continue editing.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            className="rounded-full border border-border px-4 py-2 text-sm"
            onClick={() => setOpen(false)}
          >
            Keep editing
          </button>
          <button
            type="button"
            className="rounded-full bg-danger px-4 py-2 text-sm font-semibold uppercase tracking-wide text-slate-900"
            onClick={() => window.location.reload()}
          >
            Discard changes
          </button>
        </div>
      </div>
    </div>
  );
}
