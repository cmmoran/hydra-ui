"use server";

import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect";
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

  return {
    client_id: formData.get("client_id")?.toString() ?? "",
    client_name: formData.get("client_name")?.toString() || undefined,
    redirect_uris: splitList(formData.get("redirect_uris")),
    grant_types: splitList(formData.get("grant_types")),
    response_types: splitList(formData.get("response_types")),
    scope: formData.get("scope")?.toString() || undefined,
    audience: splitList(formData.get("audience")),
    owner: formData.get("owner")?.toString() || undefined,
    token_endpoint_auth_method:
      formData.get("token_endpoint_auth_method")?.toString() || undefined,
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

  if (created.client_secret && created.client_id) {
    const store = await cookies();
    store.set("hydra_created_client_secret", created.client_secret, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 5 * 60,
    });
    store.set("hydra_created_client_id", created.client_id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 5 * 60,
    });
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
}

export async function updateClientAction(clientId: string, formData: FormData) {
  const config = loadHydraConfigFromEnv();
  const admin = createAdminClient(config);
  const payload = parseClient(formData);

  try {
    await admin.updateClient(clientId, payload);
  } catch (error) {
    const uiError = mapHydraError(error as any);
    throw new Error(`${uiError.title}: ${uiError.detail}`);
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
