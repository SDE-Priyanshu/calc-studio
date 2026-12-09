import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const outputDirectory = resolve("dist/client");
const entryFile = resolve(outputDirectory, "index.html");
const fallbackFile = resolve(outputDirectory, "404.html");

if (!existsSync(entryFile)) {
  throw new Error(`Static SPA entry was not generated at ${entryFile}`);
}

copyFileSync(entryFile, fallbackFile);
console.info(`Created GitHub Pages fallback: ${fallbackFile}`);