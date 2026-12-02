import { afterEach, describe, expect, it, vi } from "vitest";

// I-099, Codex r1 Low: the wiring from the build flag to the card's `fonts` option, driven
// through the route itself. ImageResponse is replaced by a recorder, so this reads exactly
// the options the route hands next/og, for the flag on and off.
const captured: Record<string, unknown>[] = [];
vi.mock("next/og", () => ({
  ImageResponse: class {
    constructor(_element: unknown, options: Record<string, unknown>) {
      captured.push(options);
    }
    async arrayBuffer() {
      return new ArrayBuffer(0);
    }
  },
}));

const FLAG = "NEXT_PUBLIC_DESIGN_PASS_VARIANT";
const before = process.env[FLAG];

async function renderBoth(flag: string | undefined) {
  vi.resetModules();
  if (flag === undefined) delete process.env[FLAG];
  else process.env[FLAG] = flag;
  captured.length = 0;
  const { GET } = await import("./route");
  await GET(new Request("https://sinusoidalhistory.com/og?cycle=kondratiev"));
  await GET(new Request("https://sinusoidalhistory.com/og"));
  return captured.slice();
}

afterEach(() => {
  if (before === undefined) delete process.env[FLAG];
  else process.env[FLAG] = before;
});

describe("the /og route passes the Plex faces only with the design-pass flag (I-099)", () => {
  it("flag a: both the cycle card and the main card get the three faces", async () => {
    const opts = await renderBoth("a");
    expect(opts).toHaveLength(2);
    for (const o of opts) {
      const fonts = o.fonts as { name: string; weight: number }[];
      expect(fonts.map((f) => `${f.name} ${f.weight}`)).toEqual([
        "IBM Plex Sans Condensed 600",
        "IBM Plex Serif 400",
        "IBM Plex Serif 600",
      ]);
    }
  });

  it("flag unset or not a: no fonts key at all, so the card is the one before", async () => {
    for (const flag of [undefined, "b", "off"]) {
      const opts = await renderBoth(flag);
      expect(opts).toHaveLength(2);
      for (const o of opts) expect(Object.keys(o)).not.toContain("fonts");
    }
  });
});
