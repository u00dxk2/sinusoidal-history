import type { Metadata } from "next";
import Link from "next/link";
import HashLink from "@/components/HashLink";
import { cycles } from "@/data/cycles";
import {
  confidenceGloss,
  confidenceLabel,
  cycleRoutePath,
  seriesForCycle,
} from "@/lib/cycleRoutes";
import { cyclesIndexTitle } from "@/lib/countWords";
import { designVariant } from "@/lib/designPass";
import { CYCLES_INDEX_DESCRIPTION, CYCLES_INDEX_TITLE, holdsUpOverallAlt } from "@/lib/holdsUp";
import { jsonLdHtml } from "@/lib/jsonLdHtml";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";
import {
  SPECTRAL_STATE_LABELS,
  spectralHeadline,
  spectralPrimary,
  spectralVerdictForCycle,
  yearsShortOfFloor,
} from "@/lib/spectral";
import { judgedCut } from "@/lib/testedSeries";
import type { Cycle, DataSeries } from "@/data/types";
import ClaimLinks from "@/components/ClaimLinks";
import VerdictTable from "@/components/VerdictTable";

// The verdict list's rows with no record: the same rule as VerdictTable's UNPAIRED.
const unpairedCount = cycles.filter((c) => !spectralPrimary.some((v) => v.cycle_id === c.id)).length;

// The search title asks the question; the H1 stays the index's name (a longer H1 would move the
// phone fold, which check-entry-folds budgets).
const TITLE = CYCLES_INDEX_TITLE;
const H1 = cyclesIndexTitle(cycles.length);
const DESCRIPTION = CYCLES_INDEX_DESCRIPTION;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/cycles" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/cycles",
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: "/og", width: 1200, height: 630, alt: holdsUpOverallAlt(cycles) }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og"],
  },
};

const byPeriod = [...cycles].sort((a, b) => a.period_years - b.period_years);

// Each entry's own verdict, under its "Paired data" line (2026-11-15). Before this the answer
// sat only in the verdict table below all ten entries, ~3,000px down on a phone. The years short
// is what differs per entry, so it carries the sentence; the state label would read the same
// nine times. It is a RECORD-length shortfall: the records end between 2011 and 2025, so the
// words never say "N years from now". Kondratiev and Turchin are judged on a different cut from
// the series their entry names (I-030, I-035), so their sentence names the judged record, and
// says why the two differ right there (I-083): the reason used to sit ~4,000px lower.
function entryVerdict(cycle: Cycle, series: DataSeries | undefined): string {
  const verdict = spectralVerdictForCycle(cycle.id);
  // I-078 (2026-11-19): was "Not tested: there is no paired record to test it against." Its
  // period was set against five other theories' records (cross-grid), so "no record" was too broad.
  if (!verdict) return "No verdict: this site pairs no data series with this cycle.";
  if (verdict.eligible) return `${SPECTRAL_STATE_LABELS[verdict.state]}.`;
  const tested = judgedCut(series?.id, verdict.series_id);
  const record = tested ? `the record it is judged on, ${tested.name},` : "its record";
  const short = `Can't be tested yet: ${record} is ${yearsShortOfFloor(verdict)} years too short.`;
  return tested ? `${short} ${tested.entryWhy}` : short;
}

