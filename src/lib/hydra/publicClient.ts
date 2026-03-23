import "server-only";

import { Configuration, OidcApi } from "@ory/hydra-client";

import { HydraConfig } from "./config";
import { OidcConfiguration } from "./types";

export type PublicClient = {
  openIdConfiguration: () => Promise<OidcConfiguration>;
  authorizationMetadata: () => Promise<OidcConfiguration>;
  tokenMetadata: () => Promise<OidcConfiguration>;
  userinfoMetadata: () => Promise<OidcConfiguration>;
};

function buildPublicConfiguration(config: HydraConfig): Configuration {
  return new Configuration({
    basePath: config.publicUrl.replace(/\/$/, ""),
    baseOptions: {
      timeout: config.timeoutMs,
    },
  });
}

export function createPublicClient(config: HydraConfig): PublicClient {
  const configuration = buildPublicConfiguration(config);
  const oidc = new OidcApi(configuration);

  return {
    async openIdConfiguration() {
      const res = await oidc.discoverOidcConfiguration();
      return res.data as OidcConfiguration;
    },

    async authorizationMetadata() {
      const res = await oidc.discoverOidcConfiguration();
      return res.data as OidcConfiguration;
    },

    async tokenMetadata() {
      const res = await oidc.discoverOidcConfiguration();
      return res.data as OidcConfiguration;
    },

    async userinfoMetadata() {
      const res = await oidc.discoverOidcConfiguration();
      return res.data as OidcConfiguration;
    },
  };
}
