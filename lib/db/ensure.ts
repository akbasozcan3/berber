import { seedDatabase } from "@/lib/db/seed";
import { initDatabase } from "@/lib/db";
import { runSettingsMigrations } from "@/lib/db/settings-migrations";
import { ensure2027ServiceMenu } from "@/lib/db/service-menu-2027";

let seeding: Promise<void> | null = null;

/** Verifies DB connectivity. Full seed runs at build (db:setup), not on every request. */
export async function ensureDb() {
  // Build aşamasında DB bağlantısını anında iptal et (Vercel Build Timeout engelleme)
  if (
    process.env.NEXT_PHASE === "phase-production-build" ||
    process.env.IS_BUILD_PHASE === "true" ||
    process.env.CI === "true"
  ) {
    throw new Error("Next.js Build Phase: Database connection bypassed.");
  }

  await initDatabase();
  await runSettingsMigrations();
  await ensure2027ServiceMenu();

  // Serverless: never seed per request — exhausts Postgres connection limits.
  if (process.env.VERCEL && process.env.RUN_DB_SEED !== "true") return;

  if (!seeding) {
    seeding = seedDatabase();
  }
  await seeding;
}
