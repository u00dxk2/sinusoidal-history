// A claim page answers one searched question about a theory (cycles.json `question`), first
// screen and lifted text alike. The first is /cycles/dalio, "Is Ray Dalio's Big Cycle peaking?"
// (2026-10-15 night round): Search Console showed every Dalio query landing there, ranked 49-60,
// and nothing on the page answered in the searcher's words.
//
// Since 2026-12-24 the answer is written for the question. Until then every claim page opened on
// one shared line, "Not testable on its paired record", which speaks about this site's record and
// not about what the reader asked. Each answer still leads with what cannot be shown (two cold
// walks read the curve as confirmation when the drawing came first, I-047, I-048), and then gives
// the most useful fact this site holds.
//
// Three limits on the words:
//   - every figure is read from the frozen verdicts.json or is in the cycle's own
//     `reference_peak_rationale` / `caveat` (claimQuestion.test.ts checks both);
//   - no answer says where the present sits on a cycle (I-061, David 2026-10-21: "one wave per
//     cycle, stop at today");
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
  // "his own chart … 1950s": reference_peak_rationale, quoting Dalio's Ch. 5.
  dalio: (span) =>
    `Our data can't say. Dalio's own chart puts the US peak in the 1950s, and our US record spans ${span}.`,
  strauss_howe: (span) =>
    `Our data can't say. One crisis doesn't prove an 84-year cycle, and our US record spans ${span}.`,
  // The gaps are the rationale's own arithmetic. The record's length follows in the next section.
  turchin: () =>
    "Our data can't say. The US crises he names (1780s, 1860s, 2020s) fall about 80 and 160 years apart, not an even 150.",
  // "Studies disagree": the caveat, which names them.
  kondratiev: (span) =>
    `Unsettled: studies disagree, and our US record spans ${span}.`,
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