// The published "excluded and why" list. Hand-written by design: exclusion
// reasons are editorial judgments with citations, not derivable data. Every
// quote below was verified against the primary text 2026-08-18.
const EXCLUDED: { name: string; reason: string }[] = [
  {
    name: "Goldstein - war/price long wave (~50y)",
    reason:
      "Goldstein himself forecloses the sinusoid: \"The efforts to identify war cycles based on fixed periodicities are a self-proclaimed dead-end […]\" (Long Cycles: Prosperity and War in the Modern Age, 1988, p. 111; similarly p. 99), and he calls fixed-periodicity methodology \"inappropriate for social cycles\" (p. 244). He affirms non-periodic long waves in war - which is exactly what a fixed cosine cannot represent - and treats his ~150-year hegemony cycle as a separate construct, not tied to the 50-year wave. His own data files also carry no explicit reuse license.",
  },
  {
    name: "Arrighi - systemic cycles of accumulation",
    reason:
      "No fixed period by design: his cycles overlap and shorten over time (Genoese → Dutch → British → American), so no single period_years exists to plot.",
  },
  {
    name: "Sornette - log-periodic power laws",
    reason:
      "Log-periodic means the oscillation interval shrinks toward a critical time; there is no constant year-period, so a fixed sinusoid misstates the mathematics.",
  },
  {
    name: "Toynbee, Spengler, Vico, Sorokin, Quigley, Tainter",
    reason:
      "Civilizational rise-and-fall narratives without a theorist-stated period in years. The bar requires their number, not one imposed on them.",
  },
  {
    name: "Namenwirth/Weber - cultural value cycles",
    reason:
      "The claimed ~152-year cycle was fitted on roughly 120 years of data - it never once repeated inside its own evidence - and the shorter cycle is a median of fits ranging widely. Mohler's German comparison found no evidence of a general cyclical process of value change (Mohler 1987, Eur. J. Political Research 15) and the extraction method was shown to manufacture cycles from the filtering itself (Thome & Rahlf, \"Dubious cycles,\" Quality & Quantity 30(4), 1996). No machine-readable series exists.",
  },
  {
    name: "Forrester - System Dynamics long wave",
    reason:
      "A simulation model reproducing Kondratieff-like waves, not an independent historical periodization with its own anchor; cross-referenced under Kondratiev instead.",
  },
  {
    name: "Berry - long-wave rhythms (~55y)",
    reason:
      "A US-dated restatement of the Kondratieff rather than an independent construct; folded into the Kondratiev entry's literature rather than plotted twice.",
  },
];

// The longer story behind each row's disclosure arrow, with a verified link
// to the primary text where the cycle is defined. Hand-written editorial
// prose, like EXCLUDED above - every link checked live 2026-08-19.
const MORE: Record<
  string,
  { text: string; sourceLabel: string; sourceUrl: string }
