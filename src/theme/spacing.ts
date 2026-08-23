/** Spacing scale — multiples of 1 column / 1 row. */

export const space = {
  /** 0 columns */
  none: 0,
  /** 1 column */
  xxs: 1,
  /** 2 columns */
  xs: 2,
  /** 3 columns */
  sm: 3,
  /** 4 columns */
  md: 4,
  /** 6 columns */
  lg: 6,
  /** 8 columns */
  xl: 8,
  /** 12 columns */
  xxl: 12,
} as const;

/** Vertical rhythm between sections. */
export const rhythm = {
  /** Between a section label and its content. */
  tight: 1,
  /** Between blocks inside a section. */
  base: 1,
  /** Between major sections. */
  section: 2,
  /** Before a page's footer. */
  footer: 3,
} as const;
