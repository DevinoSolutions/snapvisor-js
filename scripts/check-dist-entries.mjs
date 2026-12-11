/**
 * Smoke test of the BUILT entries of the packages that ship a hand-written
 * CommonJS wrapper (`src/index.cjs`, copied to `dist/` by their build script).
 *
 * For each package it loads `dist/index.cjs` with `require` and `dist/index.mjs`
 * with `import`, then checks that both expose the same runtime names and that the
 * names every consumer relies on are functions. Run it after `npm run build`.
 *
 * Why: `require("@snapvisor/playwright").snapvisorScreenshot` was undefined because
 * the CJS wrapper had not been updated when the ESM entry gained the alias.
 */
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(fileURLToPath(import.meta.url), "..", "..");
const require = createRequire(import.meta.url);

const REQUIRED_FUNCTIONS = {
  playwright: [
    "argosAriaSnapshot",
    "argosScreenshot",
    "getCSPScriptHash",
    "snapvisorAriaSnapshot",
    "snapvisorScreenshot",
  ],
  puppeteer: ["argosScreenshot", "snapvisorScreenshot"],
  webdriverio: ["argosScreenshot", "snapvisorScreenshot"],
};

const problems = [];

for (const [pkg, required] of Object.entries(REQUIRED_FUNCTIONS)) {
  const dist = join(root, "packages", pkg, "dist");
  const cjs = require(join(dist, "index.cjs"));
  const esm = await import(pathToFileURL(join(dist, "index.mjs")).href);

  for (const name of required) {
    for (const [format, entry] of [
      ["CJS", cjs],
      ["ESM", esm],
    ]) {
      if (typeof entry[name] !== "function") {
        problems.push(
          `@snapvisor/${pkg} ${format} entry: "${name}" is ${typeof entry[name]}, expected function`,
        );
      }
    }
  }

  const cjsNames = Object.keys(cjs).sort();
  const esmNames = Object.keys(esm).sort();
  if (cjsNames.join() !== esmNames.join()) {
    problems.push(
      `@snapvisor/${pkg}: CJS exports [${cjsNames.join(", ")}] differ from ESM exports [${esmNames.join(", ")}]`,
    );
  }
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(
  `dist entries OK: ${Object.keys(REQUIRED_FUNCTIONS).join(", ")} (CJS + ESM)`,
);
