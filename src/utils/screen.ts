import type { MouseEvent } from "../hooks/useMouse.js";

/** Enter the alternate screen buffer + enable mouse tracking. */
export function enterAltScreen(): void {
  const stdout = process.stdout as unknown as { isTTY?: boolean; write(s: string): unknown };
  if (!stdout.isTTY) return;
  try {
    stdout.write("\u001B[?1049h\u001B[H"); // alt screen + home
    stdout.write("\u001B[?1000h\u001B[?1006h"); // mouse tracking
  } catch {
    // Ignore — some wrapped streams reject raw writes.
  }
}

/** Leave the alternate screen buffer + disable mouse tracking. */
export function leaveAltScreen(): void {
  const stdout = process.stdout as unknown as { isTTY?: boolean; write(s: string): unknown };
  if (!stdout.isTTY) return;
  try {
    stdout.write("\u001B[?1006l\u001B[?1000l"); // mouse off
    stdout.write("\u001B[?1049l"); // restore main screen
    stdout.write("\u001B[?25h"); // show cursor
  } catch {
    // Ignore.
  }
}

/**
 * Convert a screen point to content coordinates. Returns null when the
 * click is outside the content area (above/below the viewport).
 */
export function screenToContent(event: MouseEvent, contentTop: number): { x: number; y: number } | null {
  const y = event.y - contentTop;
  if (y < 0) return null;
  return { x: event.x, y };
}

export function hitRect(
  event: MouseEvent,
  rect: { left: number; top: number; width: number; height: number },
): boolean {
  return (
    event.x >= rect.left &&
    event.x < rect.left + rect.width &&
    event.y >= rect.top &&
    event.y < rect.top + rect.height
  );
}
