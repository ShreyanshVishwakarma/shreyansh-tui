/**
 * Motion is intentionally rare: one entry reveal, no ambient animation.
 * `TUI_REDUCE_MOTION=1` makes the reveal immediate.
 */
export const motionReduced = process.env.TUI_REDUCE_MOTION === "1";

export const timing = {
  /** Statusbar clock tick. */
  clock: 60_000,
  /** One-time greeting stages; never used as an animation loop. */
  greetingPrimary: 100,
  greetingAction: 170,
  /** One-time lens selection shutter. */
  lensShutter: 180,
} as const;

export const spinnerFrames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"] as const;
