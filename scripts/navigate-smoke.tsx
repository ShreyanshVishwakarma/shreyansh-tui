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

const instance = render(React.createElement(App), {
  exitOnCtrlC: false,
  patchConsole: false,
  stdin,
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  await sleep(900); // boot
  const steps: Array<[string, number]> = [
    ["l", 300], // -> projects
    ["\r", 300], // open project detail
    ["\x1b", 300], // back
    ["l", 300], // -> blogs
    ["\r", 400], // open blog detail
    ["j", 100], // scroll down
    ["\x1b", 300], // back
    ["l", 300], // -> collection
    ["\r", 200], // collapse first category
    ["j", 100],
    ["\r", 200], // expand next category
    ["l", 300], // -> about
    ["\x02", 300], // ctrl+b ignored
    ["k", 200], // ?
    ["\x0b", 300], // ctrl+k palette
    ["git", 300], // type query
    ["\r", 300], // run command (open GitHub - no browser here)
    ["?", 300], // help overlay
    ["q", 100], // quit via q? q quits app
  ];
  for (const [key, delay] of steps) {
    stdin.write(key);
    await sleep(delay);
  }
  await sleep(500);
  instance.unmount();
  process.exit(0);
}

void main();
