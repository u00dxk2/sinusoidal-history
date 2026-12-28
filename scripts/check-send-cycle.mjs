// Can a reader send a cycle to someone, and does the link they send carry the verdict? (I-113)
//
//   node scripts/check-send-cycle.mjs [origin] [--frames <dir>] [--size WxH]
//
// origin defaults to https://sinusoidalhistory.com. --size replaces the four default sizes with one.
// Exit 0 all PASS, 3 any FAIL, 2 bad usage.
// For every cycle in src/data/cycles.json, at 390x664, 320x568 and 1280x800, on two surfaces:
// the focused card (/?focus=<id>) and the cycle page (/cycles/<slug>):
//   1. present: exactly one visible [data-send-cycle="<id>"] button, at least 44px tall, inside the
//      page's width, and no moved-slider note;
//   2. share: with navigator.share stubbed, a click calls it once with EXACTLY {url: <the cycle
//      page>} (no title, no text); nothing is copied and nothing is said;
//   3. abort: with navigator.share rejecting AbortError (the reader closed the sheet, or an in-app
//      browser has no targets), nothing is copied and the link is shown;
//   4. refused: with navigator.share rejecting NotAllowedError, the url is copied and said so;
//   5. copy: with navigator.share absent, the same;
//   6. blocked: with share absent and the clipboard rejecting, the url was tried and the link is
//      shown; a second press that the browser never answers leaves it shown.
//   The copy leg presses with the keyboard (Tab focus and Enter), the others with a click. The button
//   in every leg, and the link in the blocked leg, are found by role and name, so one hidden from
//   assistive technology fails there.
//   "Said so" is exactly "Link copied."; "shown" is exactly one visible link to the url, reading the
//   url, inside a role="status" that reads "Here is the link: <url>".
// At 256x600 (a 320px phone at 125% zoom) only the card is read, with legs 1 and 2 and leg 7.
// Once per cycle, at all four sizes, on the card with a
// moved peak (/?focus=<id>&peak.<id>=<peak+5>):
//   7. the note "Sends the published cycle." shows, fits the control's row, describes the button,
//      and the control is exactly as tall as without it; after a copy the words are
//      "Published cycle link copied.". With a moved period instead, after a blocked copy, the note
//      still shows and nothing says copied.
//      (That a live drag moves no slider is check-focused-calibrate.mjs leg 4, not this script.)
// Once per cycle, over plain HTTP:
//   8. the sent page's og:title, og:description and og:image:alt read exactly the reviewed words in
//      src/lib/sentPreviews.json, its og:image is exactly this site's /og?cycle=<id>, and that path
//      answers with a PNG.
//
// The stubs stand in for the OS share sheet, which no headless browser opens. Not seen: the real
// sheet on a phone, the words drawn in the card image (leg 8 reads its alt text), what any
// messaging app renders or clips from the preview, text enlarged beyond browser zoom, a press
// before the page has hydrated, a result that lands after the card was closed, how long the words
// stay, whether the PNG body is a valid image, and whether the wording reads well.
// Red arms, 2026-12-13: production ae35bd36 (no control) and a build with one fault per leg; the
// outputs are in docs/daily/2026-12-13-prelaunch.md.
import { chromium } from "./lib/no-analytics-playwright.mjs";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
let framesDir = null;
let sizes = [[390, 664], [320, 568], [1280, 800], [256, 600]];
const s = args.indexOf("--size");
if (s !== -1) {
  const m = /^(\d{3,4})x(\d{3,4})$/.exec(args[s + 1] ?? "");
  if (!m) {
    console.error("check-send-cycle: --size needs WxH, e.g. 320x568");
    process.exit(2);
  }
  sizes = [[Number(m[1]), Number(m[2])]];
  args.splice(s, 2);
}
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
const SITE = "https://sinusoidalhistory.com";
const sentUrl = (id) => `${SITE}/cycles/${slugOf(id)}`;
const NOTE = "Sends the published cycle.";

const results = [];
const check = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};

