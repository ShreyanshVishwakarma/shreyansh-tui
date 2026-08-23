/**
 * Animation — intentionally static.
 *
 * This app has no moving elements by design: no entrance animations,
 * no blinking cursors, no scanlines, no cycling hints. `STATIC` marks
 * that contract for future contributors.
 */

export const STATIC = true;

export const timing = {
  /** Statusbar clock tick. */
  clock: 60_000,
} as const;

export const spinnerFrames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"] as const;
