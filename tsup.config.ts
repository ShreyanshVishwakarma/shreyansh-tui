import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/cli.tsx", "src/cli-internal.tsx"],
  format: ["esm"],
  target: "node18",
  platform: "node",
  external: ["react", "react-dom", "ink", "chalk", "marked", "open"],
  sourcemap: false,
  clean: true,
  minify: false,
  splitting: false,
});
