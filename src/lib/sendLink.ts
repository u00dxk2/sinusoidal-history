/**
 * Hand one URL to the reader's share sheet, or copy it (I-113, 2026-12-13; the facts behind each
 * outcome are in docs/claims/i113-round0-claims.md).
 *
 * - "shared": the share call resolved. It says nothing about delivery, so no words go with it.
 * - "copied": the clipboard write RESOLVED. Nothing else returns it.
 * - "show": neither happened, so the caller shows the link itself. That covers a closed sheet, a
 *   sheet that is already open, an in-app browser with no share targets (it rejects with the same
 *   AbortError as a reader closing the sheet, Codex r1 on 358db49), and a blocked clipboard. The
 *   reasons cannot be told apart, so none is named and no press ends in silence.
 *
 * Only the URL is sent, never a title or text: the preview's words are the page's own metadata,
 * which src/lib/sentPreviews.test.ts pins.
 */
export type SendOutcome = "shared" | "copied" | "show";

export interface SenderLike {
  share?: (data: { url: string }) => Promise<void>;
  clipboard?: { writeText(text: string): Promise<void> };
}

export async function sendLink(url: string, nav: SenderLike): Promise<SendOutcome> {
  if (typeof nav.share === "function") {
    try {
      await nav.share({ url });
      return "shared";
    } catch (error) {
      // The reader may have closed the sheet: never put something on their clipboard after that.
      const name = (error as { name?: string } | null)?.name;
      if (name === "AbortError" || name === "InvalidStateError") return "show";
      // Anything else (blocked by policy): fall through to copying.
    }
  }
  try {
    if (nav.clipboard) {
      await nav.clipboard.writeText(url);
      return "copied";
    }
  } catch {
    // Blocked: the caller shows the link.
  }
  return "show";
}
