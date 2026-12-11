const argosScreenshot = async (...args) => {
  const { argosScreenshot } = await import("./index.mjs");
  return argosScreenshot(...args);
};

const snapvisorScreenshot = async (...args) => {
  const { snapvisorScreenshot } = await import("./index.mjs");
  return snapvisorScreenshot(...args);
};

// Keep in sync with the runtime exports of ./index.ts (enforced by cjs-entry.test.ts).
exports.argosScreenshot = argosScreenshot;
exports.snapvisorScreenshot = snapvisorScreenshot;
