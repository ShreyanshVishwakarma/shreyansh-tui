import { render } from "ink";
import { PassThrough } from "node:stream";
import React from "react";
import { App } from "../src/App.js";

const stdin = new PassThrough() as PassThrough & {
  isTTY: boolean;
  ref: () => void;
  unref: () => void;
  setRawMode: () => void;
};
stdin.isTTY = true;
stdin.ref = () => {};
stdin.unref = () => {};
stdin.setRawMode = () => {};

const chunks: Buffer[] = [];
const origWrite = process.stdout.write.bind(process.stdout);
process.stdout.write = ((chunk: unknown, ...rest: unknown[]) => {
  if (typeof chunk === "string" || Buffer.isBuffer(chunk)) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return true;
}) as typeof process.stdout.write;

const instance = render(React.createElement(App), {
  exitOnCtrlC: false,
  patchConsole: false,
  stdin,
});

setTimeout(() => {
  instance.unmount();
  process.stdout.write = origWrite;
  // Strip ANSI escape sequences and print only the last stable frame.
  const raw = Buffer.concat(chunks).toString("utf8");
  // The final frame is whatever remains after the last full repaint.
  const cleaned = raw
    .replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "")
    .replace(/\x1b\][^\x07]*\x07/g, "")
    .replace(/\x1b[()][AB0]/g, "");
  const lines = cleaned.split(/\r?\n/);
  // Dedupe: keep the last occurrence of each distinct line sequence.
  const frames: string[][] = [];
  let cur: string[] = [];
  for (const line of lines) {
    if (line === "") {
      if (cur.length > 0) {
        frames.push(cur);
        cur = [];
      }
    } else {
      cur.push(line);
    }
  }
  if (cur.length > 0) frames.push(cur);
  const last = frames[frames.length - 1] ?? [];
  process.stdout.write("\n--- FINAL FRAME ---\n");
  process.stdout.write(last.join("\n") + "\n");
  process.exit(0);
}, 2600);
