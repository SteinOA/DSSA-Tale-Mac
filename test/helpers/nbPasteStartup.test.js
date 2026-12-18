const test = require("node:test");
const assert = require("node:assert/strict");
const run = async (status, settings = {}, platform = "darwin") => {
  const { checkPasteOnStartup } = await import("../../src/utils/nbPasteStartup.mjs");
  return checkPasteOnStartup({
    getPlatform: () => platform,
    nbPasteStatus: typeof status === "function" ? status : async () => status,
  }, { getItem: key => ({ onboardingCompleted: "true", ...settings })[key] });
};
const ready = { nativeAvailable: true, trusted: true, canPost: true };
test("returning Mac users only need guidance if paste cannot work", async () => {
  assert.equal(await run(ready), false);
  for (const key of Object.keys(ready)) assert.equal(await run({ ...ready, [key]: false }), true);
});
test("do not override manual paste, deferred setup, first run or restart", async () => {
  for (const settings of [{ autoPasteEnabled: "false" }, { nbSetupDeferred: "true" },
    { onboardingCompleted: null }, { nbSetupRequested: "true" }]) {
    assert.equal(await run(null, settings), false);
  }
  assert.equal(await run(null, {}, "win32"), false);
});
test("retry a transient bridge failure and guide on persistent failure", async () => {
  let calls = 0;
  assert.equal(await run(async () => { if (!calls++) throw Error(); return ready; }), false);
  assert.equal(calls, 2);
  assert.equal(await run(async () => { throw Error(); }), true);
});
