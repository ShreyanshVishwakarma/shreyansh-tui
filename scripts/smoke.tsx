import { render } from "ink";
import { PassThrough } from "node:stream";
import React from "react";
import { App } from "../src/App.js";

const stdin = new PassThrough() as PassThrough & { isTTY: boolean; ref: () => void; unref: () => void; setRawMode: () => void };
stdin.isTTY = true;
stdin.ref = () => {};
stdin.unref = () => {};
stdin.setRawMode = () => {};

const instance = render(React.createElement(App), {
  exitOnCtrlC: false,
  patchConsole: false,
  stdin,
});

setTimeout(() => {
  instance.unmount();
  process.exit(0);
}, 2500);
