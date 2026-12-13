/**
 * Hand one URL to the reader's share sheet, or copy it (I-113, 2026-12-13; the facts behind each
 * outcome are in docs/claims/i113-round0-claims.md).
 *
 * - "shared": the share call resolved. It says nothing about delivery, so no words go with it.
 * - "dismissed": the reader closed the sheet, or one is already open. Nothing is copied.
 * - "copied": the clipboard write RESOLVED. Nothing else returns it.
 * - "failed": neither route worked, so the caller shows the link itself.
 *
 * Only the URL is sent, never a title or text: the preview's words are the page's own metadata,
 * which src/lib/sentPreviews.test.ts pins.
 */
export type SendOutcome = "shared" | "dismissed" | "copied" | "failed";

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
      const name = (error as { name?: string } | null)?.name;
      // AbortError: the reader closed the sheet. InvalidStateError: a sheet is already open.
      if (name === "AbortError" || name === "InvalidStateError") return "dismissed";
      // Anything else (blocked by policy, an in-app browser): fall through to copying.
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
  return "failed";
}
