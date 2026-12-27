// Stamps today's date (America/Denver) on every page whose words changed, for the sitemap.
//
//   node scripts/stamp-page-dates.mjs
//
// Run it when src/lib/pageChanges.test.ts is red, on the day you ship, and commit
// src/data/pageChanges.json with the change. Pages whose words did not move keep their date.
// The rendering and the comparison live in that test, so there is one definition of "words".
//
// Exit: vitest's own code (0 = stamped, or nothing had moved).
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Denver" }).format(new Date());

const run = spawnSync(
  process.execPath,
  [path.join(root, "node_modules/vitest/vitest.mjs"), "run", "src/lib/pageChanges.test.ts"],
  { cwd: root, stdio: "inherit", env: { ...process.env, PAGE_DATES_STAMP: today } },
);
process.exit(run.status ?? 1);
