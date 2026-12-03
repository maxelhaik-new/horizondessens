import { existsSync } from "node:fs";

import { createClient } from "@supabase/supabase-js";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export const STATE_DIR = "tests/catalogue/.auth";
export const STORAGE_STATE = `${STATE_DIR}/editeur.json`;
export const RUN_FILE = `${STATE_DIR}/run.json`;

/** Données d'un passage : compte de test et brouillons d'avant le test. */
export type RunInfo = {
  userId: string;
  drafts: { key: string; value: unknown }[];
};

export function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret)
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SECRET_KEY sont requis (.env.local).",
    );
  return createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