// What each press must leave behind: the calls made, the copied words, and whether the link shows.
const MODES = {
  share: { share: "ok", shares: 1, writes: 0, copied: "", link: false },
  abort: { share: "AbortError", shares: 1, writes: 0, copied: "", link: true },
  refused: { share: "NotAllowedError", shares: 1, writes: 1, copied: "Link copied.", link: false },
  copy: { share: null, shares: 0, writes: 1, copied: "Link copied.", link: false },
  blocked: { share: null, clipboard: "blocked", shares: 0, writes: 1, copied: "", link: true },
};
// Runs before any page script.
const stub = ({ share, clipboard }) => {
  window.__sent = { shares: [], writes: [] };
  const fake = async (data) => {
    window.__sent.shares.push(data);
    if (share !== "ok") throw new DOMException("stub", share);
  };
  Object.defineProperty(navigator, "share", { configurable: true, value: share ? fake : undefined });
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText: async (text) => {
        window.__sent.writes.push(text);
        if (clipboard !== "blocked") return;
        if (window.__sent.writes.length > 1) await new Promise(() => {}); // never answered
        throw new DOMException("stub", "NotAllowedError");
      },
    },
  });
};
const read = (page, id) =>
  page.evaluate((cycleId) => {
    const el = document.querySelector(`[data-send-cycle-root="${cycleId}"]`);
    const flat = (n) => (n?.textContent ?? "").replace(/\s+/g, " ").trim();
    const line = el.querySelector('[data-send-link][role="status"]');
    const links = [...el.querySelectorAll("a")].filter((a) => a.getClientRects().length > 0);
    const row = el.firstElementChild.getBoundingClientRect();
    const note = el.querySelector("[data-send-note]");
    // The note's BLOCK (its line boxes), not the inline span: an inline box's rect is the font's
    // content area, which runs past its line height, so a span that fits reads as overflowing.
    const n = note?.parentElement.getBoundingClientRect();
    return {
      ...window.__sent,
      copied: flat(el.querySelector('[data-send-copied][role="status"]')),
      line: flat(line),
      links: links.map((a) => [a.href, flat(a), line.contains(a)]),
      note: note ? flat(note) : null,
      described: !!note && el.querySelector("button").getAttribute("aria-describedby") === note.id,
      fits: !!n && n.top >= row.top - 0.5 && n.bottom <= row.bottom + 0.5 && n.left >= row.left && n.right <= row.right + 0.5,
      box: n ? [n.top - row.top, row.bottom - n.bottom, n.left - row.left, row.right - n.right].map((v) => Math.round(v * 10) / 10) : null,
      height: el.getBoundingClientRect().height,
    };
  }, id);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const linkShown = (r, url) => same(r.links, [[url, url, true]]) && r.line === `Here is the link: ${url}`;
const linkAbsent = (r) => r.links.length === 0 && r.line === "";

