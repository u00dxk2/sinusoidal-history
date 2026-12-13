import { describe, expect, it, vi } from "vitest";
import { sendLink } from "./sendLink";

const URL = "https://sinusoidalhistory.com/cycles/dalio";
const rejects = (name: string) => vi.fn(async () => {
  throw Object.assign(new Error(name), { name });
});

describe("sendLink", () => {
  it("shares the URL alone, with no title or text, and copies nothing", async () => {
    const share = vi.fn(async () => {});
    const writeText = vi.fn(async () => {});
    expect(await sendLink(URL, { share, clipboard: { writeText } })).toBe("shared");
    expect(share.mock.calls).toEqual([[{ url: URL }]]);
    expect(writeText).not.toHaveBeenCalled();
  });

  it.each(["AbortError", "InvalidStateError"])("on %s copies nothing and asks for the link to be shown", async (name) => {
    const writeText = vi.fn(async () => {});
    expect(await sendLink(URL, { share: rejects(name), clipboard: { writeText } })).toBe("show");
    expect(writeText).not.toHaveBeenCalled();
  });

  it("copies when there is no share sheet, or it is blocked", async () => {
    for (const share of [undefined, rejects("NotAllowedError")]) {
      const writeText = vi.fn(async () => {});
      expect(await sendLink(URL, { share, clipboard: { writeText } })).toBe("copied");
      expect(writeText.mock.calls).toEqual([[URL]]);
    }
  });

  it("never reports a copy that did not happen", async () => {
    expect(await sendLink(URL, {})).toBe("show");
    expect(await sendLink(URL, { clipboard: { writeText: rejects("NotAllowedError") } })).toBe("show");
  });

  it("calls share as a method, as browsers require", async () => {
    const nav = {
      async share() {
        if (this !== nav) throw new TypeError("Illegal invocation");
      },
    };
    expect(await sendLink(URL, nav)).toBe("shared");
  });
});
