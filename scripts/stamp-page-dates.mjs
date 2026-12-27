// Stamps today's date (America/Denver) on every page whose words changed, for the sitemap.
//
//   node scripts/stamp-page-dates.mjs                 pages whose words moved
//   node scripts/stamp-page-dates.mjs /cycles/dalio   those, and the pages named (after a revert)
//
// Run it when src/lib/pageChanges.test.ts is red, on the day you ship, and commit
// src/data/pageChanges.json with the change. Pages whose words did not move keep their date.
// The rendering and the comparison live in that test, so there is one definition of "words".
//
// A revert restores the old words with their old stamp, which the test cannot tell from "never
// changed". Name the pages it changed back. (From Git Bash, set MSYS_NO_PATHCONV=1 first, or it
// rewrites "/cycles/dalio" into a Windows path; the script then refuses.)
//
// Exit: vitest's own code (0 = stamped, or nothing had moved). Refuses in CI.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Denver" }).format(new Date());

const run = spawnSync(
  process.execPath,
  [path.join(root, "node_modules/vitest/vitest.mjs"), "run", "src/lib/pageChanges.test.ts"],
  { cwd: root, stdio: "inherit", env: { ...process.env, PAGE_DATES_STAMP: today, PAGE_DATES_PAGES: process.argv.slice(2).join(" ") } },
);
process.exit(run.status ?? 1);
