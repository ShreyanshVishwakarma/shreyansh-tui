#!/usr/bin/env node
import { render } from "ink";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { App } from "./App.js";
import { disableMouseTracking } from "./hooks/useMouse.js";

function readVersion(): string {
  try {
    const here = dirname(fileURLToPath(import.meta.url));
    const pkg = JSON.parse(
      readFileSync(join(here, "..", "package.json"), "utf8"),
    ) as { version?: string };
    return pkg.version ?? "0.0.0";
  } catch {
    return "0.0.0";
  }
}

const args = process.argv.slice(2);

if (args.includes("--help") || args.includes("-h")) {
  const version = readVersion();
  process.stdout.write(`
  shreyansh-tui v${version} — a personal portfolio in your terminal

  Usage
    $ npx shreyansh-tui [options]

  Options
    --help       Show this help
    --version    Show version number

  Keys
    h/l or arrows   Switch sections     j/k or arrows   Move / scroll
    Enter           Select              Esc             Back
    Ctrl+K          Command palette     ?               Shortcuts
    g / G           Top / bottom        q or Ctrl+C     Quit
`);
  process.exit(0);
}

if (args.includes("--version") || args.includes("-v") || args.includes("-V")) {
  process.stdout.write(`shreyansh-tui v${readVersion()}\n`);
  process.exit(0);
}

/** Clear the screen and restore the cursor so quitting leaves no residue. */
function clearScreen(): void {
  const stdout = process.stdout as unknown as { isTTY?: boolean; write(s: string): unknown };
  if (!stdout.isTTY) return;
  try {
    stdout.write("\u001B[?25h"); // show cursor
    stdout.write("\u001B[2J"); // clear entire screen
    stdout.write("\u001B[1;1H"); // home cursor
  } catch {
    // Ignore — some wrapped streams reject raw writes.
  }
}

const instance = render(React.createElement(App), { exitOnCtrlC: false });

// Clean up on quit (q / Ctrl+C / command palette Quit): disable mouse
// tracking and clear the screen so nothing is left behind.
void instance.waitUntilExit().then(() => {
  disableMouseTracking();
  clearScreen();
});
