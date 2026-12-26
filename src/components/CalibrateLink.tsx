"use client";

import { useEffect, useRef, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { scrollToCalibration } from "@/lib/calibrateLanding";
import { useTabState } from "@/lib/urlState";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/** About a second at 60 frames: the panel mounts within a few; past that, stop trying. */
const MAX_FRAMES = 60;

/**
 * The home page's "Move a peak yourself". Until 2026-12-25 it was a plain link to
 * `/?tab=calibrate`: the tab changed two screens below and nothing on screen did (journey-walk
 * 2026-12-25). It opens the Calibrate tab, scrolls the curve and sliders onto the screen and puts
 * focus on the first slider.
 *
 * Not `arrive=1` through next/link: Viz reads that once, at mount, and on `/` it is already
 * mounted. The href carries it all the same, for a click before hydration, a new tab or no
 * JavaScript: those load the page, which lands on the curve by Viz's own rule (without moving
 * focus). It reads URL state, so a static page must render it inside <Suspense>.
 */
export default function CalibrateLink({ href, children, ...rest }: Props) {
  const [tab, setTab] = useTabState();
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function open(e: MouseEvent<HTMLAnchorElement>) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    // An entry of its own, so Back returns to the view the reader left.
    if (tab !== "calibrate") void setTab("calibrate", { history: "push" });
    let left = MAX_FRAMES;
    const land = () => {
      const facet = document.querySelector<HTMLElement>("[data-calibrate-panel] [data-facet-id]");
      const slider = facet?.querySelector<HTMLElement>('[role="slider"]');
      if (facet && slider && scrollToCalibration(facet)) {
        slider.focus({ preventScroll: true });
      } else if (--left > 0) {
        frame.current = requestAnimationFrame(land);
      }
    };
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(land);
  }

  return (
    <a href={href} onClick={open} {...rest}>
      {children}
    </a>
  );
}
