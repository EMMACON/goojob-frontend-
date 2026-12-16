// When the search API has no whole-word match, ask it for a real related
// set instead of showing an empty page. Nothing here invents a listing:
// every job is a row the API already returned.

const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "for", "with", "of", "to", "in", "at", "on",
  "near", "job", "jobs", "role", "roles", "opening", "openings", "position", "positions",
]);

const REMOTE_WORDS = new Set(["remote", "remotely", "wfh", "anywhere"]);
const ONSITE_WORDS = new Set(["onsite"]);

const INTENT_PHRASES = [
  ["work from home", "remote"],
  ["working from home", "remote"],
  ["in office", "onsite"],
  ["in-office", "onsite"],
  ["on site", "onsite"],
  ["on-site", "onsite"],
];

// Short or compound words that should open a real job family.
// "ad server" has no exact rows; "advertising" does.
const FAMILIES = [
  {
    label: "advertising",
    terms: ["ad", "ads", "adtech", "adserver", "advert", "advertise", "advertiser", "advertising"],
  },
];

// Prefix targets for a partial role ("eng" → engineer). First match wins.
const ROLE_WORDS = [
  "engineer",
  "designer",
  "developer",
  "marketing",
  "advertising",
  "accountant",
  "nurse",
  "teacher",
  "manager",
  "analyst",
  "sales",
  "data",
  "product",
  "intern",
  "writer",
  "recruiter",
  "consultant",
  "scientist",
  "software",
  "devops",
];

const MAX_CANDIDATES = 4;

function requestKey(q, location, remote) {
  return `${String(q || "").trim().toLowerCase()}|${String(location || "").trim().toLowerCase()}|${remote || "all"}`;
}

