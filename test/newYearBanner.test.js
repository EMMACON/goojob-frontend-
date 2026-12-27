import test from "node:test";
import assert from "node:assert/strict";
import {
  isInNewYearWindow,
  isNewYearPreview,
  shouldShowNewYearBanner,
  readNewYearDismissed,
  writeNewYearDismissed,
  NEW_YEAR_DISMISS_KEY,
} from "../src/newYearBanner.js";

test("window runs from Dec 30 00:00 through Jan 7 23:59 local time", () => {
  assert.equal(isInNewYearWindow(new Date(2026, 11, 29, 23, 59, 59)), false);
  assert.equal(isInNewYearWindow(new Date(2026, 11, 30, 0, 0, 0)), true);
  assert.equal(isInNewYearWindow(new Date(2027, 0, 1, 12, 0, 0)), true);
  assert.equal(isInNewYearWindow(new Date(2027, 0, 7, 23, 59, 59)), true);
  assert.equal(isInNewYearWindow(new Date(2027, 0, 8, 0, 0, 0)), false);
});

test("preview param", () => {
  assert.equal(isNewYearPreview("?nyPreview=1"), true);
  assert.equal(isNewYearPreview("?q=x&nyPreview=1"), true);
  assert.equal(isNewYearPreview("?nyPreview=0"), false);
  assert.equal(isNewYearPreview(""), false);
});

test("visibility rules", () => {
  const inside = new Date(2027, 0, 2);
  const outside = new Date(2026, 11, 27);
  assert.equal(shouldShowNewYearBanner({ now: inside }), true);
  assert.equal(shouldShowNewYearBanner({ now: outside }), false);
  assert.equal(shouldShowNewYearBanner({ now: inside, dismissed: true }), false);
  assert.equal(shouldShowNewYearBanner({ now: outside, search: "?nyPreview=1" }), true);
  assert.equal(shouldShowNewYearBanner({ now: outside, search: "?nyPreview=1", dismissed: true }), true);
});

test("dismissal is stored in localStorage and survives blocked storage", () => {
  const data = new Map();
  const storage = { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, v) };
  assert.equal(readNewYearDismissed(storage), false);
  writeNewYearDismissed(storage);
  assert.equal(data.get(NEW_YEAR_DISMISS_KEY), "1");
  assert.equal(readNewYearDismissed(storage), true);
  const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  assert.equal(readNewYearDismissed(broken), false);
  writeNewYearDismissed(broken);
});
