/**
 * Small, purposeful symbols. Set `TUI_ASCII=1` for terminals or fonts that
 * cannot reliably display Unicode decorations.
 */
const ascii = process.env.TUI_ASCII === "1" || process.env.TERM === "dumb";

export const symbols = {
  diamond: ascii ? ">" : "◆",
  square: ascii ? "*" : "▪",
  dot: ascii ? "*" : "•",
  ring: ascii ? "o" : "◦",
  middot: "|",
  arrowRight: ascii ? ">" : "→",
  arrowLeft: ascii ? "<" : "←",
  arrowUp: ascii ? "^" : "↑",
  arrowDown: ascii ? "v" : "↓",
  link: ascii ? ">" : "↗",
  caretDown: ascii ? "v" : "▾",
  caretRight: ascii ? ">" : "▸",
  cursor: ascii ? ">" : "▏",
  ellipsis: ascii ? "..." : "…",
  radioOn: ascii ? "*" : "●",
  radioOff: ascii ? "o" : "○",
} as const;
