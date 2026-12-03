import { readFile, rm } from "node:fs/promises";

import { adminClient, RUN_FILE, type RunInfo, STATE_DIR } from "./env";

/**
 * Remet les brouillons `catalog.*` dans leur état d'avant le test et
 * supprime le compte éditeur de test (et sa ligne `cms_editors`).
 */
export default async function globalTeardown() {
  const admin = adminClient();
  const run = JSON.parse(await readFile(RUN_FILE, "utf8")) as RunInfo;

  const { error } = await admin
    .from("cms_drafts")
    .delete()
    .like("key", "catalog.%");
  if (error) throw error;
  if (run.drafts.length) {
    const { error: restoreError } = await admin
      .from("cms_drafts")
      .insert(run.drafts);
    if (restoreError) throw restoreError;
  }

  await admin.auth.admin.deleteUser(run.userId);
  await rm(STATE_DIR, { recursive: true, force: true });
}
