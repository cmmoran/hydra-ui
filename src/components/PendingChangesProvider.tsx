"use client";

import type { ReactNode } from "react";
import { createContext, useContext, useMemo, useState } from "react";

type PendingChangesContextValue = {
  hasPendingChanges: boolean;
  setHasPendingChanges: (next: boolean) => void;
};

const PendingChangesContext = createContext<PendingChangesContextValue | null>(
  null
);

export function PendingChangesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [hasPendingChanges, setHasPendingChanges] = useState(false);
  const value = useMemo(
    () => ({ hasPendingChanges, setHasPendingChanges }),
    [hasPendingChanges]
  );

  return (
    <PendingChangesContext.Provider value={value}>
      {children}
    </PendingChangesContext.Provider>
  );
}

export function usePendingChanges() {
  const context = useContext(PendingChangesContext);
  if (!context) {
    throw new Error(
      "usePendingChanges must be used within PendingChangesProvider"
    );
  }
  return context;
}
