import { describe, expect, it } from "vitest";
import { peakYearValueText, periodValueText } from "./sliderValueText";

describe("calibrate slider value text (I-112)", () => {
  it("says only the value at the published figure", () => {
    expect(peakYearValueText(1789, 1789)).toBe("1789");
    expect(periodValueText(80, 80)).toBe("80 years");
  });
  it("names the distance from the published peak year, both ways", () => {
    expect(peakYearValueText(1807, 1789)).toBe("1807, 18 years after the published 1789");
    expect(peakYearValueText(1788, 1789)).toBe("1788, 1 year before the published 1789");
  });
  it("names the distance from the published period, both ways", () => {
    expect(periodValueText(84, 80)).toBe("84 years, 4 more than the published 80");
    expect(periodValueText(79, 80)).toBe("79 years, 1 fewer than the published 80");
  });
});
