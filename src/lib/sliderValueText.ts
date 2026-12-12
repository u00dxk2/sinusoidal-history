// What a screen reader says for a calibrate slider's thumb (I-112, 2026-12-12).
// A sighted reader sees the value and, once it differs, a "published <value>" note under the
// slider. The thumb's aria-valuetext carries the same comparison, as the distance from the
// published figure. At the published value it says only the value.

const years = (n: number) => `${n} ${n === 1 ? "year" : "years"}`;

/** "Reference peak year": "1807, 18 years after the published 1789". */
export function peakYearValueText(value: number, published: number): string {
  if (value === published) return String(value);
  const d = value - published;
  return `${value}, ${years(Math.abs(d))} ${d > 0 ? "after" : "before"} the published ${published}`;
}

/** "Period (years)": "84 years, 4 more than the published 80". */
export function periodValueText(value: number, published: number): string {
  if (value === published) return years(value);
  const d = value - published;
  return `${years(value)}, ${Math.abs(d)} ${d > 0 ? "more" : "fewer"} than the published ${published}`;
}
