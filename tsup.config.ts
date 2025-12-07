import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    compiled:  "src/entry/compiled.ts",
    assembled: "src/entry/assembled.ts",
    internals: "src/entry/internals.ts",
  },
  outDir: "dist",
  format: ["cjs", "esm"],
  target: "esnext",
  tsconfig: "tsconfig.json",
  clean: true,
  dts: true,
  sourcemap: true,
  bundle: true,
  minify: false,
  external: ["decimal.js"],
});
