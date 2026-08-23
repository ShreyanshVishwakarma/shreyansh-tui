/**
 * Typography scale — clear levels: display / heading / body / meta / hint.
 * Rendered entirely with terminal attributes + the monochrome ramp.
 */

export const typeScale = {
  /** Large screen heading — the user's name. */
  display: "bold",
  /** Page / section headings. */
  heading: "bold",
  /** Body copy. */
  body: "normal",
  /** Secondary / descriptive text. */
  secondary: "dim",
  /** Labels, dates, counts — small-caps feel via spacing + color. */
  meta: "dim",
  /** Keyboard hints, footers. */
  hint: "dim",
} as const;

export type TypeLevel = keyof typeof typeScale;

/** Uppercase micro-label treatment shared across sections. */
export const LABEL = {
  transform: (s: string) => s.toUpperCase(),
  tracking: " ",
} as const;

export function labelize(s: string): string {
  return LABEL.transform(s);
}

/** Field width used by two-column editorial grids (projects / about). */
export const COLUMN = 14;
