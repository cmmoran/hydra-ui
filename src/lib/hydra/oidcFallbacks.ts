import type { OidcConfiguration } from "./types";

export type OidcHints = {
  grantTypes?: string[];
  responseTypes?: string[];
  tokenEndpointAuthMethods?: string[];
};

const FALLBACK_GRANT_TYPES = [
  "authorization_code",
  "implicit",
  "refresh_token",
  "client_credentials",
];

const FALLBACK_RESPONSE_TYPES = [
  "code",
  "id_token",
  "token",
  "token id_token",
  "code id_token",
  "code token",
  "code token id_token",
];

const FALLBACK_TOKEN_ENDPOINT_AUTH_METHODS = [
  "client_secret_post",
  "client_secret_basic",
  "client_secret_jwt",
  "private_key_jwt",
];

function resolveList(
  primary: string[] | undefined,
  fallback: string[],
): string[] {
  if (primary && primary.length > 0) return primary;
  return fallback;
}

export function buildOidcHints(discovery?: OidcConfiguration | null): OidcHints {
  if (!discovery) {
    return {
      grantTypes: FALLBACK_GRANT_TYPES,
      responseTypes: FALLBACK_RESPONSE_TYPES,
      tokenEndpointAuthMethods: FALLBACK_TOKEN_ENDPOINT_AUTH_METHODS,
    };
  }

  return {
    grantTypes: resolveList(discovery.grant_types_supported, FALLBACK_GRANT_TYPES),
    responseTypes: resolveList(
      discovery.response_types_supported,
      FALLBACK_RESPONSE_TYPES,
    ),
    tokenEndpointAuthMethods: resolveList(
      discovery.token_endpoint_auth_methods_supported,
      FALLBACK_TOKEN_ENDPOINT_AUTH_METHODS,
    ),
  };
}
