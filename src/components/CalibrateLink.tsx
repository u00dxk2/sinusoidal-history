"use client";

import { useEffect, useRef, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { scrollToCalibration } from "@/lib/calibrateLanding";
import { useRangeState, useTabState } from "@/lib/urlState";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/** How long a press may wait for the panel. It mounts within a few frames once the chart is up. */
const GIVE_UP_MS = 10_000;

/** Any of these after the press means the reader has moved on: the landing is dropped. */
const MOVED_ON = ["wheel", "touchmove", "pointerdown", "keydown", "popstate"] as const;

/**
 * The home page's "Move a peak yourself". Until 2026-12-25 it was a plain link to
 * `/?tab=calibrate`: the tab changed two screens below and nothing on screen did (journey-walk
 * 2026-12-25). It opens the Calibrate tab, scrolls the curve and sliders onto the screen and puts
 * focus on the first slider.
 *
 * It also returns the chart to its full range: zoomed to Modern, the tab opened on a curve that
 * ends before the window starts, so moving its peak changed nothing (Codex r1). Back restores
 * the zoom.
 *
 * Not `arrive=1` through next/link: Viz reads that once, at mount, and on `/` it is already
 * mounted. The href carries it all the same, for a click before hydration, a new tab or no
 * client routing: those load the page, which lands on the curve by Viz's own rule (without moving
 * focus). It reads URL state, so a static page must render it inside <Suspense>.
 */
export default function CalibrateLink({ href, children, ...rest }: Props) {
  const [, setTab] = useTabState();
  const [, setRange] = useRangeState();
  const cancel = useRef(() => {});
  useEffect(() => () => cancel.current(), []);

  function open(e: MouseEvent<HTMLAnchorElement>) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    cancel.current();
    // An entry of its own, so Back returns to the view the reader left. Judged on the address
    // itself: the hook's value can lag a Back pressed just before.
    const now = new URLSearchParams(window.location.search);
    const history = now.get("tab") === "calibrate" && !now.has("range") ? "replace" : "push";
    void setTab("calibrate", { history });
    void setRange(null, { history });

    let frame = 0;
    const listeners = new AbortController();
    const stop = () => {
      cancelAnimationFrame(frame);
      listeners.abort();
    };
    cancel.current = stop;
    for (const type of MOVED_ON) {
      window.addEventListener(type, stop, { signal: listeners.signal, passive: true });
    }
    const giveUp = performance.now() + GIVE_UP_MS;
    const land = () => {
      const facet = document.querySelector<HTMLElement>("[data-calibrate-panel] [data-facet-id]");
      const slider = facet?.querySelector<HTMLElement>('[role="slider"]');
      if (facet && slider && scrollToCalibration(facet)) {
        slider.focus({ preventScroll: true });
        // A window too short for the curve and the slider together shows the slider.
        if (slider.getBoundingClientRect().bottom > window.innerHeight) {
          slider.scrollIntoView({ block: "center", behavior: "instant" });
        }
        stop();
      } else if (performance.now() < giveUp) {
        frame = requestAnimationFrame(land);
      } else stop();
    };
    frame = requestAnimationFrame(land);
  }

  return (
    <a href={href} onClick={open} {...rest}>
      {children}
    </a>
  );
}
