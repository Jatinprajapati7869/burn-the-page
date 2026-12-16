import * as esbuild from "esbuild";
import { cpSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist");

mkdirSync(dist, { recursive: true });

await esbuild.build({
  absWorkingDir: root,
  entryPoints: ["src/content.ts"],
  bundle: true,
  outfile: "dist/content.js",
  format: "iife",
  target: ["chrome114"],
  sourcemap: true,
  logLevel: "info",
});

await esbuild.build({
  absWorkingDir: root,
  entryPoints: ["src/page-api.ts"],
  bundle: true,
  outfile: "dist/page-api.js",
  format: "iife",
  target: ["chrome114"],
  sourcemap: true,
  logLevel: "info",
});

await esbuild.build({
  absWorkingDir: root,
  entryPoints: ["src/background.ts"],
  bundle: true,
  outfile: "dist/background.js",
  format: "esm",
  target: ["chrome114"],
  sourcemap: true,
  logLevel: "info",
});

await esbuild.build({
  absWorkingDir: root,
  entryPoints: ["tests/fixtures/react-admission-app.tsx"],
  bundle: true,
  outfile: "tests/fixtures/react-admission.js",
  format: "iife",
  target: ["es2022"],
  jsx: "automatic",
  logLevel: "info",
});

cpSync(resolve(root, "src/manifest.json"), resolve(dist, "manifest.json"));