> = {
  khaldun: {
    text: "Ibn Khaldun wrote the Muqaddimah in 1377 as the introduction to a universal history, and it reads like a theory of states built by watching them die. New dynasties rise from the desert edge on asabiyyah - solidarity forged by hardship - conquer the comfortable cities, and then spend about three generations losing exactly the quality that got them there. Luxury does the work: the founders' grandchildren collect taxes they didn't earn, backed by cohesion they no longer have, and a hungrier group is always waiting at the edge. He was describing Maghrebi dynasties six centuries ago. Putting his curve over the modern West is our experiment, not his claim.",
    sourceLabel:
      "The Muqaddimah (1377; Franz Rosenthal's translation, Princeton)",
    sourceUrl:
      "https://press.princeton.edu/books/paperback/9780691166285/the-muqaddimah",
  },
  kondratiev: {
    text: "Nikolai Kondratiev ran Moscow's Institute of Conjuncture in the 1920s and reported, in price, interest-rate, and production series reaching back to the 1780s, waves lasting roughly half a century. He proposed them cautiously; Schumpeter later named them K-waves and attached the technology story most people now mean by the term. The caution didn't save him - he was arrested in 1930 and shot in 1938, a casualty of arguing that capitalism renews itself instead of collapsing. Whether the wave actually exists is still not settled, ninety years on. It anchors this roster because every other long-wave theory answers to it, one way or another.",
    sourceLabel:
      "'The Long Waves in Economic Life,' The Review of Economic Statistics 17(6), 1935 (English abridgment of the 1925 paper)",
    sourceUrl: "https://doi.org/10.2307/1928486",
  },
  huntington: {
    text: "Samuel Huntington's American Politics: The Promise of Disharmony (1981) starts from a gap that never closes: Americans share one political creed - liberty, equality, distrust of authority - and no institution, including their own government, can live up to it. Most of the time the country lives with the hypocrisy. Roughly every third generation it can't, and a surge of 'creedal passion' erupts: the Revolution, the Jacksonian era, the Progressive era, the 1960s. Four surges, sixty-some years apart. Huntington never named a peak year; the 1968 anchor is our midpoint of the interval he did name, 1960 to 1975.",
    sourceLabel:
      "American Politics: The Promise of Disharmony (Belknap/Harvard, 1981)",
    sourceUrl: "https://www.hup.harvard.edu/books/9780674030213",
  },
  schlesinger_jr: {
    text: "Two Schlesingers, one idea. Arthur Sr., a Harvard historian, noticed American politics alternating between liberal and conservative moods in phases averaging about sixteen and a half years. His son formalized it in The Cycles of American History (1986): eras of 'public purpose' alternate with eras of 'private interest,' each exhausting itself and breeding its opposite, a full round trip about every thirty years. The wrinkle we keep on the record: Schlesinger Jr. expected a liberal turn shortly before or after 1990, while a strict thirty-year clock started at our 1970 midpoint would say 2000. That cosine, anchored on our midpoint, is not his forecast - which tells you how much play these numbers have in them.",
    sourceLabel: "The Cycles of American History (Houghton Mifflin, 1986)",
    sourceUrl: "https://archive.org/details/cyclesofamerican0000schl",
  },
  perez: {
    text: "Carlota Perez's Technological Revolutions and Financial Capital (2002) is the optimistic entry on this roster. Each technological revolution since 1771 - canals, railways, steel, mass production, computing - arrives the same way: an installation phase in which finance chases the new technology into a bubble, a crash at the turning point, then a deployment phase in which the technology finally spreads through the whole economy and the good years arrive. She dates the ICT turning point to the dot-com crash of 2000-2001. Two honesty notes from our side: her 'turning point' is not a peak (we map it to one for the math), and our paired diffusion series shows no local peak at 2000 at all.",
    sourceLabel:
      "Technological Revolutions and Financial Capital (Edward Elgar, 2002)",
    sourceUrl:
      "https://www.e-elgar.com/shop/usd/technological-revolutions-and-financial-capital-9781840649222.html",
  },
  turchin: {
    text: "Peter Turchin spent decades modeling animal population dynamics and then turned the same mathematics on human history. Ages of Discord (2016) applies his structural-demographic theory to the United States since 1780: when elite aspirants multiply faster than elite positions and ordinary incomes stagnate, competition curdles into political violence, and the state either weathers the storm or doesn't. His modern American cycle runs about 150 years. In 2010 he put a forecast in Nature - instability peaking in the 2020s - which is both why this cycle gets the most attention here and why it deserves the most care: one realized oscillation is a case study, not a periodicity.",
    sourceLabel: "Ages of Discord (Beresta Books, 2016)",
    sourceUrl: "https://peterturchin.com/ages-of-discord/",
  },
  dalio: {
    text: "Ray Dalio founded Bridgewater, the world's largest hedge fund, and Principles for Dealing with the Changing World Order (2021) is his account of how reserve-currency powers rise and decay - the Dutch, the British, the Americans - told through debt cycles, internal disorder, and external rivals. It's the one cycle here built by an investor rather than a scholar, and it reads like risk management applied to empires. Our curve takes documented liberties: Dalio's stated debt-cycle range is 50 to 75 years (we use the top), and the 1950 anchor comes from a different construct of his - the ~250-year empire score - than the debt cycle it anchors here.",
    sourceLabel:
      "Principles for Dealing with the Changing World Order (2021)",
    sourceUrl: "https://www.economicprinciples.org/",
  },
  strauss_howe: {
    text: "William Strauss and Neil Howe invented pop generational theory - they coined the word 'Millennials' - and The Fourth Turning (1997) is its prophecy book. The claim: Anglo-American history moves in a saeculum, roughly one long human life, of four generational 'turnings' - a post-crisis High, an Awakening, an Unraveling, and a Crisis. The book found its largest audience decades after publication, among readers convinced the 2020s are the predicted Crisis. Academic historians mostly aren't buying, and a single sinusoid can't faithfully carry a four-phase model with two cultural highs per cycle - both caveats travel with this curve wherever it appears on the site.",
    sourceLabel: "The Fourth Turning (Broadway Books, 1997)",
    sourceUrl:
      "https://www.penguinrandomhouse.com/books/174648/the-fourth-turning-by-william-strauss/",
  },
  modelski: {
    text: "George Modelski, a University of Washington political scientist, argued in Long Cycles in World Politics (1987) that since about 1500 world leadership has turned over in century-long cycles, each opened by a bout of global war and each led by the state that commands the oceans: Portugal, the Netherlands, Britain twice, the United States since 1945. Leadership, in his ledger, is countable - capital ships, and later global reach. He also warned that the long cycle 'does not connote strict cycles,' so our fixed 110-year sinusoid is a stylization he explicitly disclaimed. The paired data adds its own friction: measured by GDP share alone, the 1870s leader is Qing China, not Britain.",
    sourceLabel: "Long Cycles in World Politics (Macmillan, 1987)",
    sourceUrl: "https://doi.org/10.1007/978-1-349-09151-5",
  },
  turchin_fathers_sons: {
    text: "Same author as the 150-year secular cycle, a different construct, and the plainest empirical claim on the roster: Turchin's 2012 Journal of Peace Research paper reports US political violence spiking about every fifty years, with peaks around 1870, 1920, and 1970. The proposed mechanism is generational memory - the people who lived through one convulsion won't start another, and their grandchildren, who didn't, will. Two honesty notes: he describes the observed pattern as sharply peaked, not a smooth wave, so the cosine keeps only his interval; and the missing piece above is deliberate - no paired data series, because we don't redistribute the violence database, which a June 2026 archived copy of Turchin's database page offers for download with no license text on that page. This site draws one period of it, around 1970; repeated, it would peak again at 2020 alongside his secular cycle, and that would be construction, not corroboration - though the 2012 paper does extend its own sequence to 'around 2020,' calling that a projection rather than a prediction.",
    sourceLabel:
      "'Dynamics of political instability in the United States, 1780–2010,' Journal of Peace Research 49(4), 2012",
    sourceUrl: "https://doi.org/10.1177/0022343312442078",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "DefinedTermSet",
  "@id": `${SITE_URL}/cycles#termset`,
  name: "Long-wave theories of history",
  description: DESCRIPTION,
  url: `${SITE_URL}/cycles`,
  hasDefinedTerm: byPeriod.map((cycle) => ({
    "@type": "DefinedTerm",
    "@id": `${SITE_URL}${cycleRoutePath(cycle)}#term`,
    name: cycle.name,
    description: cycle.short_description,
    url: `${SITE_URL}${cycleRoutePath(cycle)}`,
  })),
};

export default function CyclesIndex() {
  return (
    // Below sm the space above the roster is tighter than at sm and up (spacing,
    // H1 and lede type), each value with an sm: twin, so the first entry clears a
    // 360x560 phone screen: it was 71px below on 2026-09-25. Tighter again below
    // sm since I-093 (2026-11-29): the root, header, h1, rule, lede and list
    // margins, 24px in all, so the first entry's description kept its fold in the
    // pass's text face, until the question links took that place on 2026-12-25
    // (390x490 read CUT 14px with this spacing below 390 only, Codex r1 on d22b68a). The header keeps a 12px bottom margin, not 8px: the
    // header link's 13px tap padding reached 3px into the first entry's stretched
    // link at 8px (docs/claims/probe-cycles-fold.mjs, link edge).
    // Re-check with
    //   node scripts/check-entry-folds.mjs --width 360 --height 560
    // data-dp: the design pass's faces (globals.css `[data-dp]`), present only when its
    // build-time flag is set (src/lib/designPass.ts). Unset, the attribute is absent.
    // "prose" (I-093, 2026-11-29): the root takes the text face and everything on the
    // page inherits it, as on /methods, /about and /colophon (globals.css
    // `[data-dp="prose"]`).
    <div
      data-dp={designVariant() ? "prose" : undefined}
      className="max-w-3xl mx-auto px-5 sm:px-8 pt-2 pb-6 sm:py-16"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
      />

      {/* Order is load-bearing, 2026-09-20: a 390x664 production frame showed the
          header, both preamble paragraphs and ZERO of the ten entries — an index
          whose index was entirely below the fold. The verdict sentence leads
          because it is the line a reader repeats to a friend; the question links
          (since 2026-12-25) and then the entries follow. The table stays on the page
          but below the roster: its
          Verdict column is off-screen at 390 (min-width 36rem), so promoting it
          would refill the fold with a horizontally-clipped table.

          Same words throughout, re-ordered — and note HOW that was checked,
          because the obvious gate does not answer it. scripts/check-rendered-text.mjs
          compares visible text line-index by line-index, so it reports a re-order
          as RED (exit 3) and is CORRECT to: it is an order gate. Do not read a RED
          here as expected-and-ignorable, or a real prose deletion inside a future
          re-order rides through on that habit. What was actually verified on
          2026-09-20 was the line MULTISET: `check-rendered-text.mjs snap` against
          production and against .next/server/app/cycles.html, then the two
          snapshots sorted and compared — 216 lines and 166 distinct both sides,
          identical. Re-run it that way, not with `diff`. */}
      <header className="mb-3 sm:mb-6">
        <p className="text-[11px] sm:text-[11px] tracking-[0.32em] uppercase text-ink-soft font-medium">
          Index · By ascending period
        </p>
        <h1 className="font-display mt-1 sm:mt-3 text-ink leading-[0.98] tracking-[-0.015em] text-[34px] sm:text-[clamp(40px,6vw,56px)]">
          {H1}
        </h1>
        <div className="editorial-rule mt-2 sm:mt-4" />
        <p className="mt-2 sm:mt-4 text-[15px] leading-[1.55] sm:text-[16px] sm:leading-[1.6] text-ink/85">
          {`By this site's own test, ${spectralHeadline.eligible_primary} of the ${spectralHeadline.total_primary} paired theories have a record long enough to check at the period this site uses for each — that takes at least three full cycles of data.`}{" "}
          {/* An in-page link to the per-cycle verdicts, which sit below all ten
              entries — 3103px down at 390x664 before this (I-015, cold walk
              2026-09-30). It replaced a link to /methods#spectral-testing, which
              now sits in that section. py-[13px] grows the tap box from its
              19px text box to 45px without growing the line: vertical padding on
              an inline box does not change the line height, so the 320x568 fold
              (30px spare) holds. nowrap keeps it one box; a wrapped link would
              be two short ones. It is a HashLink, not a plain <a> (Back from a
              cycle page left that page on screen, cold walk 2026-10-01) and not
              a next/link (focus and repeat jumps broke); see HashLink.tsx. */}
          <HashLink
            href="#does-any-hold-up"
            className="py-[13px] whitespace-nowrap underline decoration-ink/30 underline-offset-[3px] hover:decoration-ink transition-colors"
          >
            See which ones, and how short <span aria-hidden>↓</span>
          </HashLink>
        </p>
      </header>

      {/* Above the entries since 2026-12-25 (journey-walk): the search result names Dalio,
          Strauss-Howe and Turchin, and these links to their pages sat 4.2 phone screens down,
          below all ten entries. The cost is a phone's first screen: check-entry-folds now judges
          these links there, not the first entry's description. */}
      <ClaimLinks />

      <ul className="mt-6 sm:mt-8">
        {byPeriod.map((cycle) => {
          const series = seriesForCycle(cycle);
          const more = MORE[cycle.id];
          return (
            <li
              key={cycle.id}
              className="border-t border-rule/30 py-5 first:border-t-0 first:pt-0"
            >
              {/* The whole entry block opens the cycle page (J11), but the entry
                  is no longer ONE <Link>: the confidence tag is its own link to
                  #confidence-tags (W-002, 2026-09-27 — a 390x664 frame read the
                  tag as unexplained, and an <a> nested in an <a> is invalid
                  HTML). So the name is the link, and its ::after stretches over
                  this `relative` block; the tag sits above that overlay (z-10).
                  "The longer story" is OUTSIDE this block, so the overlay cannot
                  swallow its taps. */}
              <div className="group relative">
                {/* max-[390px] (width < 390): the name's max-content is wider
                    than the row, so it wrapped off the color bar and left the
                    bar alone on a line of its own — 32px of nothing above the
                    first entry, which put its description 2px below a 320x568
                    screen (2026-09-26). flex-1 keeps the name beside its bar;
                    basis-full keeps the period/peak tag on its own line, as
                    it already falls below 390. It was max-[360px] until
                    I-093 (2026-11-29): in the pass's display face the same
                    wrap left the bar alone at 360 and 375 (Schlesinger Jr.,
                    Perez, Modelski) and cut /cycles' 360x560 fold by 18px.
                    Not max-sm: from 430 to 639 the tag shares the name's line
                    (8 of 10 at 600), and basis-full would break all of them
                    (docs/claims/probe-cycles-band.mjs). 390 and up are
                    unchanged. */}
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span
                    aria-hidden
                    className="inline-block w-[3px] h-5 self-stretch rounded-full"
                    style={{ backgroundColor: cycle.color }}
                  />
                  {/* Underline on hover/focus: these full-block links had no
                      visible link affordance at rest or on hover — cold
                      readers took the entries for headings. Journey-walk
                      2026-08-24, J11. */}
                  <h2 className="max-[390px]:flex-1 font-display text-[18px] sm:text-[20px] tracking-tight text-ink font-medium">
                    <Link
                      href={cycleRoutePath(cycle)}
                      className="after:absolute after:inset-0 group-hover:underline focus-visible:underline decoration-ink/30 underline-offset-[3px] transition-colors"
                    >
                      {cycle.name}
                    </Link>
                  </h2>
                  <span className="max-[390px]:basis-full font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft/85">
                    {cycle.period_years}y · peak {cycle.reference_peak_year} ·{" "}
                    {/* A real link, not a hover tooltip: a title= tooltip was
                        tried and reverted 2026-09-20 because it does nothing on
                        touch. The dotted underline is the only visible hint
                        that the tag is tappable. It splits this line in
                        check-rendered-text's extraction ("30y · peak 1970 ·"
                        and "Narrative" become two lines) — expected, W-002. */}
                    <HashLink
                      href="#confidence-tags"
                      aria-label={`${confidenceLabel(cycle.confidence_level)}: what this confidence tag means`}
                      className="relative z-10 underline decoration-dotted decoration-ink-soft/60 underline-offset-[3px] hover:text-ink hover:decoration-ink transition-colors"
                    >
                      {confidenceLabel(cycle.confidence_level)}
                    </HashLink>
                  </span>
                </div>
                {/* 15px from 360 up, the phone floor every other entry page's
                    body text meets (I-007, 2026-09-28; it was 14px below sm).
                    Kept at 14px under 360 (max-[360px] is width < 360): at
                    15px the first description gains a line at 320x568 and
                    /cycles falls to 2px spare, under the 8px floor that
                    check-entry-folds holds. At 15px, 360x560 read 41px and
                    390x664 read 181px. */}
                <p className="mt-1.5 sm:mt-2 text-[15px] max-[360px]:text-[14px] leading-snug text-ink/85">
                  {cycle.short_description}
                </p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-ink-soft font-mono">
                  {series
                    ? `Paired data - ${series.name}`
                    : "No paired data series this round"}
                </p>
                <p
                  data-entry-verdict={cycle.id}
                  className="mt-1 text-[14px] leading-snug text-ink"
                >
                  {entryVerdict(cycle, series)}
                </p>
              </div>
              {more && (
                <details className="group/more mt-2.5">
                  <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft hover:text-ink transition-colors">
                    <span
                      aria-hidden
                      className="inline-block transition-transform group-open/more:rotate-180"
                    >
                      ▾
                    </span>
                    The longer story
                  </summary>
                  <div className="mt-3 pl-3.5 border-l-2 border-rule/40">
                    <p className="text-[15px] leading-[1.65] text-ink/85">
                      {more.text}
                    </p>
                    <p className="mt-2.5 text-[13px] leading-relaxed text-ink-soft">
                      Defined in{" "}
                      <a
                        href={more.sourceUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="underline decoration-ink/30 underline-offset-[3px] hover:decoration-ink hover:text-ink transition-colors"
                      >
                        {more.sourceLabel}
                      </a>
                      .
                    </p>
                  </div>
                </details>
              )}
            </li>
          );
        })}
      </ul>

      {/* The verdict table, below the roster rather than above it — see the note
          at the top of the page. Same component, same rows as
          /methods#spectral-testing. */}
      <section
        id="does-any-hold-up"
        aria-labelledby="does-any-hold-up-heading"
        className="mt-14 space-y-3.5 scroll-mt-6"
      >
        <h2
          id="does-any-hold-up-heading"
          className="font-display text-[24px] tracking-tight text-ink mb-2"
        >
          Does any of them hold up?
        </h2>
        {/* The result, stated where the header link lands. Without it a reader
            who jumped here met ten rows of the same verdict and had to infer the
            answer; the count sat in the header ~3,000px up (cold walk 2026-10-02,
            finding 2). Here rather than in VerdictTable: /methods states its own
            count above the same component. */}
        {/* "Each record below" sat over ten rows, one of which has no record
            (cold walk 2026-10-02 r1, finding 2), so the sentence counts them. */}
        <p className="text-[16px] leading-[1.55] text-ink">
          {spectralHeadline.eligible_primary === 0
            ? `None of the ${spectralHeadline.total_primary} pairings reaches this site's three-period rule yet. Each of the ${spectralHeadline.total_primary} records below is shorter than three full periods of its cycle; here is how far short.`
            : `${spectralHeadline.eligible_primary} of the ${spectralHeadline.total_primary} paired theories ${spectralHeadline.eligible_primary === 1 ? "has" : "have"} a record long enough to test.`}
          {unpairedCount === 1
            ? " One cycle has no paired series, so it has no verdict."
            : unpairedCount > 1
              ? ` ${unpairedCount} cycles have no paired series, so they have no verdict.`
              : ""}
        </p>
        <VerdictTable />
        <p className="text-[14px] leading-relaxed text-ink-soft">
          <Link
            href="/methods#spectral-testing"
            className="underline decoration-ink/30 underline-offset-[3px] hover:decoration-ink hover:text-ink transition-colors"
          >
            How the test works →
          </Link>
        </p>
      </section>

      {/* How the curves are drawn, and the confidence-tag glossary. Both were
          above the roster until 2026-09-20; they answer questions a reader has
          only after meeting an entry and its tag. The three confidence tags
          appear on every entry and every cycle page and were defined nowhere on
          the site — journey-walk 2026-08-24, J8.

          THE J8 TENSION IS REAL AND IS NOT RESOLVED HERE. Every entry renders a
          confidence label, so a reader now meets the tag up to ten times before
          reaching this definition. The ordering is the 2026-09-20 P3 cut and the
          fold defect it fixes is worse, but the cost is live: if a cold walk
          reports the tags reading as unexplained, the fix is an affordance that
          points here (the definition paragraph below carries an id for exactly
          that; it moved off this section for I-023), NOT moving the glossary
          back above the roster. */}
      <section
        aria-label="How the cycles are drawn, and what the confidence tags mean"
        className="mt-14"
      >
        <p className="text-[16px] leading-[1.65] text-ink/85">
          Each theory is drawn as a pure sinusoid from one period (for some
          theories the theorist&apos;s own figure, for others the midpoint of a
          stated range or a value this site derived) and one peak
          year, in some cases chosen by this site. Nine of the ten are paired with
          a real long-run data series. The arrow under each entry opens the
          longer story - what the theory actually claims, and the primary text
          where it&apos;s defined. Follow a cycle for its calibration
          rationale, sourcing, and provenance, or see all ten together on{" "}
          <Link
            href="/"
            className="underline decoration-ink/30 underline-offset-[3px] hover:decoration-ink transition-colors"
          >
            one axis
          </Link>
          .
        </p>
        {/* The tag links land HERE, on the definition itself (I-023): with the id on the
            section, a tap opened on the curves paragraph above at 16px and the definition
            began ~280px down (W-003 walk, 2026-10-03). scroll-mt-4 equals this paragraph's
            mt-4, so the curves paragraph ends exactly at the screen's top edge. */}
        <p
          id="confidence-tags"
          className="mt-4 scroll-mt-4 text-[13px] leading-relaxed text-ink-soft"
        >
          The confidence tag on each entry is this site&apos;s rough grading
          of the theory&apos;s evidence base:{" "}
          <em>narrative</em>
          {" — "}
          {confidenceGloss("narrative")};{" "}
          <em>quantitative</em>
          {" — "}
          {confidenceGloss("quantitative")};{" "}
          <em>empirical · contested</em>
          {" — "}
          {confidenceGloss("empirical-contested")}. The tag grades the
          theorist&apos;s own evidence for the period; the paired data series
          under an entry is a separate comparison this site added, which is
          why a narrative theory can still have one.
        </p>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-[24px] tracking-tight text-ink mb-2">
          Considered and excluded
        </h2>
        <p className="text-[14px] leading-relaxed text-ink-soft mb-5">
          A theory enters the roster only with an identifiable period - a
          single figure or a stated range - grounded in the theorist&apos;s
          primary text, a defensible anchor peak, and a citable source. Where
          the theorist gives a range or a phase structure rather than one
          number, we plot a stated midpoint and say so on the cycle&apos;s
          page. These famous candidates fail that bar - and the reasons are
          as instructive as the roster itself.
        </p>
        <ul className="space-y-4 border-t border-rule/30 pt-5">
          {EXCLUDED.map((e) => (
            <li key={e.name} className="text-[14px] leading-[1.6]">
              <span className="font-display text-[16px] tracking-tight font-medium text-ink">
                {e.name}
              </span>{" "}
              <span className="text-ink/80">- {e.reason}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[14px] leading-relaxed text-ink-soft border-l-2 border-ink/40 pl-3.5">
          <span className="uppercase tracking-[0.18em] text-[11px] font-medium text-ink-soft/80 mr-1.5 font-mono">
            Queued
          </span>
          Klingberg&apos;s foreign-policy mood cycle (~48y: phases Klingberg
          himself reported as averaging ~21 introvert + ~27 extrovert
          years; Klingberg 1952,{" "}<em>World Politics</em>{" "}4(2)) passes the
          theory bar, but no candidate paired series clears this site&apos;s
          redistribution-license requirement yet. It ships when its data
          does.
        </p>
      </section>

      <footer className="mt-10 pt-4 border-t border-rule/30 text-[13px] text-ink-soft">
        <Link
          href="/methods"
          className="underline decoration-ink/30 underline-offset-[3px] hover:decoration-ink transition-colors"
        >
          Methods and provenance
        </Link>
        {" · "}
        <Link
          href="/about"
          className="underline decoration-ink/30 underline-offset-[3px] hover:decoration-ink transition-colors"
        >
          What this is
        </Link>
      </footer>
    </div>
  );
}
