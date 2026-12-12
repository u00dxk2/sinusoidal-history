// The focused cycle card on the Facets tab: can a phone reader see the curve move while dragging?
//
//   node scripts/check-focused-calibrate.mjs [origin] [--frames <dir>]
//
// origin defaults to https://sinusoidalhistory.com. Exit 0 all PASS, 3 any FAIL.
// For each paired cycle at /?focus=<id> (Facets tab), at 390x664, 320x568 and 1280x800:
//   1. order: both sliders come BEFORE the description and the "Peak calibration" text in the DOM
//      (reading and focus order). DOM only: where things are painted is legs 2-3 and the frames;
//   2. span: the chart's top and the peak slider's bottom fit one screen (the measure
//      check-calibrate-tab.mjs takes on the Calibrate tab);
//   3. drag: the "Reference peak year" slider (found by its label) is dragged with a real pointer;
//      while it is held, the chart's top and the slider are inside the viewport AND the theory
//      curve (data-curve="theory", never the late-loading data path) differs from before;
//   4. hold still (I-086, added 2026-12-12): for BOTH sliders ("Reference peak year", then
//      "Period (years)"), the label stays on one line and the slider's track top moves no more
//      than 2px, read before the drag, mid-drag and after release. Red arm: production af109df
//      with `--size 240x600`, where the "published <year>" note joined the label's row on the
//      first step: label lines 1/2/2, slider top +17.9..18.9px, 29 FAIL of 90. (At 280 and 320 the
//      same build passed: the fault sat below the narrowest phone, but browser zoom reaches it.)
//   5. says the published value (I-112, added 2026-12-12): for BOTH sliders, the role="slider"
//      node itself (aria-valuetext plus any aria-describedby text) reads EXACTLY the wording this
//      script builds: before the drag, at the published value, only the value ("1789", "75 years");
//      after it, the distance from the published value ("1807, 18 years after the published 1789").
//      Red arm: production 189b186, whose thumbs carry no aria-valuetext (63/81, 18 leg-5 FAILs).
//      Not seen: what a given screen reader speaks, the computed accessible description (an
//      aria-hidden child of a describedby target is read as text), and the Calibrate tab, which
//      renders the same SliderRow.
//      --size WxH (repeatable) replaces the default sizes.
// Hardened after Codex r1 on 35b22e6 (6 findings, all in this checker and its test); narrowed after
// r2 on dc7d921 (leg 1 is DOM order only). Not seen: paint (a zero-opacity or clipped curve, or
// text repositioned by CSS between chart and slider without moving the slider, passes leg 1; the
// span leg still measures the slider's distance from the chart, and the frames are the person's
// read), touch input.
// --frames <dir> saves a before and a mid-drag screenshot per cycle and size, for a person to read.
// Written 2026-11-16 (the 11-15 journey walk's top finding). Red arm: production 697d6d0f/980737c,
// where the description and a ~20-line peak-calibration paragraph sat between chart and sliders
// (phone spans 686-1071px, measured at P1). It checks that the drag is VISIBLE; whether a reader
// understands it is a walk's job. Not seen: touch events (a mouse pointer drives the drag), and
// the Calibrate tab (check-calibrate-tab.mjs covers it).
import { chromium } from "./lib/no-analytics-playwright.mjs";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Codex r1 #1/#6: parse positionally so an origin alone is honoured, and refuse a bare --frames.
const args = process.argv.slice(2);
let framesDir = null;
const sizes = [];
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--frames") {
    framesDir = args[++i];
    if (!framesDir || framesDir.startsWith("--")) {
      console.error("check-focused-calibrate: --frames needs a directory");
      process.exit(2);
    }
  } else if (args[i] === "--size") {
    const m = /^(\d{3,4})x(\d{3,4})$/.exec(args[++i] ?? "");
    if (!m || Number(m[1]) < 200 || Number(m[2]) < 400) {
      console.error("check-focused-calibrate: --size needs WxH with W >= 200 and H >= 400, e.g. 280x653");
      process.exit(2);
    }
    sizes.push([Number(m[1]), Number(m[2])]);
  } else if (args[i].startsWith("--")) {
    console.error(`check-focused-calibrate: unknown flag ${args[i]}`);
    process.exit(2);
  } else positional.push(args[i]);
}
if (positional.length > 1) {
  console.error(`check-focused-calibrate: one origin only, got ${positional.join(" ")}`);
  process.exit(2);
}
const origin = (positional[0] ?? "https://sinusoidalhistory.com").replace(/\/$/, "");
console.log(`origin ${origin}${framesDir ? ` · frames ${framesDir}` : ""}`);
if (framesDir) mkdirSync(framesDir, { recursive: true });

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cycles = JSON.parse(readFileSync(join(root, "src/data/cycles.json"), "utf8"));
const series = JSON.parse(readFileSync(join(root, "src/data/series.json"), "utf8"));
const pairedIds = new Set(series.map((s) => s.associated_cycle_id));
const paired = cycles.filter((c) => pairedIds.has(c.id)).map((c) => c.id);
if (paired.length === 0) {
  console.log("FAIL  no paired cycles found in src/data — nothing to check");
  process.exit(3);
}

