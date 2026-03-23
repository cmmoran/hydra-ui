"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/hydra/adminClient";
import { loadHydraConfigFromEnv } from "@/lib/hydra/config";
import { mapHydraError } from "@/lib/hydra/errors";
import { JsonWebKeySet } from "@/lib/hydra/types";

function parseJwkSet(formData: FormData): { setId: string; jwk: JsonWebKeySet } {
  const setId = formData.get("set_id")?.toString() ?? "";
  const keysRaw = formData.get("keys")?.toString() ?? "";
  let keys: Array<Record<string, unknown>> = [];

  if (keysRaw.trim()) {
    keys = JSON.parse(keysRaw) as Array<Record<string, unknown>>;
  }

  return { setId, jwk: { keys } as JsonWebKeySet };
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
