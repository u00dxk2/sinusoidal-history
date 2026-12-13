// Can a reader send a cycle to someone, and does the link they send carry the verdict? (I-113)
//
//   node scripts/check-send-cycle.mjs [origin] [--frames <dir>]
//
// origin defaults to https://sinusoidalhistory.com. Exit 0 all PASS, 3 any FAIL, 2 bad usage.
// For every cycle in src/data/cycles.json, at 390x664, 320x568 and 1280x800, on two surfaces:
// the focused card (/?focus=<id>) and the cycle page (/cycles/<slug>):
//   1. present: exactly one visible [data-send-cycle="<id>"] button, at least 44px tall, inside the
//      page's width;
//   2. share: with navigator.share stubbed, a click calls it once with EXACTLY {url: <the cycle
//      page>} (no title, no text), and nothing is written to the clipboard;
//   3. cancel: with navigator.share rejecting AbortError (the reader closed the sheet), nothing
//      is copied and the status stays empty;
//   4. copy: with navigator.share absent, a click writes exactly that url, and the role="status"
//      reads "Link copied.";
//   5. blocked: with share absent and the clipboard rejecting, the status reads the failure words
//      and the link itself is on the page to copy by hand.
// Once per cycle and size, on the card with a moved peak (/?focus=<id>&peak.<id>=<peak+5>):
//   6. the note that the link opens the published cycle shows, fits the control's row, and the
//      control is exactly as tall as without it (the I-086 fault was a note that moved the slider).
//      Without a moved slider there is no note.
// Once per cycle, over plain HTTP:
//   7. the sent page's og:title, og:description and og:image:alt read exactly the reviewed words in
//      src/lib/sentPreviews.json, and its og:image is /og?cycle=<id>.
//
// The stubs stand in for the OS share sheet, which no headless browser opens. Not seen: the real
// sheet on a phone, the pixels of the card image (leg 7 reads its alt text), what any messaging app
// renders from the preview, and whether the wording reads well.
// Red arm: production ae35bd36, which has no control: 10/70 PASS, all 60 leg-1 reads FAIL.
import { chromium } from "./lib/no-analytics-playwright.mjs";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
let framesDir = null;
const f = args.indexOf("--frames");
if (f !== -1) {
  framesDir = args[f + 1];
  args.splice(f, 2);
}
if (args.length > 1 || args.some((a) => a.startsWith("--")) || (f !== -1 && !framesDir)) {
  console.error("check-send-cycle: usage: [origin] [--frames <dir>]");
  process.exit(2);
}
if (framesDir) mkdirSync(framesDir, { recursive: true });
const origin = (args[0] ?? "https://sinusoidalhistory.com").replace(/\/$/, "");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (rel) => JSON.parse(readFileSync(join(root, rel), "utf8"));
const cycles = readJson("src/data/cycles.json");
const reviewed = readJson("src/lib/sentPreviews.json");
const slugOf = (id) => id.replace(/_/g, "-");
// Built here, not imported from the product, so a wrong path in the product cannot agree with itself.
const sentUrl = (id) => `https://sinusoidalhistory.com/cycles/${slugOf(id)}`;
const COPIED = "Link copied.";
const BLOCKED = "Couldn't copy. Here is the link:";
const NOTE = "The link opens the published cycle.";

const results = [];
const check = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};

// mode: "share" | "cancel" | "copy" | "blocked". Runs before any page script.
const stub = (mode) => {
  window.__sent = { shares: [], writes: [] };
  const share = async (data) => {
    window.__sent.shares.push(data);
    if (mode === "cancel") throw new DOMException("cancelled", "AbortError");
  };
  const hasShare = mode === "share" || mode === "cancel";
  Object.defineProperty(navigator, "share", { configurable: true, value: hasShare ? share : undefined });
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText: async (text) => {
        if (mode === "blocked") throw new DOMException("blocked", "NotAllowedError");
        window.__sent.writes.push(text);
      },
    },
  });
};

