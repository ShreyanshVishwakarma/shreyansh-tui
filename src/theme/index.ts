/**
 * Theme — the single source of truth for the whole application.
 *
 * Colors resolve to Ink/Chalk hex strings; text helpers compose directly
 * into Ink <Text> props so styling is centralized and never duplicated.
 */

import { palette } from "./colors.js";
import { borders } from "./borders.js";
import { space, rhythm } from "./spacing.js";
import { symbols } from "./symbols.js";
import { timing, spinnerFrames, STATIC } from "./animation.js";

export { palette, borders, space, rhythm, symbols, timing, spinnerFrames, STATIC };

/** Ink <Text> color props for a given palette key. */
export const ink = {
  accent: palette.accent,
  accentDim: palette.accentDim,
  accentDeep: palette.accentDeep,
  text: palette.fg[0],
  secondary: palette.fg[1],
  muted: palette.fg[2],
  faint: palette.fg[3],
  border: palette.border,
  borderStrong: palette.borderStrong,
  bgBase: palette.bg.base,
  bgRaised: palette.bg.raised,
  bgActive: palette.bg.active,
} as const;

export type InkColor = (typeof ink)[keyof typeof ink];

/** String-level helpers (legacy chalk-flavored API kept for markdown/line rendering). */
export const chalk = {
  text: palette.fg[0],
  secondary: palette.fg[1],
  muted: palette.fg[2],
  faint: palette.fg[3],
  accent: palette.accent,
  accentDim: palette.accentDim,
  border: palette.border,
} as const;
