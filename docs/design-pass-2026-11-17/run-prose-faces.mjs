// I-093 (2026-11-28): every check for the prose-page face move in ONE heavy-gate admission.
//
//   node docs/design-pass-2026-11-17/run-prose-faces.mjs
//
// 1. Snaps production's rendered text on the four prose pages (the "before": production is in sync
//    with the base tree, check-deployed-sha-drift at the start of the day).
// 2. Builds the working tree with the flag on (`next build`, NEXT_PUBLIC_DESIGN_PASS_VARIANT=a) and
//    serves it on 127.0.0.1:3932.
// 3. On the build: scripts/check-pass-faces.mjs (every text element in a loaded pass face),
//    scripts/check-glyph-source.mjs on / and /methods (which font draws each probed character;
//    /cycles is out of this batch, I-093), scripts/check-entry-folds.mjs at 320x568, 360x560 and
//    390x664, and scripts/check-rendered-text.mjs diff of each page against its production snapshot.
// 4. Stops the server's whole process tree.
//
// Blind to: a process that binds the port during the build AND keeps our own server alive (it
// refuses one that answers before the build, and fails when our child has exited, before or after
// the legs); whether production is still the base tree when the snapshots are taken (read
// check-deployed-sha-drift first); the error screen (nothing throws on demand); and production
// folds after the deploy (run check-entry-folds live). Run it through heavy-run.mjs, one at a time.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..", "..");
const next = join(root, "node_modules/next/dist/bin/next");
const script = (name) => join(root, "scripts", name);
const PROD = "https://sinusoidalhistory.com";
const PORT = 3932;
const LOCAL = `http://127.0.0.1:${PORT}`;
const ENV = { NEXT_PUBLIC_DESIGN_PASS_VARIANT: "a" };
const PAGES = ["/cycles", "/methods", "/about", "/colophon"];
const out = join(root, "tmp", "prose-faces");
mkdirSync(out, { recursive: true });
const snapFile = (p) => join(out, `before${p.replace(/\//g, "-")}.txt`);

function run(label, args, env = {}) {
  return new Promise((done) => {
    console.log(`\n--- ${label}`);
    const child = spawn(process.execPath, args, { cwd: root, env: { ...process.env, ...env }, stdio: "inherit" });
    child.on("exit", (code) => done(code ?? 1));
  });
}
const stopTree = (pid) =>
  new Promise((done) => {
    const k = spawn("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" });
    k.on("exit", () => done());
    k.on("error", () => done());
  });
async function answers() {
  try {
    return (await fetch(`${LOCAL}/`)).ok;
  } catch {
    return false;
  }
}

const codes = {};
for (const p of PAGES) codes[`snap ${p}`] = await run(`snap production ${p}`, [script("check-rendered-text.mjs"), "snap", PROD + p, snapFile(p)]);
if (await answers()) {
  console.log(`RESULT: FAIL — something already answers on ${LOCAL}; refusing to read evidence from it`);
  process.exit(1);
}
codes.build = await run("next build (flag ON, a)", [next, "build"], ENV);
if (codes.build) {
  console.log("RESULT: FAIL — the build failed");
  process.exit(1);
}
const server = spawn(process.execPath, [next, "start", "-p", String(PORT), "-H", "127.0.0.1"], {
  cwd: root,
  env: { ...process.env, ...ENV },
  stdio: "ignore",
});
console.log(`server pid ${server.pid}`);
try {
  const until = Date.now() + 60000;
  let up = false;
  while (Date.now() < until && server.exitCode === null) {
    if ((up = await answers())) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  // Something that bound the port DURING the build would answer while our own `next start` dies
  // on EADDRINUSE (Codex r1 on 5d98d14). So the answer only counts if our child is still running a
  // moment later, and again after the last leg.
  if (up) await new Promise((r) => setTimeout(r, 3000));
  codes.serve = up && server.exitCode === null ? 0 : 1;
  if (codes.serve) console.log(`the server ${up ? `we started exited (code ${server.exitCode}); another process answered` : "did not answer"}; not measured`);
  if (!codes.serve) {
    codes.faces = await run("pass faces (build)", [script("check-pass-faces.mjs"), LOCAL, "--json", join(out, "faces-build.json")]);
    // /cycles is out of the batch (its 360x560 fold, I-093), so its arrows still fall back here.
    codes.glyphs = await run("glyph source (build)", [script("check-glyph-source.mjs"), LOCAL, "--paths", "/,/methods", "--json", join(out, "glyphs-build.json")]);
    for (const [w, h] of [[320, 568], [360, 560], [390, 664]]) {
      codes[`folds ${w}`] = await run(`entry folds ${w}x${h} (build)`, [script("check-entry-folds.mjs"), LOCAL, "--width", String(w), "--height", String(h)]);
    }
    for (const p of PAGES) codes[`text ${p}`] = await run(`rendered text ${p}: production -> build`, [script("check-rendered-text.mjs"), "diff", snapFile(p), LOCAL + p]);
    codes.serveAtEnd = server.exitCode === null ? 0 : 1;
  }
} finally {
  await stopTree(server.pid);
  console.log(`stopped server tree ${server.pid}`);
}
console.log(`\nexits: ${JSON.stringify(codes)}`);
const required = ["build", "serve", "serveAtEnd", "faces", "glyphs", "folds 320", "folds 360", "folds 390", ...PAGES.map((p) => `text ${p}`)];
const missing = required.filter((k) => !(k in codes));
if (missing.length) console.log(`not run: ${missing.join(", ")}`);
const ok = missing.length === 0 && Object.values(codes).every((c) => c === 0);
console.log(`RESULT: ${ok ? "PASS" : "FAIL"}`);
process.exit(ok ? 0 : 1);
