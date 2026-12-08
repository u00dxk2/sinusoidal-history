import Link from "next/link";
import { cycles } from "@/data/cycles";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/siteConfig";
import { pageSocial } from "@/lib/pageMetadata";
import { designVariant } from "@/lib/designPass";
import { CopySnippetButton } from "@/components/CopySnippetButton";

export const metadata = {
  // Bare segment — the root layout's template appends "· Sinusoidal History".
  title: "Embed",
  alternates: { canonical: "/embed/docs" },
  // Description stays the site's (it was inherited before; no new sentence today). Only the
  // share block's url moves from "/" to this page.
  ...pageSocial("/embed/docs", "Embed", SITE_DESCRIPTION),
};

const SNIPPETS: ReadonlyArray<{
  title: string;
  description: string;
  src: string;
  height: number;
}> = [
  {
    title: "Does each cycle hold up? (most embeddable)",
    description:
      "Just the verdict panel: one row per cycle, each with its \"Does it hold up?\" answer, and no chart.",
    src: "/embed?view=state-only",
    // Heights hold the whole embed, attribution line included, at a 358px
    // and a 680px column (scripts/check-embed-snippets.mjs, I-037). They
    // were 360 / 280 / 620, which cut off half the panel, the whole
    // Huntington curve and the overlay chart.
    height: 700,
  },
  {
    title: "Full facets, modern window",
    description:
      "The verdict panel, then one small chart per cycle from 1900 on. The ten charts are taller than this 900px frame, so they scroll inside it.",
    src: "/embed?view=facets&range=modern",
    height: 900,
  },
  {
    title: "Huntington only, with calibration",
    description:
      "Filter to a single cycle and override its peak year — useful for arguing a specific claim in prose. The embed says, above the curve, that the peak is yours and what the site's is.",
    // 1972, not 1968: 1968 IS the published peak, so the old example
    // calibrated nothing (I-037).
    src: "/embed?view=facets&cycles=huntington&peak.huntington=1972",
    // 540, was 500: the "Does it hold up?" line under the curve (I-045)
    // wraps to two lines at 358px; the content measured 510px there.
    height: 540,
  },
  {
    title: "Classic overlay",
    description:
      "One shared chart from 1900 on, with a show/hide button for each of the ten cycles and nine data series. Khaldun's one drawn period ends before 1900, so it gets a note instead of a curve. It carries no verdicts: pick it to show how the theories line up, and the verdict panel to show whether they hold up. For a column wider than 640px; in a phone-width column the frame scrolls.",
    src: "/embed?view=overlay&range=modern",
    height: 1070,
  },
];

export default function EmbedDocs() {
  return (
    /* w-full: this div is a DIRECT flex item of <body class="flex flex-col">
       (no (app) <main> wrapper on /embed routes), and mx-auto suppresses the
       flex cross-axis stretch — the page sized to fit-content (~750px) on a
       390px phone, clipping prose mid-sentence. Journey-walk 2026-08-24, J9. */
    /* data-dp: the design pass's prose faces (globals.css `[data-dp="prose"]`), only when its
       build-time flag is set (I-103). The snippets and every `<code>` keep a system monospace
       face under the pass: on this page the text is code (docs/DESIGN.md, Type). */
    <div
      className="w-full max-w-3xl mx-auto px-6 py-10"
      data-dp={designVariant() ? "prose" : undefined}
    >
      <h1 className="text-2xl font-semibold tracking-tight">
        Embed Sinusoidal History
      </h1>
      <p className="mt-2 text-foreground/70">
        The <code>/embed</code>{" "}routes are iframe-safe and URL-driven. Set the
        view, range, cycle filter, and any calibration overrides via query
        string. All embeds link back to the main site and to{" "}
        <Link
          href="/methods"
          className="underline underline-offset-2 hover:text-foreground"
        >
          methods
        </Link>
        .
      </p>

      <section className="mt-8 space-y-3 text-foreground/80">
        <h2 className="text-lg font-semibold text-foreground">Query params</h2>
        {/* break-words: the unbreakable peak.<id>=… example code string
            forced ~5px of horizontal overflow at 390px. */}
        <ul className="list-disc pl-6 space-y-1.5 text-sm [overflow-wrap:anywhere]">
          <li>
            <code className="font-mono">view</code> —{" "}
            <code>facets</code> (default), <code>overlay</code>, or{" "}
            <code>state-only</code>. State-only is the single verdict panel (the
            name is kept so published embeds keep working).
          </li>
          <li>
            <code className="font-mono">range</code>{" "}— preset name (
            <code>all</code>, <code>industrial</code>,{" "}
            <code>modern</code>) or explicit{" "}
            <code>1900-2050</code>.
          </li>
          <li>
            <code className="font-mono">cycles</code>{" "}— comma-separated cycle
            ids (e.g.{" "}<code>cycles=turchin,dalio</code>). Omit for all.
          </li>
          <li>
            <code className="font-mono">peak.&lt;id&gt;</code> and{" "}
            <code className="font-mono">period.&lt;id&gt;</code>{" "}— per-cycle
            calibration overrides. E.g.{" "}
            <code>peak.huntington=1972&amp;period.huntington=58</code>.
            An embed with an override says so above the chart, with the
            site&apos;s published value beside yours.
          </li>
        </ul>
        <p className="text-xs text-foreground/55">
          Available cycle ids:{" "}
          {cycles.map((c, i) => (
            <span key={c.id}>
              <code className="font-mono">{c.id}</code>
              {i < cycles.length - 1 ? " · " : ""}
            </span>
          ))}
        </p>
      </section>

      <section className="mt-10 space-y-8">
        <h2 className="text-lg font-semibold">Copy-paste snippets</h2>
        {SNIPPETS.map((snippet, i) => {
          const src = `${SITE_URL}${snippet.src}`;
          const code = `<iframe\n  src="${src}"\n  width="100%"\n  height="${snippet.height}"\n  style="border:1px solid #e5e7eb;border-radius:8px"\n  loading="lazy"\n></iframe>`;
          return (
            <div key={snippet.src} className="space-y-2">
              <h3 className="font-semibold">{snippet.title}</h3>
              <p className="text-sm text-foreground/70">
                {snippet.description}
              </p>
              <pre
                id={`snippet-${i}`}
                className="text-xs overflow-x-auto rounded-md border border-foreground/15 bg-foreground/[0.03] p-3 font-mono whitespace-pre"
              >
                {code}
              </pre>
              {/* Outside the <pre>, so its textContent (check-embed-snippets) is unchanged (I-107). */}
              <CopySnippetButton
                code={code}
                title={snippet.title}
                targetId={`snippet-${i}`}
              />
              <p className="text-xs text-foreground/55 font-mono break-all">
                preview:{" "}
                <Link
                  href={snippet.src}
                  className="underline underline-offset-2"
                  target="_blank"
                  rel="noreferrer"
                >
                  {snippet.src}
                </Link>
              </p>
            </div>
          );
        })}
      </section>

      <section className="mt-10 space-y-3 text-foreground/80">
        <h2 className="text-lg font-semibold text-foreground">Cross-origin</h2>
        <p className="text-sm">
          The app sets{" "}
          <code className="font-mono">
            Content-Security-Policy: frame-ancestors *
          </code>{" "}
          and omits <code className="font-mono">X-Frame-Options</code> on{" "}
          <code>/embed/*</code>{" "}routes. You can embed from any origin.
        </p>
      </section>
    </div>
  );
}
