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
