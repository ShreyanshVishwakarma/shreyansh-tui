import { useStdin } from "ink";
import { useEffect, useRef } from "react";

/**
 * Minimal SGR mouse event support for Ink.
 *
 * Terminal must be in mouse-tracking mode (DECSET 1006 + 1000), which we
 * enable when the app mounts. Ink's own key parser doesn't understand mouse
 * sequences, so we intercept the raw input and decode them here.
 *
 * Coordinates are 1-based (as reported by the terminal) and use the
 * full-terminal grid, matching the layout of our full-screen Shell.
 */

export interface MouseEvent {
  /** Column, 1-based. */
  x: number;
  /** Row, 1-based. */
  y: number;
  kind: "press" | "release" | "move" | "wheel";
  button: "left" | "right" | "middle" | "none";
  /** Present for wheel events. */
  direction?: "up" | "down";
}

// eslint-disable-next-line no-control-regex
const SGR = /^\x1b\[<(\d+);(\d+);(\d+)([Mm])$/;

interface StdinLike {
  isTTY?: boolean;
  setRawMode?(enabled: boolean): unknown;
  on(event: "data", cb: (chunk: Buffer) => void): unknown;
  off(event: "data", cb: (chunk: Buffer) => void): unknown;
}

function decode(bytes: Buffer): MouseEvent | null {
  const text = bytes.toString("utf8");
  const m = SGR.exec(text);
  if (!m) return null;
  const cb = Number(m[1]);
  const x = Number(m[2]);
  const y = Number(m[3]);
  const isPress = m[4] === "M";

  // Wheel events arrive as button codes 64 (up) / 65 (down).
  if (cb === 64 || cb === 65) {
    return { x, y, kind: "wheel", button: "none", direction: cb === 64 ? "up" : "down" };
  }

  const buttonBit = cb & 0b11;
  const button: MouseEvent["button"] =
    buttonBit === 0 ? "left" : buttonBit === 1 ? "middle" : buttonBit === 2 ? "right" : "none";
  // Bit 5 (0x20) indicates a motion event when set on a release ('m') frame;
  // xterm reports motion with the button bits intact.
  const motion = (cb & 0b100000) !== 0;
  const kind: MouseEvent["kind"] = motion ? "move" : isPress ? "press" : "release";
  return { x, y, kind, button };
}

export interface MouseListener {
  (event: MouseEvent): void;
}

/**
 * Subscribe to raw mouse events. Returns a stable setter you can use to
 * swap the active handler (avoiding re-subscription on every render).
 */
export function useMouse(getListener: () => MouseListener | undefined): void {
  const { stdin } = useStdin();
  const listenerRef = useRef<MouseListener | undefined>(undefined);
  listenerRef.current = getListener();

  useEffect(() => {
    const raw = stdin as unknown as StdinLike;
    if (!raw || typeof raw.on !== "function") return;

    const onData = (chunk: Buffer) => {
      const event = decode(chunk);
      if (event) listenerRef.current?.(event);
    };

    raw.on("data", onData);
    return () => {
      raw.off("data", onData);
    };
  }, [stdin]);
}

/** Enable DECSET 1000 (basic mouse) + 1006 (SGR coordinates). */
export function enableMouseTracking(): void {
  const stdout = process.stdout as unknown as { isTTY?: boolean; write(s: string): unknown };
  if (!stdout.isTTY) return;
  try {
    stdout.write("\x1b[?1000h\x1b[?1006h");
  } catch {
    // Ignore — some wrapped streams reject raw writes.
  }
}

/** Disable mouse tracking. */
export function disableMouseTracking(): void {
  const stdout = process.stdout as unknown as { isTTY?: boolean; write(s: string): unknown };
  if (!stdout.isTTY) return;
  try {
    stdout.write("\x1b[?1000l\x1b[?1006l");
  } catch {
    // Ignore.
  }
}

export interface HitRegion {
  /** Left column, 1-based (inclusive). */
  left: number;
  /** Top row, 1-based (inclusive). */
  top: number;
  /** Width in columns. */
  width: number;
  /** Height in rows. */
  height: number;
}

export function hitTest(region: HitRegion, event: MouseEvent): boolean {
  return (
    event.x >= region.left &&
    event.x < region.left + region.width &&
    event.y >= region.top &&
    event.y < region.top + region.height
  );
}
