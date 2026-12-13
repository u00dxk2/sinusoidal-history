// What a sent cycle link says in someone's chat, with the page unopened (I-113). Every title,
// description and card text is pinned to sentPreviews.json, the words that had a claims review. A
// change to cycles.json, series.json, verdicts.json or the builders turns this red: re-review the
// new words, then update the file. scripts/check-send-cycle.mjs reads the same file against the
// served pages.
import { describe, expect, it } from "vitest";
import { generateMetadata } from "@/app/(app)/cycles/[id]/page";
import { cycles } from "@/data/cycles";
import { cycleSlug } from "@/lib/cycleRoutes";
import reviewed from "./sentPreviews.json";

type OpenGraph = { title: string; description: string; images: { url: string; alt: string }[] };

describe("the ten link previews", () => {
  it("covers every cycle and nothing else", () => {
    expect(Object.keys(reviewed).sort()).toEqual(cycles.map((c) => c.id).sort());
  });

  it.each(cycles.map((c) => [c.id, c] as const))("%s reads as reviewed", async (id, cycle) => {
    const meta = await generateMetadata({ params: Promise.resolve({ id: cycleSlug(cycle) }) });
    const og = meta.openGraph as unknown as OpenGraph;
    expect({ title: og.title, description: og.description, card: og.images[0].alt }).toEqual(
      reviewed[id as keyof typeof reviewed],
    );
    expect(og.images[0].url).toBe(`/og?cycle=${id}`);
  });
});
