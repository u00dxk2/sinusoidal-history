// A claim page answers one searched question about a theory (cycles.json `question`), first
// screen and lifted text alike. The first is /cycles/dalio, "Is Ray Dalio's Big Cycle peaking?"
// (2026-10-15 night round): Search Console showed every Dalio query landing there, ranked 49-60,
// and nothing on the page answered in the searcher's words.
//
// Since 2026-12-24 the answer is written for the question. Until then every claim page opened on
// one shared line, "Not testable on its paired record", which speaks about this site's record and
// not about what the reader asked. Each answer now gives the theorist's own word first, named as
// theirs and linked (ANSWER_SOURCES), and in the next breath what our record can and cannot show.
// Two cold walks read the CURVE as confirmation (I-047, I-048): it stays below the answer.
//
// Three limits on the words:
//   - every figure is read from the frozen verdicts.json, is in the cycle's own
//     `reference_peak_rationale` / `caveat`, or is on the page linked in ANSWER_SOURCES;
//   - this site never says where the present sits on a cycle (I-061, David 2026-10-21: "one wave
//     per cycle, stop at today"). A theorist's own claim about now is reported as theirs, and never
//     read off this site's wave;
//   - the cross-grid result is not used here. It sets a borrowed period against a record the
//     theory is not paired with, so it is not a test of the theory (crossGridLine.ts).

import type { Cycle } from "@/data/types";
import type { ClaimAnswer } from "@/lib/cycleRoutes";
import { spectralVerdictForCycle } from "@/lib/spectral";

/** What a claim page's drawing is, in the verdict box and the answer text. */
export const CLAIM_NOT_EVIDENCE =
  "The wave on this page is this site's drawing. It is not a forecast, and not evidence for or against the cycle.";

/** Each answer, given how much of the record there is ("2.0 of the 3.0 cycles our test needs"). */
const ANSWERS: Record<string, (span: string) => string> = {
  // reference_peak_rationale: his chart "shows US decline after 1950", peaks "in the 1950s" (link below).
  // That chart is of US power and the 75 years are this site's pick from his debt-cycle range, so
  // the second sentence claims only our wave and no figure (Codex r1 and r2, 2026-12-24).
  dalio: () =>
    "On his chart US power is long past its 1950s peak. Our GDP record is too short to test the 75-year wave we drew.",
  strauss_howe: (span) =>
    `Co-author Neil Howe says yes, since 2008. Our US record can't test the cycle: it spans ${span}.`,
  // Never "he claims a 150-year beat": he writes "you cannot expect strict periodicity", and 150 is
  // the period this site draws. Nor "too short to test it": a wealth record could not say whether
  // his 2020s forecast came true at any length (Codex r1, 2026-12-24). The record's length follows in the next section.
  turchin: () =>
    "He forecast peak US instability in the 2020s, but expects no strict period. Our wealth record is too short for our cycle test.",
  // "Studies disagree": the caveat, which names them.
  kondratiev: (span) =>
    `Unsettled: studies disagree, and our US record spans ${span}.`,
};

/** Where each theorist says what the answer reports, linked right under the verdict box. */
export const ANSWER_SOURCES: Record<string, { lead: string; links: { label: string; url: string }[] }> = {
  dalio: {
    // The 2020 online chapter carries the words our rationale quotes. The 2021 book numbers its
    // chapters differently, so it is not cited for them.
    lead: "In Dalio's own words:",
    links: [
      {
        label: "The Big Cycles of the United States and the Dollar, Part 1",
        url: "https://www.linkedin.com/pulse/chapter-4-big-cycle-united-states-dollar-part-1-ray-dalio",
      },
    ],
  },
  strauss_howe: {
    lead: "In Howe's own words:",
    links: [
      {
        label: "Art of Manliness podcast 913",
        url: "https://www.artofmanliness.com/culture/history/podcast-913-the-fourth-turning-how-historys-crisis-period-could-unfold/",
      },
    ],
  },
  turchin: {
    lead: "In Turchin's own words:",
    links: [
      { label: "his 2016 forecast", url: "https://today.uconn.edu/2016/12/using-social-science-to-predict-the-future" },
      { label: "why he expects no strict period", url: "https://peterturchin.com/does-history-cycle/" },
    ],
  },
};

/**
 * The question, the answer, the meta description and the answer text, or null for a cycle that is
 * not a claim page. Null too once a verdict becomes eligible: every answer above says the record
 * is too short, so a page with a real result must get new words, never these. The question rides
 * in the description so a consumer lifting the description alone knows what the answer is to
 * (Codex r1 on 5dd93d2, LOW).
 */
export function claimAnswer(cycle: Cycle): ClaimAnswer | null {
  const verdict = spectralVerdictForCycle(cycle.id);
  const write = ANSWERS[cycle.id];
  if (!cycle.question || !write || !verdict || verdict.eligible) return null;
  const answer = write(`${verdict.cycles_covered.toFixed(1)} of the 3.0 cycles our test needs`);
  return {
    question: cycle.question,
    answer,
    description: `${cycle.question} ${answer}`,
    text: `${answer} ${CLAIM_NOT_EVIDENCE}`,
  };
}
