import { useEffect, useRef, useState } from "react";
import { motionReduced } from "../theme/index.js";

interface RevealOptions {
  /** Number of items to reveal. */
  count: number;
  /** Time between each staged reveal step. */
  stepMs?: number;
  /** Start revealed at this index (all lines up to it show instantly). */
  from?: number;
}

/**
 * One-time progressive reveal on mount — the sole entrance animation for
 * content. Counts up to `count` at `stepMs` intervals so children can fade
 * in sequentially; when motion is reduced it returns `count` immediately.
 *
 * Only the first render drives the animation: later changes to `count` (e.g.
 * a selection-driven window shifting while a list is live) never re-trigger
 * the reveal, so motion never plays twice.
 */
export function useReveal({ count, stepMs = 34, from = 0 }: RevealOptions): number {
  const [revealed, setRevealed] = useState(motionReduced ? count : from);
  const started = useRef(false);

  useEffect(() => {
    // The reveal runs exactly once per mount; stepMs/count changes afterward
    // (e.g. a selection-driven window) must never re-trigger the animation.
    if (started.current) return;
    started.current = true;

    if (motionReduced) {
      setRevealed(count);
      return;
    }
    if (count <= from) {
      setRevealed(count);
      return;
    }
    let step = from;
    setRevealed(from);
    const id = setInterval(() => {
      step += 1;
      setRevealed(step);
      if (step >= count) clearInterval(id);
    }, stepMs);
    return () => clearInterval(id);
  }, []);

  return revealed;
}