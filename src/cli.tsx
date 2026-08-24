#!/usr/bin/env node
import { render } from "ink";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { App } from "./App.js";
import { enterAltScreen, leaveAltScreen } from "./utils/screen.js";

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
    L               Switch perspective  Ctrl+K          Command palette
    g / G           Top / bottom        ?               Shortcuts
    q or Ctrl+C     Quit
`);
  process.exit(0);
}

if (args.includes("--version") || args.includes("-v") || args.includes("-V")) {
  process.stdout.write(`shreyansh-tui v${readVersion()}\n`);
  process.exit(0);
}

// Enter the alternate screen BEFORE rendering so the first frame paints
// onto it (otherwise the greet flashes on the main screen and lingers
// after exit).
enterAltScreen();

// Start on the greet (gravity-title launch moment); Enter advances into the
// main portfolio dashboard.
const instance = render(React.createElement(App, { startPhase: "greet" }), {
  exitOnCtrlC: false,
});

// Clean up on quit (q / Ctrl+C / command palette Quit): leave the
// alternate screen, which also disables mouse tracking and shows the cursor.
void instance.waitUntilExit().then(() => {
  leaveAltScreen();
});
