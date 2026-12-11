async function argosAriaSnapshot(...args) {
  const { argosAriaSnapshot } = await import("./index.mjs");
  return argosAriaSnapshot(...args);
}

async function snapvisorAriaSnapshot(...args) {
  const { snapvisorAriaSnapshot } = await import("./index.mjs");
  return snapvisorAriaSnapshot(...args);
}

async function argosScreenshot(...args) {
  const { argosScreenshot } = await import("./index.mjs");
  return argosScreenshot(...args);
}

async function snapvisorScreenshot(...args) {
  const { snapvisorScreenshot } = await import("./index.mjs");
  return snapvisorScreenshot(...args);
}

function getCSPScriptHash(...args) {
  // Loading ESM using require works in Node.js v22.13.0+
  const { getCSPScriptHash } = require("./index.mjs");
  return getCSPScriptHash(...args);
}

function DO_NOT_USE_setMetadataConfig(...args) {
  // Loading ESM using require works in Node.js v22.13.0+
  const { DO_NOT_USE_setMetadataConfig } = require("./index.mjs");
  return DO_NOT_USE_setMetadataConfig(...args);
}

// Keep in sync with the runtime exports of ./index.ts (enforced by cjs-entry.test.ts).
exports.argosAriaSnapshot = argosAriaSnapshot;
exports.snapvisorAriaSnapshot = snapvisorAriaSnapshot;
exports.argosScreenshot = argosScreenshot;
exports.snapvisorScreenshot = snapvisorScreenshot;
exports.getCSPScriptHash = getCSPScriptHash;
exports.DO_NOT_USE_setMetadataConfig = DO_NOT_USE_setMetadataConfig;
