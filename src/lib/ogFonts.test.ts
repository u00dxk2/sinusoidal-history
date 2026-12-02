import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  OG_DISPLAY_FAMILY,
  OG_TEXT_FAMILY,
  ogFaces,
  ogFontOptions,
} from "./ogFonts";

// I-099: the share card is given the site's Plex faces with the design-pass flag on, and
// nothing changes with it off.
describe("share card faces (I-099)", () => {
  it("flag off: the exact strings the route used before, and no fonts", () => {
    expect(ogFaces(null)).toEqual({
      serif: "Georgia, 'Times New Roman', Times, serif",
      sans: "system-ui, -apple-system, sans-serif",
      sansShort: "system-ui, sans-serif",
      byline: "Georgia, serif",
      italic: "italic",
      labelWeight: 500,
      display: {},
    });
    expect(ogFontOptions(null)).toBeUndefined();
  });

  it("flag on: Plex Sans Condensed for display, Plex Serif upright for text, labels at 600", () => {
    const f = ogFaces("a");
    expect(f.sans).toBe(OG_DISPLAY_FAMILY);
    expect(f.sansShort).toBe(OG_DISPLAY_FAMILY);
    expect(f.display).toEqual({ fontFamily: OG_DISPLAY_FAMILY });
    expect(f.serif).toBe(OG_TEXT_FAMILY);
    expect(f.byline).toBe(OG_TEXT_FAMILY);
    expect(f.italic).toBe("normal");
    expect(f.labelWeight).toBe(600);
  });

  it("flag on: the three ttf faces are loaded, each a real TrueType file", () => {
    const fonts = ogFontOptions("a");
    expect(fonts?.map((x) => [x.name, x.weight, x.style])).toEqual([
      [OG_DISPLAY_FAMILY, 600, "normal"],
      [OG_TEXT_FAMILY, 400, "normal"],
      [OG_TEXT_FAMILY, 600, "normal"],
    ]);
    for (const font of fonts ?? []) {
      // sfnt version 0x00010000 = TrueType outlines; next/og cannot read woff2.
      expect(font.data.readUInt32BE(0)).toBe(0x00010000);
      expect(font.data.length).toBeGreaterThan(10_000);
    }
  });

  it("the route names no font of its own and gives both cards the fonts option", () => {
    const route = readFileSync(join(process.cwd(), "src", "app", "og", "route.tsx"), "utf8");
    expect(route).not.toMatch(/fontFamily:\s*["']/);
    expect(route).not.toMatch(/fontStyle:\s*["']italic/);
    expect(route.match(/new ImageResponse\(/g)?.length).toBe(2);
    expect(route.match(/\.\.\.fontsOption\(\)/g)?.length).toBe(2);
  });
});
