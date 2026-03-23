export type AdminAuthConfig =
  | { mode: "bearer"; token: string; headerName?: string }
  | { mode: "header"; headerName: string; headerValue: string }
  | { mode: "none" };

export type HydraConfig = {
  adminUrl: string;
  publicUrl: string;
  adminAuth: AdminAuthConfig;
  timeoutMs?: number;
  jwkSetIds?: string[];
};

export function loadHydraConfigFromEnv(): HydraConfig {
  const adminUrl = process.env.HYDRA_ADMIN_URL;
  const publicUrl = process.env.HYDRA_PUBLIC_URL;
  const adminToken = process.env.HYDRA_ADMIN_TOKEN;
  const adminHeaderName = process.env.HYDRA_ADMIN_HEADER_NAME;
  const adminHeaderValue = process.env.HYDRA_ADMIN_HEADER_VALUE;

  if (!adminUrl || !publicUrl) {
    throw new Error("Missing HYDRA_ADMIN_URL or HYDRA_PUBLIC_URL");
  }

  let adminAuth: AdminAuthConfig = { mode: "none" };
  if (adminToken) {
    adminAuth = { mode: "bearer", token: adminToken, headerName: adminHeaderName };
  } else if (adminHeaderName && adminHeaderValue) {
    adminAuth = { mode: "header", headerName: adminHeaderName, headerValue: adminHeaderValue };
  }

  const timeoutMs = process.env.HYDRA_TIMEOUT_MS
    ? Number(process.env.HYDRA_TIMEOUT_MS)
    : 10_000;

  const jwkSetIds = process.env.HYDRA_JWK_SET_IDS
    ? process.env.HYDRA_JWK_SET_IDS.split(",").map((value) => value.trim()).filter(Boolean)
    : undefined;

  return { adminUrl, publicUrl, adminAuth, timeoutMs, jwkSetIds };
}
