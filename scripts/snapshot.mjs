import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";

const width = Number(process.argv[2] ?? 100);
const height = Number(process.argv[3] ?? 30);

const stdin = new EventEmitter();
stdin.isTTY = true;
stdin.setRawMode = () => {};
stdin.setEncoding = () => {};
stdin.ref = () => {};
stdin.unref = () => {};
stdin.read = () => null;

// Real Node stream so Ink's log-update works, with TTY-ish properties.
const stdout = new PassThrough();
stdout.isTTY = true;
stdout.columns = width;
stdout.rows = height;
stdout.on = (ev, cb) => {
  if (ev === "resize") stdout._resizeCb = cb;
  return stdout;
};
stdout.off = stdout.removeListener.bind(stdout);

let captured = "";
stdout.on("data", (chunk) => {
  captured += chunk.toString();
});

const inkMod = await import("ink");
const render = inkMod.default ?? inkMod.render;
const { App } = await import("../dist/cli-internal.js");

try {
  const inst = render(App, {
    stdin,
    stdout,
    exitOnCtrlC: false,
    patchConsole: false,
  });

  await new Promise((r) => setTimeout(r, 2500));
  console.error("captured bytes:", captured.length);
  inst.unmount();
  // Let the final frame flush.
  await new Promise((r) => setTimeout(r, 100));

  const stripped = captured
    .replace(/\x1b\][^\x07]*\x07/g, "")
    .replace(/\x1b\[[0-9;?]*[a-zA-Z]/g, "")
    .replace(/\x1b[()][0-9A-Z]/g, "")
    .replace(/\x1b/g, "")
    .replace(/\x07/g, "")
    .split("\n")
    .filter((l) => l.trim().length > 0);

  const last = stripped.slice(-height - 5);
  console.log(`=== last ${last.length} rows ===`);
  console.log(last.join("\n"));
  process.exit(0);
} catch (err) {
  console.error("snapshot error:", err);
  process.exit(1);
}