console.log(`origin ${origin} · ${cycles.length} cycles`);
const browser = await chromium.launch();
// The sizes run side by side, two cycles at a time in each: one after another, the whole check ran
// past the 10 minutes a due read may take (I-113, 2026-12-28). Every page is its own context, so
// no two share stubs or focus. Up to 8 pages are open at once: about 6.5 GB, so queue it with
// --mem 8 (heavy-gate). The output is interleaved; each line names its size and cycle.
await Promise.all(sizes.map(async ([w, h]) => {
  const queue = [...cycles];
  const worker = async () => {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const { id, reference_peak_year: peak, period_years: period } = next;
    const url = sentUrl(id);
    const open = async (path, mode) => {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.addInitScript(stub, MODES[mode]);
      await page.goto(`${origin}${path}`, { waitUntil: "load" });
      await page.locator(`[data-send-cycle="${id}"]:visible`).first().waitFor({ timeout: 5000 }).catch(() => {});
      return page;
    };
    const button = (page) => page.locator(`[data-send-cycle="${id}"]:visible`);
    const frame = async (page, name) => {
      if (!framesDir) return;
      await button(page).scrollIntoViewIfNeeded();
      await page.screenshot({ path: join(framesDir, `${w}x${h}-${name}-${id}.png`) });
    };
    let plainHeight = null;

    for (const [surface, path] of [["card", `/?focus=${id}`], ["page", `/cycles/${slugOf(id)}`]]) {
      const tag = `${w}x${h} ${surface} ${id}`;
      // 256 wide is for the note's fit only; one unpressed read of the card gives its plain height.
      if (w === 256 && surface === "page") continue;
      for (const mode of w === 256 ? ["share"] : Object.keys(MODES)) {
        const page = await open(path, mode);
        try {
          const count = await button(page).count();
          if (mode === "share") {
            const box = count === 1 ? await button(page).boundingBox() : null;
            const before = count === 1 ? await read(page, id) : null;
            if (surface === "card") plainHeight = before?.height ?? null;
            check(
              `${tag}: one visible control, >= 44px tall, inside the page, no note`,
              count === 1 && box.height >= 44 && box.x >= 0 && box.x + box.width <= w && before.note === null,
              `count=${count} height=${box?.height ?? "none"}`
            );
            if (count === 1) await frame(page, surface);
          }
          if (count !== 1) {
            if (mode !== "share") check(`${tag}: ${mode}`, false, "no single control to press");
            break; // leg 1 has already failed; the other modes would only wait for the same absence
          }
          const named = page.locator(`[data-send-cycle-root="${id}"]`).getByRole("button", { name: "Send this cycle", exact: true });
          if ((await named.count()) !== 1) {
            check(`${tag}: ${mode}`, false, "no button with the accessible name \"Send this cycle\"");
            continue;
          }
          if (mode === "copy") {
            // Reached by Tab from the focusable just before it, so a button out of the Tab order fails.
            await named.focus();
            await page.keyboard.press("Shift+Tab");
            await page.keyboard.press("Tab");
            await page.keyboard.press("Enter");
          } else await named.click();
          await page.waitForTimeout(250);
          const r = await read(page, id);
          const want = MODES[mode];
          check(
            `${tag}: ${mode}`,
            same(r.shares, want.shares ? [{ url }] : []) &&
              same(r.writes, want.writes ? [url] : []) &&
              r.copied === want.copied &&
              (want.link ? linkShown(r, url) : linkAbsent(r)),
            `shares=${JSON.stringify(r.shares)} writes=${JSON.stringify(r.writes)} copied=${JSON.stringify(r.copied)} line=${JSON.stringify(r.line)}`
          );
          if (mode === "blocked") {
            await frame(page, `${surface}-blocked`);
            await named.click();
            await page.waitForTimeout(250);
            const again = await read(page, id);
            const byRole = await page.locator(`[data-send-cycle-root="${id}"]`).getByRole("link", { name: url, exact: true }).count();
            check(`${tag}: a second, unanswered press leaves the link`, again.writes.length === 2 && linkShown(again, url) && byRole === 1, `writes=${again.writes.length} line=${JSON.stringify(again.line)} byRole=${byRole}`);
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
    for (const mode of ["copy", "blocked"]) {
      const moved = mode === "copy" ? `peak.${id}=${peak + 5}` : `period.${id}=${period + 2}`;
      const page = await open(`/?focus=${id}&${moved}`, mode);
      try {
        const before = await read(page, id);
        if (mode === "copy") {
          check(
            `${tag}: the note shows, fits its row, describes the button and adds no height`,
            before.note === NOTE && before.fits && before.described && Math.abs(before.height - plainHeight) < 0.5,
            `note=${JSON.stringify(before.note)} fits=${before.fits} margins(top,bottom,left,right)=${JSON.stringify(before.box)} described=${before.described} height=${before.height} plain=${plainHeight}`
          );
          await frame(page, "moved");
        }
        await button(page).click();
        await page.waitForTimeout(250);
        const after = await read(page, id);
        const ok =
          mode === "copy"
            ? after.copied === "Published cycle link copied." && same(after.writes, [url]) && linkAbsent(after)
            : after.note === NOTE && after.copied === "" && linkShown(after, url);
        check(`${tag}: ${mode}`, ok, `copied=${JSON.stringify(after.copied)} note=${JSON.stringify(after.note)} line=${JSON.stringify(after.line)}`);
      } finally {
        await page.close();
      }
    }
  }
  };
  await Promise.all([worker(), worker()]);
}));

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
  const bad = ["title", "description", "card"].filter((k) => !same(got[k], [want?.[k]]));
  const png = await fetch(`${origin}/og?cycle=${id}`);
  const pngOk = png.ok && (png.headers.get("content-type") ?? "").startsWith("image/png");
  check(
    `preview ${id}: the reviewed words and this cycle's card`,
    res.ok && bad.length === 0 && same(got.image, [`${SITE}/og?cycle=${id}`]) && pngOk,
    `HTTP ${res.status} ${bad.length ? bad.map((k) => `${k}: ${JSON.stringify(got[k])}`).join(" ") : "exact"} image=${got.image} card HTTP ${png.status}`
  );
}
await browser.close();

const passed = results.filter(Boolean).length;
console.log(`${passed}/${results.length} PASS (${cycles.length} cycles)`);
process.exit(passed === results.length ? 0 : 3);
