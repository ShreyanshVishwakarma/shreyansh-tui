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

let writes = 0;
const writesList = [];
const origWrite = stdout.write.bind(stdout);
stdout.write = (chunk, ...rest) => {
  writes++;
  writesList.push(chunk.toString());
  return origWrite(chunk, ...rest);
};
stdout.off = stdout.removeListener.bind(stdout);

const inkMod = await import("ink");
const render = inkMod.default ?? inkMod.render;
const { App } = await import("../dist/cli-internal.js");

const origError = console.error;
console.error = (...args) => {
  origError("[app]", ...args);
};

try {
  const inst = render(App, {
    stdin,
    stdout,
    exitOnCtrlC: false,
    patchConsole: false,
    debug: true,
  });

  const timer = setTimeout(() => {
    console.error("writes after 2s:", writes, "sizes:", writesList.map((w) => w.length).slice(0, 8));
    const last = writesList.at(-1) ?? "";
    console.error("last 300:", JSON.stringify(last.slice(-300)));
    inst.unmount();
    process.exit(0);
  }, 2000);

  try {
    await inst.waitUntilExit;
    clearTimeout(timer);
    console.error("app exited; writes:", writes);
    process.exit(0);
  } catch (err) {
    clearTimeout(timer);
    console.error("APP ERROR:", err);
    process.exit(1);
  }
} catch (err) {
  console.error("probe error:", err);
  process.exit(1);
}
