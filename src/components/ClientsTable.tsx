"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { OAuth2Client } from "@/lib/hydra/types";

type SortKey = "client_name" | "client_id" | "grant_types";

type SortState = {
  key: SortKey;
  direction: "asc" | "desc";
};

type ClientsTableProps = {
  clients: OAuth2Client[];
};

const defaultSort: SortState = { key: "client_name", direction: "asc" };

function compareValues(a: string, b: string) {
  return a.localeCompare(b, undefined, { sensitivity: "base" });
}

function sortValue(client: OAuth2Client, key: SortKey): string {
  if (key === "grant_types") {
    return (client.grant_types ?? []).join(",");
  }
  return client[key] ?? "";
}

export function ClientsTable({ clients }: ClientsTableProps) {
  const [sort, setSort] = useState<SortState>(defaultSort);
  const router = useRouter();

  const sortedClients = useMemo(() => {
    const next = [...clients];
    next.sort((left, right) => {
      const leftValue = sortValue(left, sort.key);
      const rightValue = sortValue(right, sort.key);
      const result = compareValues(leftValue, rightValue);
      return sort.direction === "asc" ? result : -result;
    });
    return next;
  }, [clients, sort]);

  const toggleSort = (key: SortKey) => {
    setSort((current) => {
      if (current.key === key) {
        return {
          key,
          direction: current.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key, direction: "asc" };
    });
  };

  const sortIndicator = (key: SortKey) => {
    if (sort.key !== key) return "";
    return sort.direction === "asc" ? "↑" : "↓";
  };

  return (
    <table className="w-full text-sm bg-surface border border-border rounded-xl overflow-hidden">
      <thead className="bg-bg">
        <tr>
          <th className="text-left p-2">
            <button
              type="button"
              className="inline-flex items-center gap-1 text-left text-muted hover:text-text"
              onClick={() => toggleSort("client_name")}
            >
              Name <span className="text-xs">{sortIndicator("client_name")}</span>
            </button>
          </th>
          <th className="text-left p-2">
            <button
              type="button"
              className="inline-flex items-center gap-1 text-left text-muted hover:text-text"
              onClick={() => toggleSort("client_id")}
            >
              Client ID <span className="text-xs">{sortIndicator("client_id")}</span>
            </button>
          </th>
          <th className="text-left p-2">
            <button
              type="button"
              className="inline-flex items-center gap-1 text-left text-muted hover:text-text"
              onClick={() => toggleSort("grant_types")}
            >
              Grant types <span className="text-xs">{sortIndicator("grant_types")}</span>
            </button>
          </th>
        </tr>
      </thead>
      <tbody>
        {sortedClients.map((client) => (
          <tr
            key={client.client_id}
            className="border-t border-border hover:bg-bg cursor-pointer"
            tabIndex={0}
            role="link"
            onClick={() => router.push(`/clients/${client.client_id}`)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                router.push(`/clients/${client.client_id}`);
              }
            }}
          >
            <td className="p-2">{client.client_name ?? "-"}</td>
            <td className="p-2 font-mono">{client.client_id}</td>
            <td className="p-2">
              <div className="flex flex-wrap gap-2">
                {(client.grant_types ?? []).length > 0 ? (
                  client.grant_types?.map((grant) => (
                    <span
                      key={grant}
                      className="inline-flex items-center rounded-full bg-border px-3 py-1 text-xs text-text"
                    >
                      {grant}
                    </span>
                  ))
                ) : (
                  <span className="text-muted">-</span>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
