import assert from "node:assert/strict";
import test from "node:test";
import { buildFallbackAttempts, relatedNote, resolveJobSearch } from "../src/relatedSearch.js";

function job(title, applyUrl = "https://jobs.example.com/role") {
  return { id: title, title, company: "Acme", apply_url: applyUrl };
}

function routes(map) {
  const calls = [];
  async function search({ q = "", location = "", remote = "all", page = 1 }) {
    calls.push({ q, location, remote, page });
    const key = `${q}|${location}|${remote}`;
    const jobs = map[key] || [];
    return { jobs, total: jobs.length, hasMore: false, sponsored: map.sponsored?.[key] || [] };
  }
  async function recent() {
    calls.push({ recent: true });
    return { jobs: map.recent || [], total: (map.recent || []).length, hasMore: false };
  }
  return { search, recent, calls };
}

test("ad server falls back to advertising jobs and says so", async () => {
  const advertising = job("Senior Designer, Brand Advertising", "https://stripe.com/jobs/search?gh_jid=7793636");
  const { search, recent, calls } = routes({
    "advertising||all": [advertising],
    recent: [job("Should not be used")],
  });
  const result = await resolveJobSearch({ q: "ad server", search, recent });
  assert.equal(result.exact, false);
  assert.equal(
    result.note,
    'We don\'t have "ad server" jobs, but you can look at these advertising jobs.'
  );
  assert.deepEqual(result.jobs, [advertising]);
  assert.equal(result.jobs[0].apply_url, "https://stripe.com/jobs/search?gh_jid=7793636");
  assert.equal(calls.some((call) => call.q === "server"), false);
  assert.equal(calls.some((call) => call.recent), false);
  assert.deepEqual(result.listing, { q: "advertising", location: "", remote: "all" });
});

test("ad server jobs does not repeat the word jobs in the note", () => {
  assert.equal(
    relatedNote({ q: "ad server jobs", label: "advertising", kind: "related" }),
    'We don\'t have "ad server jobs", but you can look at these advertising jobs.'
  );
});

test("a location-only search is exact when the API returns those jobs", async () => {
  const ny = job("Staff Software Engineer", "https://job-boards.greenhouse.io/gusto/jobs/8247588");
  const { search, recent, calls } = routes({
    "|New York|all": [ny],
  });
  const result = await resolveJobSearch({ q: "", location: "New York", search, recent });
  assert.equal(result.exact, true);
  assert.equal(result.note, "");
  assert.deepEqual(result.jobs, [ny]);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].location, "New York");
});

test("H with no location shows real recent jobs and a related note", async () => {
  const recentJob = job("High School Math Teacher", "https://greenschool.bamboohr.com/careers/116");
  const { search, recent, calls } = routes({ recent: [recentJob] });
  const result = await resolveJobSearch({ q: "H", search, recent });
  assert.equal(result.exact, false);
  assert.equal(
    result.note,
    'We don\'t have jobs for "H". These are the closest jobs we have right now.'
  );
  assert.deepEqual(result.jobs, [recentJob]);
  assert.equal(calls.filter((call) => !call.recent).length, 1);
  assert.equal(calls.at(-1).recent, true);
});

test("H in New York prefers other jobs in New York", async () => {
  const ny = job("Head of Content", "https://job-boards.greenhouse.io/gusto/jobs/8435397");
  const { search, recent, calls } = routes({
    "|New York|all": [ny],
    recent: [job("Elsewhere")],
  });
  const result = await resolveJobSearch({ q: "H", location: "New York", search, recent });
  assert.equal(result.exact, false);
  assert.equal(
    result.note,
    'We don\'t have jobs for "H" in New York. These are other jobs in New York.'
  );
  assert.deepEqual(result.jobs, [ny]);
  assert.equal(calls.some((call) => call.recent), false);
});

test("a role with no jobs in that place falls back elsewhere and says so", async () => {
  const nurse = job("Nurse Practitioner", "https://example.com/nurse");
  const { search, recent } = routes({
    "nurse||all": [nurse],
  });
  const result = await resolveJobSearch({ q: "nurse", location: "Atlantis", search, recent });
  assert.equal(
    result.note,
    'We don\'t have "nurse" jobs in Atlantis. These nurse jobs are the closest we have, in other places.'
  );
  assert.deepEqual(result.jobs, [nurse]);
  assert.deepEqual(result.listing, { q: "nurse", location: "", remote: "all" });
});

