import { describe, expect, it } from "vitest";
import { COPY_STATUS, copySnippet, type ClipboardLike } from "./copySnippet";

const CODE = '<iframe\n  src="https://sinusoidalhistory.com/embed"\n></iframe>';

describe("copySnippet (I-107)", () => {
  it("returns copied only after the write resolves, with the exact bytes", async () => {
    const written: string[] = [];
    const clipboard: ClipboardLike = {
      writeText: async (t) => {
        written.push(t);
      },
    };
    let selectCalls = 0;
    const out = await copySnippet(CODE, clipboard, () => {
      selectCalls += 1;
      return true;
    });
    expect(out).toBe("copied");
    expect(written).toEqual([CODE]);
    expect(selectCalls).toBe(0);
  });

  it("falls back to selecting when the write rejects", async () => {
    const clipboard: ClipboardLike = {
      writeText: () => Promise.reject(new Error("NotAllowedError")),
    };
    expect(await copySnippet(CODE, clipboard, () => true)).toBe("selected");
  });

  it("falls back to selecting when there is no clipboard API", async () => {
    expect(await copySnippet(CODE, undefined, () => true)).toBe("selected");
  });

  it("reports failed when neither the write nor the selection worked", async () => {
    expect(await copySnippet(CODE, undefined, () => false)).toBe("failed");
    expect(
      await copySnippet(CODE, undefined, () => {
        throw new Error("no selection API");
      }),
    ).toBe("failed");
  });

  it("never leaves an outcome silent", () => {
    for (const text of Object.values(COPY_STATUS)) expect(text.length).toBeGreaterThan(0);
  });
});
