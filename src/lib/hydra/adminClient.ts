import "server-only";

import { randomUUID } from "crypto";
import { Configuration, JwkApi, MetadataApi, OAuth2Api } from "@ory/hydra-client";

import { AdminAuthConfig, HydraConfig } from "./config";
import {
  CreateJsonWebKeySet,
  GetVersion200Response,
  HealthStatus,
  HydraPagination,
  IntrospectedOAuth2Token,
  JsonWebKeySet,
  OAuth2Client,
} from "./types";

function buildAdminConfiguration(config: HydraConfig): Configuration {
  const headers: Record<string, string> = {};
  let accessToken: string | undefined;

  if (config.adminAuth.mode === "bearer") {
    const headerName = config.adminAuth.headerName ?? "Authorization";
    if (headerName.toLowerCase() === "authorization") {
      accessToken = config.adminAuth.token;
    } else {
      headers[headerName] = `Bearer ${config.adminAuth.token}`;
    }
  }

  if (config.adminAuth.mode === "header") {
    headers[config.adminAuth.headerName] = config.adminAuth.headerValue;
  }

  return new Configuration({
    basePath: config.adminUrl.replace(/\/$/, ""),
    accessToken,
    baseOptions: {
      headers,
      timeout: config.timeoutMs,
    },
  });
}

export type AdminClient = {
  listClients: (pagination?: HydraPagination) => Promise<OAuth2Client[]>;
  getClient: (id: string) => Promise<OAuth2Client>;
  createClient: (payload: OAuth2Client) => Promise<OAuth2Client>;
  updateClient: (id: string, payload: OAuth2Client) => Promise<OAuth2Client>;
  deleteClient: (id: string) => Promise<void>;
  listJwkSets: () => Promise<string[]>;
  getJwkSet: (setId: string) => Promise<JsonWebKeySet>;
  createJwkSet: (setId: string, payload: JsonWebKeySet) => Promise<JsonWebKeySet>;
  rotateJwkSet: (setId: string) => Promise<JsonWebKeySet>;
  deleteJwkSet: (setId: string) => Promise<void>;
  introspectToken: (token: string, scope?: string) => Promise<IntrospectedOAuth2Token>;
  revokeToken: (token: string) => Promise<void>;
  healthReady: () => Promise<HealthStatus>;
  healthAlive: () => Promise<HealthStatus>;
  getVersion: () => Promise<GetVersion200Response>;
};

export function createAdminClient(config: HydraConfig): AdminClient {
  const configuration = buildAdminConfiguration(config);
  const oauth2 = new OAuth2Api(configuration);
  const jwk = new JwkApi(configuration);
  const metadata = new MetadataApi(configuration);

  return {
    async listClients(pagination) {
      const res = await oauth2.listOAuth2Clients({
        pageSize: pagination?.pageSize,
        pageToken: pagination?.pageToken,
      });
      return res.data ?? [];
    },

    async getClient(id) {
      const res = await oauth2.getOAuth2Client({ id });
      return res.data as OAuth2Client;
    },

    async createClient(payload) {
      const res = await oauth2.createOAuth2Client({ oAuth2Client: payload });
      return res.data as OAuth2Client;
    },

    async updateClient(id, payload) {
      const res = await oauth2.setOAuth2Client({ id, oAuth2Client: payload });
      return res.data as OAuth2Client;
    },

    async deleteClient(id) {
      await oauth2.deleteOAuth2Client({ id });
    },

    async listJwkSets() {
      return config.jwkSetIds ?? [];
    },

    async getJwkSet(setId) {
      const res = await jwk.getJsonWebKeySet({ set: setId });
      return res.data as JsonWebKeySet;
    },

    async createJwkSet(setId, payload) {
      const res = await jwk.setJsonWebKeySet({ set: setId, jsonWebKeySet: payload });
      return res.data as JsonWebKeySet;
    },

    async rotateJwkSet(setId) {
      const requestBody: CreateJsonWebKeySet = {
        alg: "RS256",
        kid: `rotate-${randomUUID()}`,
        use: "sig",
      };
      const res = await jwk.createJsonWebKeySet({
        set: setId,
        createJsonWebKeySet: requestBody,
      });
      return res.data as JsonWebKeySet;
    },

    async deleteJwkSet(setId) {
      await jwk.deleteJsonWebKeySet({ set: setId });
    },

    async introspectToken(token, scope) {
      const res = await oauth2.introspectOAuth2Token({ token, scope });
      return res.data as IntrospectedOAuth2Token;
    },

    async revokeToken(token) {
      await oauth2.revokeOAuth2Token({ token });
    },

    async healthReady() {
      const res = await metadata.isReady();
      return res.data as HealthStatus;
    },

    async healthAlive() {
      const res = await metadata.isAlive();
      return res.data as HealthStatus;
    },

    async getVersion() {
      const res = await metadata.getVersion();
      return res.data as GetVersion200Response;
    },
  };
}
