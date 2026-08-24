/**
 * Semantic terminal palette. Nearly everything is neutral; cobalt is reserved
 * for the active cursor and direct actions so a screen has one focal point.
 */
const noColor = Boolean(process.env.NO_COLOR);
const tone = (value: string): string | undefined => (noColor ? undefined : value);

export const palette = {
  accent: tone("#78a9ff"),
  accentDim: tone("#466caa"),
  accentDeep: tone("#263a59"),
  fg: {
    0: tone("#e8e6e1"),
    1: tone("#b9b7b0"),
    2: tone("#83817a"),
    3: tone("#54534e"),
  },
  bg: {
    base: tone("#101111"),
    raised: tone("#171818"),
    active: tone("#202328"),
  },
  border: tone("#303230"),
  borderStrong: tone("#50534f"),
  success: tone("#9bc58d"),
  warning: tone("#d4b16a"),
  error: tone("#d88c8c"),
} as const;

export type Palette = typeof palette;
