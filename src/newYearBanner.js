// New Year homepage banner: "New Year, New Job".
// Shown only on the homepage, from Dec 30, 2026 00:00 through Jan 7, 2027 23:59
// in the visitor's own local time. Add ?nyPreview=1 to the URL to force-show it.

export const NEW_YEAR_DISMISS_KEY = "goojob-ny-banner-2027-dismissed";

// Local-time boundaries. The end is exclusive: Jan 8, 2027 00:00 local.
export const NEW_YEAR_START = [2026, 11, 30, 0, 0, 0, 0];
export const NEW_YEAR_END = [2027, 0, 8, 0, 0, 0, 0];

export function isInNewYearWindow(now = new Date()) {
  const t = now.getTime();
  return t >= new Date(...NEW_YEAR_START).getTime() && t < new Date(...NEW_YEAR_END).getTime();
}

export function isNewYearPreview(search = "") {
  try {
    return new URLSearchParams(String(search).replace(/^\?/, "")).get("nyPreview") === "1";
  } catch {
    return false;
  }
}

export function readNewYearDismissed(storage) {
  try {
    const store = storage || (typeof window !== "undefined" ? window.localStorage : null);
    return store ? store.getItem(NEW_YEAR_DISMISS_KEY) === "1" : false;
  } catch {
    return false;
  }
}

export function writeNewYearDismissed(storage) {
  try {
    const store = storage || (typeof window !== "undefined" ? window.localStorage : null);
    if (store) store.setItem(NEW_YEAR_DISMISS_KEY, "1");
  } catch {
    // Storage can be blocked; the banner still hides for this visit.
  }
}

// Preview ignores both the date window and an earlier dismissal, so it is easy to test.
export function shouldShowNewYearBanner({ search = "", now = new Date(), dismissed = false } = {}) {
  if (isNewYearPreview(search)) return true;
  return isInNewYearWindow(now) && !dismissed;
}
