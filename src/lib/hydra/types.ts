export type HydraPagination = {
  pageSize?: number;
  pageToken?: string;
};

export type {
  CreateJsonWebKeySet,
  ErrorOAuth2,
  GenericError,
  GetVersion200Response,
  HealthStatus,
  IntrospectedOAuth2Token,
  JsonWebKey,
  JsonWebKeySet,
  OAuth2Client,
  OidcConfiguration,
} from "@ory/hydra-client";
