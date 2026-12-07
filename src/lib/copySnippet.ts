/**
 * Copy one /embed/docs snippet (I-107, 2026-12-07; round-0 list docs/claims/i107-round0-claims.md).
 *
 * What each outcome claims, and what makes it true:
 * - "copied": the clipboard write RESOLVED. Nothing else returns it.
 * - "selected": the write was unavailable or rejected, and the snippet's own element is now the
 *   page selection, with selected text equal to the snippet (the caller's `select` checks that).
 * - "failed": neither happened.
 * The write is the first await, so Safari still treats it as part of the tap.
 */
export type CopyOutcome = "copied" | "selected" | "failed";

export interface ClipboardLike {
  writeText(text: string): Promise<void>;
}

export async function copySnippet(
  code: string,
  clipboard: ClipboardLike | undefined,
  select: () => boolean,
): Promise<CopyOutcome> {
  if (clipboard && typeof clipboard.writeText === "function") {
    try {
      await clipboard.writeText(code);
      return "copied";
    } catch {
      // Blocked (permissions, an insecure context, a WebView): fall through to selecting it.
    }
  }
  let selected = false;
  try {
    selected = select();
  } catch {
    selected = false;
  }
  return selected ? "selected" : "failed";
}

/** The visible status line under the button. Every outcome says something: a failure is never silent. */
export const COPY_STATUS: Record<CopyOutcome, string> = {
  copied: "Copied.",
  selected: "Couldn't copy here. The snippet is selected, so use your device's Copy.",
  failed: "Couldn't copy here. Select the snippet and use your device's Copy.",
};
