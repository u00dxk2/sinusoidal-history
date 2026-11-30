import { cycles } from "@/data/cycles";
import { curveFileForCycle } from "@/lib/curveFile";
import { cycleSlug, findCycleBySlug } from "@/lib/cycleRoutes";

/**
 * /cycles/<slug>/curve.svg — the cycle's figure as a file to keep (I-096). One prerendered
 * file per cycle whose page draws a record; anything else is a 404.
 */
export const dynamicParams = false;

/**
 * The drawn period is cut at the current year, so the file may regenerate: the first request
 * after 86400 s triggers it, and that request still gets the old file. The page has its own
 * cache entry, so around 1 January the page and its file can end Perez's and Turchin's curves
 * one year apart until both have regenerated (Codex r1 on ae42eee; a declared limit).
 */
export const revalidate = 86400;

export function generateStaticParams() {
  const year = new Date().getUTCFullYear();
  return cycles
    .filter((cycle) => curveFileForCycle(cycle, year) !== null)
    .map((cycle) => ({ id: cycleSlug(cycle) }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cycle = findCycleBySlug(id);
  const svg = cycle ? curveFileForCycle(cycle, new Date().getUTCFullYear()) : null;
  if (!svg) return new Response("Not found", { status: 404 });
  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8" },
  });
}