test("ad server in New York prefers advertising jobs there", async () => {
  const local = job("Legal Counsel, FDA Advertising & Promotion", "https://example.com/fda");
  const elsewhere = job("Amazon Advertising Manager", "https://example.com/amazon");
  const { search, recent, calls } = routes({
    "advertising|New York|all": [local],
    "advertising||all": [elsewhere],
  });
  const result = await resolveJobSearch({
    q: "ad server",
    location: "New York",
    search,
    recent,
  });
  assert.equal(
    result.note,
    'We don\'t have "ad server" jobs in New York, but you can look at these advertising jobs.'
  );
  assert.deepEqual(result.jobs, [local]);
  assert.equal(calls.some((call) => call.location === "" && call.q === "advertising"), false);
});

test("an empty location falls through to related jobs elsewhere", async () => {
  const elsewhere = job("Senior Designer, Brand Advertising", "https://stripe.com/jobs/1");
  const { search, recent, calls } = routes({
    "advertising||all": [elsewhere],
    recent: [job("Recent")],
  });
  const result = await resolveJobSearch({
    q: "ad server",
    location: "Atlantis",
    search,
    recent,
  });
  assert.equal(
    result.note,
    'We don\'t have "ad server" jobs in Atlantis. These advertising jobs are the closest we have, in other places.'
  );
  assert.deepEqual(result.jobs, [elsewhere]);
  assert.equal(calls.some((call) => call.recent), false);
});

test("an exact match does not add a related note or extra requests", async () => {
  const engineer = job("Software Engineer", "https://example.com/swe");
  const { search, recent, calls } = routes({
    "engineer||all": [engineer],
    recent: [job("Recent")],
  });
  const result = await resolveJobSearch({ q: "engineer", search, recent });
  assert.equal(result.exact, true);
  assert.equal(result.note, "");
  assert.deepEqual(result.jobs, [engineer]);
  assert.equal(calls.length, 1);
});

test("a partial role prefix resolves to that role", async () => {
  const engineer = job("Staff Software Engineer", "https://example.com/eng");
  const { search, recent } = routes({ "engineer||all": [engineer] });
  const result = await resolveJobSearch({ q: "eng", search, recent });
  assert.equal(
    result.note,
    'We don\'t have "eng" jobs, but you can look at these engineer jobs.'
  );
  assert.deepEqual(result.jobs, [engineer]);
});

test("software wizard keeps the longer real word", () => {
  const attempts = buildFallbackAttempts({ q: "software wizard" });
  assert.equal(attempts[0].q, "software");
  assert.equal(attempts[0].kind, "related");
});

test("fallback keeps the remote filter and does not invent jobs", async () => {
  const attempts = buildFallbackAttempts({ q: "ad server", remote: "remote" });
  assert.ok(attempts.every((attempt) => attempt.remote === "remote"));
  assert.equal(attempts[0].q, "advertising");

  const { search, recent } = routes({ recent: [] });
  const result = await resolveJobSearch({ q: "zzzznotajob", search, recent });
  assert.deepEqual(result.jobs, []);
  assert.equal(result.note, "");
});

test("a thrown search after an empty primary surfaces when nothing else matches", async () => {
  async function search({ q }) {
    if (q === "zzzznotajob") return { jobs: [] };
    throw new Error("Search failed. Please try again.");
  }
  async function recent() {
    throw new Error("Search failed. Please try again.");
  }
  await assert.rejects(
    () => resolveJobSearch({ q: "zzzznotajob", search, recent }),
    /Search failed/
  );
});

test("abort from the primary search is not swallowed", async () => {
  async function search() {
    const err = new Error("aborted");
    err.name = "AbortError";
    throw err;
  }
  await assert.rejects(
    () => resolveJobSearch({ q: "nurse", search, recent: async () => ({ jobs: [] }) }),
    (err) => err.name === "AbortError"
  );
});