export function parseIntent(q, remote = "all") {
  let text = String(q || "").toLowerCase();
  let nextRemote = remote === "remote" || remote === "onsite" ? remote : "all";

  for (const [phrase, kind] of INTENT_PHRASES) {
    if (text.includes(phrase)) {
      text = text.replaceAll(phrase, " ");
      if (nextRemote === "all") nextRemote = kind;
    }
  }

  const raw = text.split(/[^a-z0-9+#]+/).filter(Boolean);
  const tokens = [];
  for (const tok of raw) {
    if (REMOTE_WORDS.has(tok)) {
      if (nextRemote === "all") nextRemote = "remote";
      continue;
    }
    if (ONSITE_WORDS.has(tok) || (tok === "office" && raw.length === 1)) {
      if (nextRemote === "all") nextRemote = "onsite";
      continue;
    }
    if (tok === "hybrid") continue;
    if (STOPWORDS.has(tok)) continue;
    tokens.push(tok);
  }
  return { tokens, remote: nextRemote };
}

function candidateQueries(tokens) {
  const out = [];
  const seen = new Set();
  function add(query) {
    const value = String(query || "").trim().toLowerCase();
    if (value.length < 2 || seen.has(value)) return;
    seen.add(value);
    out.push(value);
  }

  for (const family of FAMILIES) {
    if (tokens.some((token) => family.terms.includes(token))) add(family.label);
  }
  for (const token of tokens) {
    if (token.length < 3) continue;
    const match = ROLE_WORDS.find((word) => word.startsWith(token) && word !== token);
    if (match) add(match);
  }
  const words = tokens.filter((token) => token.length >= 2).sort((a, b) => b.length - a.length);
  for (const token of words) add(token);
  return out.slice(0, MAX_CANDIDATES);
}

export function buildFallbackAttempts({ q = "", location = "", remote = "all" } = {}) {
  const intent = parseIntent(q, remote);
  const place = String(location || "").trim();
  const queries = candidateQueries(intent.tokens);
  const primaryKey = requestKey(q, place, remote);
  const attempts = [];
  const seen = new Set();

  function push(attempt) {
    const key = requestKey(attempt.q, attempt.location, attempt.remote);
    if (key === primaryKey || seen.has(key)) return;
    seen.add(key);
    attempts.push(attempt);
  }

  const scoped = (query, where, elsewhere) => ({
    q: query,
    location: where,
    remote: intent.remote,
    label: query,
    elsewhere,
    kind: "related",
  });

  if (place) {
    for (const query of queries) push(scoped(query, place, false));
    push({ q: "", location: place, remote: intent.remote, label: "", elsewhere: false, kind: "location" });
    for (const query of queries) push(scoped(query, "", true));
  } else {
    for (const query of queries) push(scoped(query, "", false));
  }

  push({
    q: "",
    location: "",
    remote: intent.remote,
    label: "",
    elsewhere: Boolean(place),
    kind: "browse",
  });
  return attempts;
}

function missingPhrase(query) {
  const trimmed = String(query || "").trim();
  if (!trimmed) return "jobs";
  if (/\bjobs?$/i.test(trimmed)) return `"${trimmed}"`;
  return `"${trimmed}" jobs`;
}

export function relatedNote({ q = "", location = "", label = "", elsewhere = false, kind = "related" } = {}) {
  const query = String(q || "").trim();
  const place = String(location || "").trim();
  const shown = String(label || "").trim();
  const missing = missingPhrase(query);

  if (kind === "related" && shown) {
    if (place && !elsewhere) {
      return `We don't have ${missing} in ${place}, but you can look at these ${shown} jobs.`;
    }
    if (place && elsewhere) {
      return `We don't have ${missing} in ${place}. These ${shown} jobs are the closest we have, in other places.`;
    }
    return `We don't have ${missing}, but you can look at these ${shown} jobs.`;
  }

  if (kind === "location" && place && query) {
    return `We don't have jobs for "${query}" in ${place}. These are other jobs in ${place}.`;
  }
  if (place && query) {
    return `We don't have jobs for "${query}" in ${place}. These are the closest jobs we have, in other places.`;
  }
  if (place) {
    return `We don't have jobs in ${place}. These are the closest jobs we have, in other places.`;
  }
  if (query) {
    return `We don't have jobs for "${query}". These are the closest jobs we have right now.`;
  }
  return "These are the closest jobs we have right now.";
}

async function runAttempt(attempt, { search, recent, signal }) {
  if (attempt.kind === "browse" && attempt.remote === "all" && !attempt.location && !attempt.q) {
    return recent({ signal });
  }
  return search({
    q: attempt.q,
    location: attempt.location,
    remote: attempt.remote,
    page: 1,
    signal,
  });
}

export async function resolveJobSearch({ q = "", location = "", remote = "all", search, recent, signal } = {}) {
  const primary = await search({ q, location, remote, page: 1, signal });
  const jobs = Array.isArray(primary?.jobs) ? primary.jobs : [];
  if (jobs.length) {
    return {
      exact: true,
      note: "",
      jobs,
      total: Number(primary.total) || jobs.length,
      hasMore: Boolean(primary.hasMore),
      sponsored: Array.isArray(primary.sponsored) ? primary.sponsored : [],
      listing: { q, location, remote },
    };
  }

  const attempts = buildFallbackAttempts({ q, location, remote });
  let failure = null;
  for (const attempt of attempts) {
    if (signal?.aborted) {
      const err = new Error("aborted");
      err.name = "AbortError";
      throw err;
    }
    try {
      const data = await runAttempt(attempt, { search, recent, signal });
      const found = Array.isArray(data?.jobs) ? data.jobs : [];
      if (!found.length) continue;
      return {
        exact: false,
        note: relatedNote({
          q,
          location,
          label: attempt.label,
          elsewhere: attempt.elsewhere,
          kind: attempt.kind,
        }),
        jobs: found,
        total: Number(data.total) || found.length,
        hasMore: Boolean(data.hasMore),
        sponsored: Array.isArray(data.sponsored) ? data.sponsored : [],
        listing: { q: attempt.q, location: attempt.location, remote: attempt.remote },
      };
    } catch (err) {
      if (err?.name === "AbortError") throw err;
      failure = err;
    }
  }

  if (failure) throw failure;
  return {
    exact: false,
    note: "",
    jobs: [],
    total: 0,
    hasMore: false,
    sponsored: [],
    listing: { q, location, remote },
  };
}
