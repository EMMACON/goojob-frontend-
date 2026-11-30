// Goojob's own page for a job. Keep slugify / jobPath identical to
// services/seo.js in goojob-backend, which serves these pages.
export function slugify(value, max = 80) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Only real index rows (uuid ids) have a page. Anything else returns "".
export function jobPath(job = {}) {
  const id = String(job.id || "");
  if (!UUID.test(id)) return "";
  const base = [slugify(job.title, 60), slugify(job.company, 30)].filter(Boolean).join("-");
  return `/jobs/${base ? `${base}-` : ""}${id}`;
}