console.log(`origin ${origin} · ${cycles.length} cycles`);
const browser = await chromium.launch();
for (const [w, h] of [[390, 664], [320, 568], [1280, 800]]) {
  for (const { id, reference_peak_year: peak } of cycles) {
    const url = sentUrl(id);
    const open = async (path, mode) => {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.addInitScript(stub, mode);
      await page.goto(`${origin}${path}`, { waitUntil: "load" });
      await page.locator(`[data-send-cycle="${id}"]:visible`).first().waitFor({ timeout: 5000 }).catch(() => {});
      return page;
    };
    const rootOf = (page) => page.locator(`[data-send-cycle-root="${id}"]`);
    let plainHeight = null;

    for (const [surface, path] of [["card", `/?focus=${id}`], ["page", `/cycles/${slugOf(id)}`]]) {
      const tag = `${w}x${h} ${surface} ${id}`;
      for (const mode of ["share", "cancel", "copy", "blocked"]) {
        const page = await open(path, mode);
        try {
          const button = page.locator(`[data-send-cycle="${id}"]:visible`);
          const count = await button.count();
          if (mode === "share") {
            const box = count === 1 ? await button.boundingBox() : null;
            check(
              `${tag}: one visible control, >= 44px tall, inside the page`,
              count === 1 && box.height >= 44 && box.x >= 0 && box.x + box.width <= w,
              `count=${count} height=${box?.height ?? "none"}`
            );
          }
          if (count !== 1) {
            if (mode !== "share") check(`${tag}: ${mode}`, false, "no single control to press");
            break; // leg 1 has already failed; the other modes would only wait for the same absence
          }
          if (surface === "card" && mode === "share") plainHeight = (await rootOf(page).boundingBox()).height;
          await button.click();
          await page.waitForTimeout(250);
          const { shares, writes } = await page.evaluate(() => window.__sent);
          const status = ((await rootOf(page).locator('[role="status"]').textContent()) ?? "").trim();
          const link = rootOf(page).locator("[data-send-link]:visible");
          const links = await link.count();
          const shown = links === 1 ? (await link.textContent()).trim() : null;
          const seen = `shares=${JSON.stringify(shares)} writes=${JSON.stringify(writes)} status=${JSON.stringify(status)} link=${JSON.stringify(shown)}`;
          const sharedOnce = JSON.stringify(shares) === JSON.stringify([{ url }]);
          if (mode === "share") check(`${tag}: share`, sharedOnce && writes.length === 0 && status === "" && links === 0, seen);
          if (mode === "cancel") check(`${tag}: cancel`, sharedOnce && writes.length === 0 && status === "" && links === 0, seen);
          if (mode === "copy") check(`${tag}: copy`, JSON.stringify(writes) === JSON.stringify([url]) && status === COPIED && links === 0, seen);
          if (mode === "blocked") check(`${tag}: blocked`, writes.length === 0 && status === BLOCKED && shown === url, seen);
          if (framesDir && mode === "blocked") {
            await rootOf(page).scrollIntoViewIfNeeded();
            await page.screenshot({ path: join(framesDir, `${w}x${h}-${surface}-${id}-blocked.png`) });
          }
          if (mode === "copy" && surface === "card") {
            check(`${tag}: no note while the sliders are at the published values`, (await rootOf(page).locator("[data-send-note]").count()) === 0);
          }
        } finally {
          await page.close();
        }
      }
    }

    const tag = `${w}x${h} moved ${id}`;
    if (plainHeight === null) {
      check(tag, false, "no control on the card to compare with");
      continue;
    }
    const page = await open(`/?focus=${id}&peak.${id}=${peak + 5}`, "share");
    try {
      const m = await rootOf(page).evaluate((el) => {
        const note = el.querySelector("[data-send-note]");
        const row = el.firstElementChild.getBoundingClientRect();
        const n = note?.getBoundingClientRect();
        return {
          text: note?.textContent.trim() ?? null,
          height: el.getBoundingClientRect().height,
          fits: !!n && n.top >= row.top - 0.5 && n.bottom <= row.bottom + 0.5 && n.right <= innerWidth,
        };
      });
      check(`${tag}: the note shows, fits its row and moves nothing`, m.text === NOTE && m.fits && Math.abs(m.height - plainHeight) < 0.5, `${JSON.stringify(m)} plain=${plainHeight}`);
      if (framesDir) await page.screenshot({ path: join(framesDir, `${w}x${h}-moved-${id}.png`) });
    } finally {
      await page.close();
    }
  }
}

// The preview, parsed by the browser's own HTML parser, so entities are decoded.
const reader = await browser.newPage();
for (const { id } of cycles) {
  const res = await fetch(`${origin}/cycles/${slugOf(id)}`);
  const got = await reader.evaluate((html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const all = (p) => [...doc.querySelectorAll(`meta[property="${p}"]`)].map((m) => m.content);
    return { title: all("og:title"), description: all("og:description"), card: all("og:image:alt"), image: all("og:image") };
  }, await res.text());
  const want = reviewed[id];
  const bad = ["title", "description", "card"].filter((k) => got[k].length !== 1 || got[k][0] !== want?.[k]);
  const imageOk = got.image.length === 1 && got.image[0].endsWith(`/og?cycle=${id}`);
  check(`preview ${id}: the reviewed words and this cycle's card`, res.ok && bad.length === 0 && imageOk, `HTTP ${res.status} ${bad.length ? bad.map((k) => `${k}: ${JSON.stringify(got[k])}`).join(" ") : "exact"} image=${got.image}`);
}
await browser.close();

const passed = results.filter(Boolean).length;
console.log(`${passed}/${results.length} PASS (${cycles.length} cycles)`);
process.exit(passed === results.length ? 0 : 3);
