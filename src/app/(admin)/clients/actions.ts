"use server";

import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/hydra/adminClient";
import { loadHydraConfigFromEnv } from "@/lib/hydra/config";
import { mapHydraError } from "@/lib/hydra/errors";
import { OAuth2Client } from "@/lib/hydra/types";

function parseClient(formData: FormData): OAuth2Client {
  const splitList = (value: FormDataEntryValue | null) =>
    (value?.toString() ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

  const optionalString = (name: string) =>
    formData.get(name)?.toString().trim() || undefined;

  const optionalBoolean = (name: string) => {
    const value = formData.get(name)?.toString();
    if (value === "true") return true;
    if (value === "false") return false;
    return undefined;
  };

  const optionalJson = (name: string) => {
    const value = formData.get(name)?.toString().trim();
    if (!value) return undefined;

    try {
      return JSON.parse(value);
    } catch {
      throw new Error(`${name} must be valid JSON`);
    }
  };

  return {
    client_id: formData.get("client_id")?.toString() ?? "",
    client_name: optionalString("client_name"),
    client_secret: optionalString("client_secret"),
    client_uri: optionalString("client_uri"),
    logo_uri: optionalString("logo_uri"),
    owner: optionalString("owner"),
    policy_uri: optionalString("policy_uri"),
    tos_uri: optionalString("tos_uri"),
    jwks_uri: optionalString("jwks_uri"),
    jwks: optionalJson("jwks"),
    metadata: optionalJson("metadata"),
    sector_identifier_uri: optionalString("sector_identifier_uri"),
    subject_type: optionalString("subject_type"),
    access_token_strategy: optionalString("access_token_strategy"),
    redirect_uris: splitList(formData.get("redirect_uris")),
    post_logout_redirect_uris: splitList(formData.get("post_logout_redirect_uris")),
    allowed_cors_origins: splitList(formData.get("allowed_cors_origins")),
    grant_types: splitList(formData.get("grant_types")),
    response_types: splitList(formData.get("response_types")),
    scope: formData.get("scope")?.toString() || undefined,
    audience: splitList(formData.get("audience")),
    contacts: splitList(formData.get("contacts")),
    request_uris: splitList(formData.get("request_uris")),
    request_object_signing_alg: optionalString("request_object_signing_alg"),
    token_endpoint_auth_method: optionalString("token_endpoint_auth_method"),
    token_endpoint_auth_signing_alg: optionalString(
      "token_endpoint_auth_signing_alg",
    ),
    userinfo_signed_response_alg: optionalString("userinfo_signed_response_alg"),
    backchannel_logout_uri: optionalString("backchannel_logout_uri"),
    backchannel_logout_session_required: optionalBoolean(
      "backchannel_logout_session_required",
    ),
    frontchannel_logout_uri: optionalString("frontchannel_logout_uri"),
    frontchannel_logout_session_required: optionalBoolean(
      "frontchannel_logout_session_required",
    ),
    skip_consent: optionalBoolean("skip_consent"),
    skip_logout_consent: optionalBoolean("skip_logout_consent"),
    registration_access_token: optionalString("registration_access_token"),
    registration_client_uri: optionalString("registration_client_uri"),
    authorization_code_grant_access_token_lifespan: optionalString(
      "authorization_code_grant_access_token_lifespan",
    ),
    authorization_code_grant_id_token_lifespan: optionalString(
      "authorization_code_grant_id_token_lifespan",
    ),
    authorization_code_grant_refresh_token_lifespan: optionalString(
      "authorization_code_grant_refresh_token_lifespan",
    ),
    client_credentials_grant_access_token_lifespan: optionalString(
      "client_credentials_grant_access_token_lifespan",
    ),
    device_authorization_grant_access_token_lifespan: optionalString(
      "device_authorization_grant_access_token_lifespan",
    ),
    device_authorization_grant_id_token_lifespan: optionalString(
      "device_authorization_grant_id_token_lifespan",
    ),
    device_authorization_grant_refresh_token_lifespan: optionalString(
      "device_authorization_grant_refresh_token_lifespan",
    ),
    implicit_grant_access_token_lifespan: optionalString(
      "implicit_grant_access_token_lifespan",
    ),
    implicit_grant_id_token_lifespan: optionalString(
      "implicit_grant_id_token_lifespan",
    ),
    jwt_bearer_grant_access_token_lifespan: optionalString(
      "jwt_bearer_grant_access_token_lifespan",
    ),
    refresh_token_grant_access_token_lifespan: optionalString(
      "refresh_token_grant_access_token_lifespan",
    ),
    refresh_token_grant_id_token_lifespan: optionalString(
      "refresh_token_grant_id_token_lifespan",
    ),
    refresh_token_grant_refresh_token_lifespan: optionalString(
      "refresh_token_grant_refresh_token_lifespan",
    ),
  };
}

export async function createClientAction(formData: FormData) {
  const config = loadHydraConfigFromEnv();
  const admin = createAdminClient(config);
  const payload = parseClient(formData);

  let created: OAuth2Client | null = null;
  try {
    created = await admin.createClient(payload);
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    const uiError = mapHydraError(error as any);
    throw new Error(`${uiError.title}: ${uiError.detail}`);
  }

  if (created.client_id) {
    const store = await cookies();
    store.set("hydra_created_client_id", created.client_id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 5 * 60,
    });
    if (created.client_secret) {
      store.set("hydra_created_client_secret", created.client_secret, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 5 * 60,
      });
    }
    const createdClientJson = JSON.stringify(created, null, 2);
    if (createdClientJson.length < 3500) {
      store.set("hydra_created_client_json", createdClientJson, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 5 * 60,
      });
    }
  }

  if (created.client_id) {
    revalidatePath("/clients");
    redirect(`/clients/${created.client_id}`);
  }

  revalidatePath("/clients");
  redirect("/clients");
}

export async function clearCreatedClientSecretAction() {
  const store = await cookies();
  store.set("hydra_created_client_secret", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  store.set("hydra_created_client_id", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  store.set("hydra_created_client_json", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function updateClientAction(clientId: string, formData: FormData) {
  const config = loadHydraConfigFromEnv();
  const admin = createAdminClient(config);
  const payload = parseClient(formData);

  let updated: OAuth2Client | null = null;
  try {
    updated = await admin.updateClient(clientId, payload);
  } catch (error) {
    const uiError = mapHydraError(error as any);
    throw new Error(`${uiError.title}: ${uiError.detail}`);
  }

  if (updated.client_secret && updated.client_id) {
    const store = await cookies();
    store.set("hydra_created_client_secret", updated.client_secret, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 5 * 60,
    });
    store.set("hydra_created_client_id", updated.client_id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 5 * 60,
    });
  }

  revalidatePath("/clients");
  redirect(`/clients/${clientId}`);
}

export async function deleteClientAction(clientId: string) {
  const config = loadHydraConfigFromEnv();
  const admin = createAdminClient(config);

  try {
    await admin.deleteClient(clientId);
  } catch (error) {
    const uiError = mapHydraError(error as any);
    throw new Error(`${uiError.title}: ${uiError.detail}`);
  }

  revalidatePath("/clients");
  redirect("/clients");
}

export async function confirmDeleteClientAction(clientId: string, formData: FormData) {
  const confirm = formData.get("confirm")?.toString();
  if (confirm !== clientId) {
    throw new Error("Confirmation does not match client ID");
  }

  await deleteClientAction(clientId);
}
