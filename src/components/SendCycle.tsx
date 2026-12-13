"use client";

import { useEffect, useRef, useState } from "react";
import { sendLink, type SendOutcome } from "@/lib/sendLink";

/**
 * "Send this cycle": hands over the cycle's own page (I-113). The focused card's address
 * (`/?focus=<id>`) previews as the generic home card, so the link sent is always /cycles/<slug>,
 * whose preview names the cycle and carries its "Does it hold up?" card.
 *
 * - `changed`: the reader has moved a slider. The page they send draws the published cycle, so the
 *   control says so BEFORE the press.
 * - The note and the status share one slot in a fixed-height row, so the note appearing on the
 *   first drag step moves nothing under the finger (the I-086 fault).
 * - The status region is always in the DOM, so a screen reader hears the result.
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
  const attempt = useRef(0);

  useEffect(
    () => () => {
      attempt.current += 1; // a send still in flight at unmount can no longer set anything
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function onSend() {
    const mine = ++attempt.current;
    if (timer.current) clearTimeout(timer.current);
    setOutcome(null);
    const result = await sendLink(url, navigator);
    if (mine !== attempt.current) return;
    setOutcome(result);
    if (result === "copied") {
      timer.current = setTimeout(() => {
        if (mine === attempt.current) setOutcome(null);
      }, 4000);
    }
  }

  const status =
    outcome === "copied" ? "Link copied." : outcome === "failed" ? "Couldn't copy. Here is the link:" : "";

  return (
    <div data-send-cycle-root={cycleId} className={className}>
      <div className="flex items-center gap-3 h-11">
        <button
          type="button"
          data-send-cycle={cycleId}
          onClick={onSend}
          className="h-11 flex-shrink-0 px-3 rounded-sm border border-rule/50 text-[13px] font-medium text-ink hover:bg-paper-deep transition-colors"
        >
          Send this cycle
        </button>
        <div className="min-w-0 text-[12px] leading-[14px] text-ink-soft">
          <span role="status">{status}</span>
          {changed && !status && <span data-send-note>The link opens the published cycle.</span>}
        </div>
      </div>
      {outcome === "failed" && (
        <p data-send-link className="mt-1 text-[13px] leading-snug text-ink break-all select-all">
          {url}
        </p>
      )}
    </div>
  );
}
