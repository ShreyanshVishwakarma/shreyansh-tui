import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";

const width = Number(process.argv[2] ?? 100);
const height = Number(process.argv[3] ?? 40);

const stdin = new EventEmitter();
stdin.isTTY = true;
stdin.setRawMode = () => {};
stdin.setEncoding = () => {};
stdin.ref = () => {};
stdin.unref = () => {};
stdin.read = () => {
  const out = pendingInput;
  pendingInput = "";
  return out.length > 0 ? out : null;
};
stdin.addListener = (ev, cb) => {
  stdin._cbs = stdin._cbs ?? {};
  stdin._cbs[ev] = cb;
  return stdin;
};
stdin.removeListener = (ev) => {
  if (stdin._cbs) delete stdin._cbs[ev];
  return stdin;
};

let pendingInput = "";
const fireInput = (s) => {
  pendingInput += s;
  const cb = stdin._cbs?.readable;
  if (cb) cb();
};

const stdout = new PassThrough();
stdout.isTTY = true;
stdout.columns = width;
stdout.rows = height;
stdout.off = stdout.removeListener.bind(stdout);

let captured = "";
stdout.on("data", (c) => {
  captured += c.toString();
});

const inkMod = await import("ink");
const render = inkMod.default ?? inkMod.render;
const { default: React } = await import("react");
const { App } = await import("../dist/cli-internal.js");

const startPhase = process.argv[4] === "projects" || process.argv[5] === "projects" ? "main" : process.argv[2] === "greet" ? "greet" : "main";
const startPage = process.argv[4] === "projects" || process.argv[5] === "projects" ? "projects" : undefined;

try {
  const inst = render(React.createElement(App, { startPhase, startPage }), {
    stdin,
    stdout,
    exitOnCtrlC: false,
    patchConsole: false,
  });

  await new Promise((r) => setTimeout(r, 1000));

  const frame = strip(captured).slice(-(height + 4));
  console.log(`=== ${startPage ?? "main"} (${frame.length} rows) ===`);
  console.log(frame.join("\n"));
  console.log("has CTF:", captured.includes("CTF"));
  console.log("has 01:", captured.includes("01"));
  console.log("has 'SELECTED':", captured.includes("SELECTED"));

  inst.unmount();
  process.exit(0);
} catch (err) {
  console.error("probe error:", err);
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