const results = [];
const check = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};

const browser = await chromium.launch();
// --size (repeatable) replaces the default sizes; 280x653 is the Galaxy Z Fold cover screen.
// 256x600 is a 320px phone at 125% zoom (I-086's fault showed from below ~280 to 240 on af109df).
// Leg 2 compares the chart+slider span to H, so a short custom H fails leg 2 on its own.
for (const [w, h] of sizes.length ? sizes : [[390, 664], [320, 568], [256, 600], [1280, 800]]) {
  const tag = `${w}x${h}`;
  for (const id of paired) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(`${origin}/?focus=${id}`, { waitUntil: "load" });
    const facet = page.locator(`[data-facet-id="${id}"]`).first();
    const svg = facet.locator('svg[role="img"]').first();
    // Codex r1 #3: the PEAK slider by its label, never "the first slider".
    const slider = facet.getByRole("slider", { name: "Reference peak year" });
    try {
      await svg.waitFor({ timeout: 15000 });
      await slider.waitFor({ timeout: 15000 });
    } catch {
      check(`${tag} ${id}: focused card rendered`, false, "chart or slider never appeared");
      await page.close();
      continue;
    }
    await page.waitForTimeout(800); // the paired CSV

    // Codex r1 #5: BOTH sliders precede BOTH text blocks (the description and the peak-calibration
    // text) in the DOM, i.e. in reading and focus order. DOM ORDER ONLY, by decision: a paint-order
    // predicate was tried after r1 and Codex r2 found it still incomplete (the same defect class
    // twice), so this leg claims less. Where things are PAINTED is the span and mid-drag legs' job
    // (geometry of the chart and the peak slider), plus the person reading the frames.
    const order = await facet.evaluate((el) => {
      const sliders = [...el.querySelectorAll('[role="slider"]')];
      const peak = [...el.querySelectorAll("span")].find((s) => /^Peak calibration/i.test(s.textContent.trim()));
      const desc = el.querySelector("p.font-display-italic");
      if (sliders.length !== 2 || !peak || !desc) return `missing: sliders=${sliders.length} peak=${!!peak} desc=${!!desc}`;
      const before = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      return sliders.every((s) => before(s, peak) && before(s, desc)) ? "sliders-first" : "rationale-first";
    });
    check(`${tag} ${id}: both sliders precede the description and peak-calibration text in the DOM`, order === "sliders-first", order);

    const sb = await svg.boundingBox();
    const lb = await slider.boundingBox();
    const span = Math.round(lb.y + lb.height - sb.y);
    check(`${tag} ${id}: chart top + peak slider fit one screen`, span <= h, `span=${span}px of ${h}`);

    // A reader scrolls until the slider is reachable, then drags it. Put the chart's top at the
    // top of the screen (as far as the page allows), which is the most favourable reading.
    await svg.evaluate((el) => el.scrollIntoView({ block: "start" }));
    await page.waitForTimeout(300);
    // Codex r1 #2: the THEORY curve only, so a late-loading data path cannot read as a move.
    const theory = svg.locator('[data-curve="theory"]');
    if ((await theory.count()) !== 1) {
      check(`${tag} ${id}: exactly one theory curve in the chart`, false, `count=${await theory.count()}`);
      await page.close();
      continue;
    }
    const paths = async () => (await theory.getAttribute("d")) ?? "";
    const d0 = await paths();
    if (framesDir) await page.screenshot({ path: join(framesDir, `${tag}-${id}-before.png`) });
    // I-086 leg: a slider row's geometry, read before, mid-drag and after release. The label's
    // line count is the number of distinct line tops of its text (a Range's client rects), and
    // the slider's top is its track's top in viewport px (the drag does not scroll the page).
    // Track 0 is "Reference peak year", track 1 "Period (years)" (CycleFacet.tsx SliderRow order).
    const trackLoc = facet.locator('[data-slot="slider-track"]').first();
    const geomOf = (label, trackL) => async () => {
      const lines = await facet.evaluate((el, text) => {
        const span = [...el.querySelectorAll("span")].find((s) => s.textContent.trim() === text);
        if (!span) return -1;
        const r = document.createRange();
        r.selectNodeContents(span);
        return new Set([...r.getClientRects()].filter((b) => b.width > 0).map((b) => Math.round(b.top))).size;
      }, label);
      const tb = await trackL.boundingBox();
      return { lines, top: tb ? tb.y : NaN };
    };
    const holdStill = (what, g0, g1, g2) => {
      const shift = Math.max(Math.abs(g1.top - g0.top), Math.abs(g2.top - g0.top));
      check(
        `${tag} ${id}: the ${what} slider holds still under the drag (I-086)`,
        g0.lines === 1 && g1.lines === 1 && g2.lines === 1 && shift <= 2,
        `label lines ${g0.lines}/${g1.lines}/${g2.lines} (before/mid/after), slider top ${g0.top.toFixed(1)} → ${g1.top.toFixed(1)} → ${g2.top.toFixed(1)}, max shift ${shift.toFixed(1)}px`,
      );
    };
    // I-112 leg: what the role="slider" node itself says, before and after its drag.
    const spoken = (loc) =>
      loc.evaluate((el) => {
        const ids = (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
        const desc = ids.map((i) => document.getElementById(i)?.textContent ?? "").join(" ");
        return {
          now: el.getAttribute("aria-valuenow"),
          text: [el.getAttribute("aria-valuetext") ?? "", desc].join(" ").trim(),
        };
      });
    const pub = cycles.find((c) => c.id === id);
    // Codex r1 (e9c29a7): the spoken text is compared EXACTLY with a wording this checker builds
    // itself (no import of src/lib/sliderValueText.ts), so a wrong sign, a wrong number, an
    // "unpublished 75" or extra words at the published value all fail.
    const yrs = (n) => `${n} ${n === 1 ? "year" : "years"}`;
    const expected = (what, v, p) => {
      const d = v - p;
      if (what === "peak") return d === 0 ? String(v) : `${v}, ${yrs(Math.abs(d))} ${d > 0 ? "after" : "before"} the published ${p}`;
      return d === 0 ? yrs(v) : `${yrs(v)}, ${Math.abs(d)} ${d > 0 ? "more" : "fewer"} than the published ${p}`;
    };
    const saysPublished = (what, published, s0, s2) => {
      const v2 = Number(s2.now);
      const moved = s2.now !== null && v2 !== published;
      check(
        `${tag} ${id}: the ${what} slider says the published ${published} after a drag, and nothing extra before it (I-112)`,
        Number(s0.now) === published && s0.text === expected(what, published, published) && moved && s2.text === expected(what, v2, published),
        `before: now ${s0.now} "${s0.text}" · after: now ${s2.now} "${s2.text}" (want "${moved ? expected(what, v2, published) : "a moved value"}")`,
      );
    };
    const s0 = await spoken(slider);
    const rowGeom = geomOf("Reference peak year", trackLoc);
    const pTrackLoc = facet.locator('[data-slot="slider-track"]').nth(1);
    // Codex r1 (d07f02c): the period track's top is read across the PEAK drag too, so a shift the
    // peak's own note causes below it is caught, not baked into the period baseline.
    const pTopBefore = (await pTrackLoc.boundingBox())?.y ?? NaN;
    const g0 = await rowGeom();
    const thumb = await slider.boundingBox();
    const track = await trackLoc.boundingBox();
    track.right = track.x + track.width;
    const cx = thumb.x + thumb.width / 2;
    const cy = thumb.y + thumb.height / 2;
    const tx = Math.min(track.right - 2, cx + (track.right - cx) * 0.6);
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(tx, cy, { steps: 8 });
    await page.waitForTimeout(250);
    // Codex r1 #4: every box is read while the pointer is still down, in the captured state.
    const mid = await svg.boundingBox();
    const thumbMid = await slider.boundingBox();
    const moved = (await paths()) !== d0;
    const g1 = await rowGeom();
    if (framesDir) await page.screenshot({ path: join(framesDir, `${tag}-${id}-mid-drag.png`) });
    await page.mouse.up();
    await page.waitForTimeout(150);
    const g2 = await rowGeom();
    holdStill("peak", g0, g1, g2);
    saysPublished("peak", pub.reference_peak_year, s0, await spoken(slider));
    const pTopAfter = (await pTrackLoc.boundingBox())?.y ?? NaN;
    check(
      `${tag} ${id}: the period slider holds still while the peak is dragged (I-086)`,
      Math.abs(pTopAfter - pTopBefore) <= 2,
      `period slider top ${pTopBefore.toFixed(1)} → ${pTopAfter.toFixed(1)}`,
    );
    // The same read for "Period (years)", dragged toward its minimum so the value differs from the
    // published one (Modelski's 110 lands near 94, so the value's width can shrink by a digit).
    const pSlider = facet.getByRole("slider", { name: "Period (years)" });
    const pGeom = geomOf("Period (years)", pTrackLoc);
    await pSlider.scrollIntoViewIfNeeded();
    const p0 = await pGeom();
    const ps0 = await spoken(pSlider);
    const pThumb = await pSlider.boundingBox();
    const pTrack = await pTrackLoc.boundingBox();
    if (pThumb && pTrack) {
      const v0 = await pSlider.getAttribute("aria-valuenow");
      const pcx = pThumb.x + pThumb.width / 2;
      const pcy = pThumb.y + pThumb.height / 2;
      await page.mouse.move(pcx, pcy);
      await page.mouse.down();
      await page.mouse.move(Math.max(pTrack.x + 2, pcx - (pcx - pTrack.x) * 0.6), pcy, { steps: 8 });
      await page.waitForTimeout(250);
      const p1 = await pGeom();
      const v1 = await pSlider.getAttribute("aria-valuenow");
      await page.mouse.up();
      await page.waitForTimeout(150);
      // Codex r1: a drag that never reached the thumb would leave the geometry unchanged and pass.
      check(`${tag} ${id}: the period drag changed the period`, v0 !== null && v1 !== v0, `aria-valuenow ${v0} → ${v1}`);
      holdStill("period", p0, p1, await pGeom());
      saysPublished("period", pub.period_years, ps0, await spoken(pSlider));
    } else {
      check(`${tag} ${id}: the period slider holds still under the drag (I-086)`, false, "period slider not found");
      check(`${tag} ${id}: the period slider says the published value (I-112)`, false, "period slider not found");
    }
    check(
      `${tag} ${id}: mid-drag, the curve is on screen and has moved`,
      // -1px: scrollIntoView can leave the chart's top a sub-pixel above 0 (it read -0.x on 4 of
      // 81 legs locally); a pixel is not "off screen".
      moved && mid.y >= -1 && mid.y < h && thumbMid.y + thumbMid.height <= h,
      `chart top ${mid.y.toFixed(2)}, slider bottom ${Math.round(thumbMid.y + thumbMid.height)} of ${h}, curve ${moved ? "moved" : "unchanged"}`,
    );
    await page.close();
  }
}
await browser.close();
const failed = results.filter((ok) => !ok).length;
console.log(`${results.length - failed}/${results.length} PASS (${paired.length} paired cycles)`);
process.exit(failed ? 3 : 0);
