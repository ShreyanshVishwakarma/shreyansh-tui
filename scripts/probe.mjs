import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";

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

const stdout = new PassThrough();
stdout.isTTY = true;
stdout.columns = 100;
stdout.rows = 30;
stdout.off = stdout.removeListener.bind(stdout);

let captured = "";
stdout.on("data", (c) => {
  captured += c.toString();
});

const inkMod = await import("ink");
const render = inkMod.default ?? inkMod.render;
const { default: React } = await import("react");
const { App } = await import("../dist/cli-internal.js");

const startPhase = process.argv[2] === "main" ? "main" : "greet";

// Capture console.error so React warnings surface.
const errors = [];
const origError = console.error;
console.error = (...args) => {
  errors.push(args.join(" "));
  origError(...args);
};

try {
  const inst = render(
    React.createElement(App, { startPhase }),
    { stdin, stdout, exitOnCtrlC: false, patchConsole: false, debug: false },
  );
  await new Promise((r) => setTimeout(r, 1500));
  console.log("captured length:", captured.length);
  console.log("console errors:", errors.length, errors.slice(0, 5).join("\n---\n"));
  console.log("first 300:", JSON.stringify(captured.slice(0, 300)));
  inst.unmount();
  process.exit(0);
} catch (err) {
  console.error("probe error:", err);
  process.exit(1);
}
