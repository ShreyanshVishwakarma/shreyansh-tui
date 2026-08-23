import { render } from "ink";
import { PassThrough } from "node:stream";
import React from "react";
import { Home } from "../src/pages/Home.js";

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

function Probe() {
  return <Home width={72} />;
}

const instance = render(React.createElement(Probe), {
  exitOnCtrlC: false,
  patchConsole: false,
  stdin,
});

setTimeout(() => {
  instance.unmount();
  process.exit(0);
}, 600);
