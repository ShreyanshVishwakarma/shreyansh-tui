/**
 * Palette — pure monochrome editorial.
 *
 * Neutral charcoal background, warm-gray text ramp. No accent color, no
 * tinted surfaces. Hierarchy is expressed through brightness (body →
 * secondary → muted → faint) and weight (bold for active/selected).
 */

export const palette = {
  /** Reserved key — kept neutral gray so nothing reads as a color accent. */
  accent: "#8a8a8a",
  accentDim: "#5a5a5a",
  accentDeep: "#3a3a3a",

  /** Foreground ramp — warm gray. */
  fg: {
    0: "#e6e4e0", // body
    1: "#b8b6b0", // secondary
    2: "#8a8880", // muted
    3: "#5a5850", // faint (hairlines, ghost text)
  },

  /** Background — neutral charcoal. */
  bg: {
    base: "#101010",
    raised: "#171717",
    active: "#1f1f1f",
  },

  /** Borders / hairlines. */
  border: "#2e2e2e",
  borderStrong: "#444444",
} as const;

export type Palette = typeof palette;
