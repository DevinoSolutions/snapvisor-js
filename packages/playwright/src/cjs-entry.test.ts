import { cp, mkdtemp, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as esm from "./index";

/**
 * The CommonJS entry (`index.cjs`) is hand-written, so it can silently fall
 * behind the ESM entry (`index.ts`). These tests pin the two together.
 */

/**
 * Names the CJS entry must always carry, spelled out so that dropping a name
 * from both entries at once is still caught.
 */
const REQUIRED_NAMES = [
  "argosAriaSnapshot",
  "argosScreenshot",
  "getCSPScriptHash",
  "snapvisorAriaSnapshot",
  "snapvisorScreenshot",
];

type CjsExports = Record<string, (...args: unknown[]) => unknown>;

const cjsEntryPath = join(dirname(fileURLToPath(import.meta.url)), "index.cjs");
const esmNames = Object.keys(esm).sort();

describe("index.cjs", () => {
  it("exports exactly the runtime names of index.ts", () => {
    const cjs = createRequire(cjsEntryPath)("./index.cjs") as CjsExports;
    expect(Object.keys(cjs).sort()).toEqual(esmNames);
  });

  it("exports every required name", () => {
    const cjs = createRequire(cjsEntryPath)("./index.cjs") as CjsExports;
    expect(Object.keys(cjs)).toEqual(expect.arrayContaining(REQUIRED_NAMES));
  });

  describe("forwarding", () => {
    let stubDir: string;
    let cjs: CjsExports;

    beforeAll(async () => {
      // Run a copy of index.cjs next to a stub index.mjs whose every export
      // reports its own name and arguments. That shows each CJS wrapper reaches
      // the ESM export of the same name, without needing a build or a browser.
      stubDir = await mkdtemp(join(tmpdir(), "snapvisor-cjs-entry-"));
      await cp(cjsEntryPath, join(stubDir, "index.cjs"));
      await writeFile(
        join(stubDir, "index.mjs"),
        esmNames
          .map(
            (name) =>
              `export const ${name} = (...args) => ({ name: ${JSON.stringify(name)}, args });`,
          )
          .join("\n"),
      );
      cjs = createRequire(join(stubDir, "index.cjs"))("./index.cjs");
    });

    afterAll(async () => {
      await rm(stubDir, { recursive: true, force: true });
    });

    it.each(esmNames)(
      "%s reaches the ESM export of the same name",
      async (name) => {
        const wrapper = cjs[name];
        expect(wrapper).toBeTypeOf("function");
        // Most wrappers return a promise; the two that load ESM with require() are synchronous.
        expect(await wrapper?.("first", 2)).toEqual({
          name,
          args: ["first", 2],
        });
      },
    );
  });
});
