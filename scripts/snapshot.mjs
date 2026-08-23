import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";

const width = Number(process.argv[2] ?? 100);
const height = Number(process.argv[3] ?? 30);
const startPhase = process.argv[4] === "main" ? "main" : "greet";

const stdin = new EventEmitter();
stdin.isTTY = true;
stdin.setRawMode = () => {};
stdin.setEncoding = () => {};
stdin.ref = () => {};
stdin.unref = () => {};
stdin.read = () => null;
stdin.addListener = (ev, cb) => {
  stdin._cbs = stdin._cbs ?? {};
  stdin._cbs[ev] = cb;
  return stdin;
};
stdin.removeListener = (ev) => {
  if (stdin._cbs) delete stdin._cbs[ev];
  return stdin;
};

// Real Node stream so Ink's log-update works, with TTY-ish properties.
const stdout = new PassThrough();
stdout.isTTY = true;
stdout.columns = width;
stdout.rows = height;
stdout.off = stdout.removeListener.bind(stdout);

let captured = "";
stdout.on("data", (chunk) => {
  captured += chunk.toString();
});

const inkMod = await import("ink");
const render = inkMod.default ?? inkMod.render;
const { default: React } = await import("react");
const { App } = await import("../dist/cli-internal.js");

try {
  const inst = render(React.createElement(App, { startPhase }), {
    stdin,
    stdout,
    exitOnCtrlC: false,
    patchConsole: false,
  });

  await new Promise((r) => setTimeout(r, 1200));

  const frame = strip(captured).slice(-(height + 4));
  console.log(`=== ${startPhase.toUpperCase()} (${frame.length} rows) ===`);
  console.log(frame.join("\n"));

  inst.unmount();
  process.exit(0);
} catch (err) {
  console.error("snapshot error:", err);
  process.exit(1);
}

function strip(raw) {
  return raw
    .replace(/\x1b\][^\x07]*\x07/g, "")
    .replace(/\x1b\[[0-9;?]*[a-zA-Z]/g, "")
    .replace(/\x1b[()][0-9A-Z]/g, "")
    .replace(/\x1b/g, "")
    .replace(/\x07/g, "")
    .split("\n")
    .filter((l) => l.trim().length > 0);
}
