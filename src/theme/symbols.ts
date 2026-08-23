/**
 * Symbol vocabulary — terminal-safe Unicode only.
 *
 * Neo-retro editorial: thin rules, small blocks, pixel-ish markers,
 * directional arrows. No emoji, no heavy ASCII murals — the chunky
 * letterforms live in the hero, everything else stays glyph-modest.
 */

export const symbols = {
  /** Filled diamond — bullet markers. */
  diamond: "◆",
  /** Small filled square — pixel / block markers. */
  square: "▪",
  /** Small filled circle — inline separators. */
  dot: "•",
  /** Small hollow circle — secondary markers. */
  ring: "◦",
  /** Thin middle dot — metadata separators. */
  middot: "·",

  /** Directional arrows. */
  arrowRight: "→",
  arrowLeft: "←",
  arrowUp: "↑",
  arrowDown: "↓",
  /** External link marker. */
  link: "↗",

  /** Triangle markers for expandable rows. */
  caretDown: "▾",
  caretRight: "▸",

  /** Block cursor block. */
  cursor: "▏",

  /** Ellipsis. */
  ellipsis: "…",

  /** Radio on/off for status indicators. */
  radioOn: "●",
  radioOff: "○",
} as const;
