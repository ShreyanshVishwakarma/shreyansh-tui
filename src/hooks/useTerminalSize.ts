import { useStdout } from "ink";
import { useEffect, useState } from "react";

export interface TerminalSize {
  columns: number;
  rows: number;
}

/** Terminal size with sane minimums so the layout never collapses to 0. */
export function useTerminalSizeSafe(): TerminalSize {
  const { stdout } = useStdout();
  const [size, setSize] = useState<TerminalSize>(() => ({
    columns: Math.max(stdout.columns || 80, 20),
    rows: Math.max(stdout.rows || 24, 10),
  }));

  useEffect(() => {
    const update = () =>
      setSize({
        columns: Math.max(stdout.columns || 80, 20),
        rows: Math.max(stdout.rows || 24, 10),
      });
    stdout.on("resize", update);
    return () => {
      stdout.off("resize", update);
    };
  }, [stdout]);

  return size;
}

export const MIN_COLUMNS = 62;
export const MIN_ROWS = 18;

export function isTooSmall({ columns, rows }: TerminalSize): boolean {
  return columns < MIN_COLUMNS || rows < MIN_ROWS;
}
