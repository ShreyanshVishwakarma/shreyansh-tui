import { Box } from "ink";
import { forwardRef, useImperativeHandle, useEffect, useRef, useState } from "react";
import type { StyledLine } from "./MarkdownView.js";
import { LinesView } from "./MarkdownView.js";
import { ScrollIndicator } from "./ScrollIndicator.js";
import { useReveal } from "../hooks/useReveal.js";
import { motionReduced } from "../theme/index.js";

export interface ScrollHandle {
  lineUp(): void;
  lineDown(): void;
  pageUp(): void;
  pageDown(): void;
  toTop(): void;
  toBottom(): void;
}

interface ScrollableLinesProps {
  lines: StyledLine[];
  height: number;
  onProgress?: (fraction: number) => void;
  /** Hide the scroll rail entirely. */
  noRail?: boolean;
  /** Show a percentage label under the rail. */
  showPercent?: boolean;
  /**
   * Reveal the initial visible lines progressively on mount (one-time).
   * Lines beyond the reveal window render as blanks so the frame stays
   * pixel-clean with no layout jump.
   */
  reveal?: boolean;
}

/** Renders a vertical slice of styled lines with imperative scrolling. */
export const ScrollableLines = forwardRef<ScrollHandle, ScrollableLinesProps>(
  function ScrollableLines({ lines, height, onProgress, noRail = false, showPercent = false, reveal = false }, ref) {
    const [offset, setOffset] = useState(0);
    const offsetRef = useRef(0);

    const maxScroll = Math.max(lines.length - height, 0);

    // One-time progressive reveal of the first visible window on mount.
    const revealed = useReveal({ count: Math.min(height, lines.length), stepMs: 30 });

    const clampAndReport = (next: number): void => {
      const clamped = Math.min(Math.max(next, 0), maxScroll);
      offsetRef.current = clamped;
      setOffset(clamped);
      onProgress?.(maxScroll === 0 ? 1 : clamped / maxScroll);
    };

    useEffect(() => {
      const clamped = Math.min(offsetRef.current, maxScroll);
      offsetRef.current = clamped;
      setOffset(clamped);
      onProgress?.(maxScroll === 0 ? 1 : clamped / maxScroll);
    }, [lines.length, height]);

    useImperativeHandle(ref, () => ({
      lineUp: () => clampAndReport(offsetRef.current - 1),
      lineDown: () => clampAndReport(offsetRef.current + 1),
      pageUp: () => clampAndReport(offsetRef.current - Math.max(height - 2, 1)),
      pageDown: () => clampAndReport(offsetRef.current + Math.max(height - 2, 1)),
      toTop: () => clampAndReport(0),
      toBottom: () => clampAndReport(maxScroll),
    }));

    if (lines.length === 0) return null;

    const visible = lines.slice(offset, offset + height);
    // While revealing, pad the not-yet-shown lines so the frame height is
    // stable and text never scrambles; after reveal the slice is untouched.
    const shown = reveal && !motionReduced
      ? visible.map((line, index) => (index < revealed ? line : { text: "", kind: "body" as const }))
      : visible;
    const showRail = !noRail && maxScroll > 0;
    const fraction = maxScroll === 0 ? 1 : offset / maxScroll;

    return (
      <Box>
        <Box flexGrow={1}>
          <LinesView lines={shown} />
        </Box>
        {showRail ? (
          <ScrollIndicator
            fraction={fraction}
            height={Math.max(height, 3)}
            label={showPercent ? `${Math.round(fraction * 100)}%` : undefined}
          />
        ) : null}
      </Box>
    );
  },
);
