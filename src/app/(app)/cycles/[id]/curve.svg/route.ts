import { cycles } from "@/data/cycles";
import { curveFileForCycle } from "@/lib/curveFile";
import { cycleSlug, findCycleBySlug } from "@/lib/cycleRoutes";

/**
 * /cycles/<slug>/curve.svg — the cycle's figure as a file to keep (I-096). One prerendered
 * file per cycle whose page draws a record; anything else is a 404.
 */
export const dynamicParams = false;

/** Re-rendered once a day, like its page: the drawn period is cut at the current year. */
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
