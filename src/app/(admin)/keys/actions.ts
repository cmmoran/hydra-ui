"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/hydra/adminClient";
import { loadHydraConfigFromEnv } from "@/lib/hydra/config";
import { mapHydraError } from "@/lib/hydra/errors";
import { JsonWebKey, JsonWebKeySet } from "@/lib/hydra/types";

function parseJwkSet(formData: FormData): { setId: string; jwk: JsonWebKeySet } {
  const setId = formData.get("set_id")?.toString() ?? "";
  const keysRaw = formData.get("keys")?.toString() ?? "";
  let keys: Array<JsonWebKey> = [];

  if (keysRaw.trim()) {
    const parsed = JSON.parse(keysRaw) as unknown;
    if (!Array.isArray(parsed)) {
      throw new Error("Keys must be a JSON array");
    }
    keys = parsed as Array<JsonWebKey>;
  }

  return { setId, jwk: { keys } };
}

export async function createJwkSetAction(formData: FormData) {
  const config = loadHydraConfigFromEnv();
  const admin = createAdminClient(config);

  try {
    const { setId, jwk } = parseJwkSet(formData);
    await admin.createJwkSet(setId, jwk);
  } catch (error) {
    const uiError = mapHydraError(error as any);
    throw new Error(`${uiError.title}: ${uiError.detail}`);
  }

  revalidatePath("/keys");
  redirect("/keys");
}

export async function rotateJwkSetAction(setId: string) {
  const config = loadHydraConfigFromEnv();
  const admin = createAdminClient(config);

  try {
    await admin.rotateJwkSet(setId);
  } catch (error) {
    const uiError = mapHydraError(error as any);
    throw new Error(`${uiError.title}: ${uiError.detail}`);
  }

  revalidatePath("/keys");
  redirect("/keys");
}

export async function deleteJwkSetAction(setId: string) {
  const config = loadHydraConfigFromEnv();
  const admin = createAdminClient(config);

  try {
    await admin.deleteJwkSet(setId);
  } catch (error) {
    const uiError = mapHydraError(error as any);
    throw new Error(`${uiError.title}: ${uiError.detail}`);
  }

  revalidatePath("/keys");
  redirect("/keys");
}
