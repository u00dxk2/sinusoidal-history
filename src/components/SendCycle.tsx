"use client";

import { useEffect, useId, useRef, useState } from "react";
import { sendLink, type SendOutcome } from "@/lib/sendLink";

/**
 * "Send this cycle": hands over the cycle's own page (I-113). The focused card's address
 * (`/?focus=<id>`) previews as the generic home card, so the link sent is always /cycles/<slug>,
 * whose preview names the cycle and carries its "Does it hold up?" card.
 *
 * - `changed`: the reader has moved a slider. The page they send draws the published cycle, so the
 *   control says so beside the button, and the copied words say it too while they stand in for it.
 * - That slot sits in a fixed-height row, so the note appearing on the first drag step moves
 *   nothing under the finger (the I-086 fault). Its words are short enough for three 14px lines
 *   at 256px wide (a 320px phone at 125% zoom).
 * - Once the browser answers a press, the sheet took the link, or the copy resolved, or the link
 *   itself is shown, as a real link, so it can be reached by keyboard and long-pressed. While the
 *   browser has not answered (an open sheet, a permission prompt), the control says nothing.
 * - Both status regions are always in the DOM, so a screen reader hears the result.
 * - It sends no event and stores nothing: /colophon#privacy stays true as written.
 */
export default function SendCycle({
  cycleId,
  url,
  changed = false,
  className = "",
}: {
  cycleId: string;
  url: string;
  changed?: boolean;
  className?: string;
}) {
  const [outcome, setOutcome] = useState<SendOutcome | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const noteId = useId();

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function onSend() {
    if (timer.current) clearTimeout(timer.current);
    // A link already shown stays until a later press really shares or copies (Codex r2).
    setOutcome((was) => (was === "show" ? was : null));
    const result = await sendLink(url, navigator);
    // Every result lands, whichever press it belongs to: each is true of the one link there is.
    if (timer.current) clearTimeout(timer.current);
    setOutcome(result);
    if (result === "copied") timer.current = setTimeout(() => setOutcome(null), 4000);
  }

  const copied = outcome === "copied";

  return (
    <div data-send-cycle-root={cycleId} className={className}>
      <div className="flex items-center gap-3 h-11">
        <button
          type="button"
          data-send-cycle={cycleId}
          onClick={onSend}
          aria-describedby={changed && !copied ? noteId : undefined}
          className="h-11 flex-shrink-0 px-3 rounded-sm border border-rule/50 text-[13px] font-medium text-ink hover:bg-paper-deep transition-colors"
        >
          Send this cycle
        </button>
        <div className="min-w-0 text-[12px] leading-[14px] text-ink-soft">
          <span role="status" data-send-copied>
            {copied ? (changed ? "Published cycle link copied." : "Link copied.") : ""}
          </span>
          {changed && !copied && (
            <span id={noteId} data-send-note>
              Sends the published cycle.
            </span>
          )}
        </div>
      </div>
      <p role="status" data-send-link className="text-[13px] leading-snug text-ink-soft">
        {outcome === "show" && (
          <>
            Here is the link:{" "}
            <a
              href={url}
              className="inline-block py-[13px] text-ink break-all underline decoration-ink/30 underline-offset-[3px]"
            >
              {url}
            </a>
          </>
        )}
      </p>
    </div>
  );
}
