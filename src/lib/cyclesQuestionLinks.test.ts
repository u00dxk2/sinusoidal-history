// The question links on /cycles sit right under the opening sentence, once (journey-walk
// 2026-12-25: they were below all ten entries, 4.2 phone screens down). Read off the
// server-rendered page, in document order.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CyclesIndex from "@/app/(app)/cycles/page";
import { cycles } from "@/data/cycles";
import { cycleRoutePath } from "@/lib/cycleRoutes";

const html = renderToStaticMarkup(CyclesIndex());

describe("/cycles question links", () => {
  it("follow the header directly, before the first entry", () => {
    expect(html).toMatch(/<\/header><section aria-labelledby="claim-links-heading"/);
    expect(html.indexOf("claim-links-heading")).toBeLessThan(html.indexOf("data-entry-verdict"));
  });

  it("appear once, one per question, each to its cycle page", () => {
    expect(html.match(/id="claim-links-heading"/g)).toHaveLength(1);
    const asked = cycles.filter((c) => c.question);
    expect(asked.length).toBeGreaterThan(0);
    for (const c of asked) {
      const text = renderToStaticMarkup(c.question as unknown as Parameters<typeof renderToStaticMarkup>[0]);
      expect(html.split(`>${text}</a>`)).toHaveLength(2);
      const anchor = html.slice(0, html.indexOf(`>${text}</a>`)).split("<a ").pop();
      expect(anchor).toContain(`href="${cycleRoutePath(c)}"`);
    }
  });
});
