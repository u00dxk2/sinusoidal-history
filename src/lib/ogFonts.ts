// The share card's faces (/og, src/app/og/route.tsx), under the design-pass flag (I-099).
//
// next/og draws text with the fonts it is GIVEN and has no system fonts, so until I-099 every
// line of the card rendered in its one built-in sans, whatever family the route named. Flag on
// (`designVariant() === "a"`), the card is given the site's own faces and set the way the
// flag-on pages set them (src/app/globals.css, the [data-dp] rules):
//   - display, IBM Plex Sans Condensed 600: titles, names, labels, uppercase lines, keys and
//     the stat values (the page's stats line is .font-mono beside the verdict box, so display);
//   - text, IBM Plex Serif 400/600, upright: prose and the verdict lines.
// No italic face is loaded (docs/DESIGN.md: italic only for cited-work titles), so lines the
// route sets italic are drawn upright, and a 500 weight goes to 600, as on the pages.
//
// Flag off, ogFaces returns the exact strings the route used before I-099 and adds no style
// property, so the unflagged card is byte-identical to the one before (checked by sha256).
//
// The .ttf files are the site's own woff2 subsets (src/fonts, designPassFonts.ts) converted
// with fontTools (`TTFont(woff2); flavor = None; save(ttf)`): next/og reads ttf, otf and woff
// only (node_modules/next/dist/docs/01-app/03-api-reference/04-functions/image-response.md:52).
// Sizes: 55,812 + 57,352 + 57,864 = 171,028 bytes, against that page's 500KB bundle note.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { DesignVariant } from "@/lib/designPass";

export const OG_DISPLAY_FAMILY = "IBM Plex Sans Condensed";
export const OG_TEXT_FAMILY = "IBM Plex Serif";

export type OgFaces = {
  /** The card's base family (was Georgia). */
  serif: string;
  /** Labels and uppercase lines (was system-ui). */
  sans: string;
  /** The period row's index number (was a shorter system-ui stack). */
  sansShort: string;
  /** "by Skylark Creations" (was Georgia, italic). */
  byline: string;
  /** For lines the route sets italic. */
  italic: "italic" | "normal";
  /** The weight the route gave its labels. */
  labelWeight: 500 | 600;
  /** Spread onto titles and names, which inherit the base family when the flag is off. */
  display: { fontFamily?: string };
};

const LEGACY: OgFaces = {
  serif: "Georgia, 'Times New Roman', Times, serif",
  sans: "system-ui, -apple-system, sans-serif",
  sansShort: "system-ui, sans-serif",
  byline: "Georgia, serif",
  italic: "italic",
  labelWeight: 500,
  display: {},
};

const PASS: OgFaces = {
  serif: OG_TEXT_FAMILY,
  sans: OG_DISPLAY_FAMILY,
  sansShort: OG_DISPLAY_FAMILY,
  byline: OG_TEXT_FAMILY,
  italic: "normal",
  labelWeight: 600,
  display: { fontFamily: OG_DISPLAY_FAMILY },
};

export function ogFaces(variant: DesignVariant | null): OgFaces {
  return variant === "a" ? PASS : LEGACY;
}

export type OgFont = {
  name: string;
  data: Buffer;
  weight: 400 | 600;
  style: "normal";
};

export const OG_FONT_FILES: { name: string; file: string; weight: 400 | 600 }[] = [
  { name: OG_DISPLAY_FAMILY, file: "ibm-plex-sans-condensed-latin-600.ttf", weight: 600 },
  { name: OG_TEXT_FAMILY, file: "ibm-plex-serif-latin-400.ttf", weight: 400 },
  { name: OG_TEXT_FAMILY, file: "ibm-plex-serif-latin-600.ttf", weight: 600 },
];

let loaded: OgFont[] | null = null;

/** The `fonts` option for ImageResponse: the three faces with the flag on, none without it. */
export function ogFontOptions(variant: DesignVariant | null): OgFont[] | undefined {
  if (variant !== "a") return undefined;
  loaded ??= OG_FONT_FILES.map(({ name, file, weight }) => ({
    name,
    data: readFileSync(join(process.cwd(), "src", "fonts", file)),
    weight,
    style: "normal" as const,
  }));
  return loaded;
}
