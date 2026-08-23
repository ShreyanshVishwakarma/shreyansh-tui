/** Border vocabulary — used sparingly and deliberately. */

import { palette } from "./colors.js";

export const borders = {
  /** Thin hairline for horizontal rules and dividers. */
  hairline: palette.border,
  /** Slightly stronger line for frames. */
  frame: palette.borderStrong,
  /** Box-drawing characters used by framed surfaces. */
  box: {
    tl: "╭",
    tr: "╮",
    bl: "╰",
    br: "╯",
    h: "─",
    v: "│",
  },
  /** Rounded corners used by the quote box. */
  quote: {
    tl: "╭",
    tr: "╮",
    bl: "╰",
    br: "╯",
    h: "─",
    v: "│",
  },
} as const;
