"use client";

import { useEffect, useRef, useState } from "react";
import { COPY_STATUS, copySnippet, type CopyOutcome } from "@/lib/copySnippet";

/**
 * The Copy control under one /embed/docs snippet (I-107). It copies the same `code` string the
 * page renders in the <pre> with id `targetId`; it sits outside that <pre>, so the snippet's
 * textContent (what scripts/check-embed-snippets.mjs reads) is unchanged.
 * - The visible label is "Copy"; the accessible name starts with it and names the snippet.
 * - The status line is always in the DOM (role="status"), so a screen reader hears the result.
 * - No font class: the button inherits the page's face, as the page's headings do, so under the
 *   design pass it takes the prose root's face and is never set in monospace.
 * - Each status says only what is true while it shows (Codex r1 on 5e7d5aa): only the newest
 *   attempt may set a result or a timer; "selected" is withdrawn as soon as the page selection
 *   stops being this snippet; nothing is set after unmount.
 */
export function CopySnippetButton({
  code,
  title,
  targetId,
}: {
  code: string;
  title: string;
  targetId: string;
}) {
  const [outcome, setOutcome] = useState<CopyOutcome | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attempt = useRef(0);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(
    () => () => {
      attempt.current += 1; // a write still in flight at unmount can no longer set anything
      clearTimer();
    },
    [],
  );

  // "The snippet is selected" holds only while it is: withdraw it when the selection moves.
  useEffect(() => {
    if (outcome !== "selected") return;
    const onChange = () => {
      if (window.getSelection()?.toString() !== code) setOutcome(null);
    };
    document.addEventListener("selectionchange", onChange);
    // A selection change that fired before this effect subscribed is caught here (Codex r2).
    onChange();
    return () => document.removeEventListener("selectionchange", onChange);
  }, [outcome, code]);

  function selectSnippet(): boolean {
    const el = document.getElementById(targetId);
    const selection = window.getSelection();
    if (!el || !selection) return false;
    const range = document.createRange();
    range.selectNodeContents(el);
    selection.removeAllRanges();
    selection.addRange(range);
    return selection.toString() === code;
  }

  async function onCopy() {
    const mine = ++attempt.current;
    clearTimer();
    setOutcome(null);
    // Read here, never at render: the page is rendered on the server. A stale attempt must not
    // move the selection either, so the fallback checks it is still the newest.
    const result = await copySnippet(code, navigator.clipboard, () => mine === attempt.current && selectSnippet());
    if (mine !== attempt.current) return;
    setOutcome(result);
    if (result === "copied") {
      timer.current = setTimeout(() => {
        if (mine === attempt.current) setOutcome(null);
      }, 4000);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
      <button
        type="button"
        onClick={onCopy}
        aria-label={`Copy the "${title}" snippet`}
        className="min-h-11 px-4 rounded-sm border border-foreground/30 text-sm font-semibold hover:bg-foreground/[0.05] transition-colors"
      >
        Copy
      </button>
      <span role="status" className="text-sm text-foreground/75 min-w-0">
        {outcome ? COPY_STATUS[outcome] : ""}
      </span>
    </div>
  );
}
