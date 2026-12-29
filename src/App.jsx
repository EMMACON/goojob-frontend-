import { useEffect, useRef, useState } from "react";
import { getRecentJobs, logJobClick, searchJobs } from "./api";
import { resolveJobSearch } from "./relatedSearch.js";
import {
  ANOTHER_DIRECTORY_BADGE_ALT,
  ANOTHER_DIRECTORY_BADGE_HEIGHT,
  ANOTHER_DIRECTORY_BADGE_SRC,
  ANOTHER_DIRECTORY_BADGE_WIDTH,
  ANOTHER_DIRECTORY_HREF,
  ANOTHER_DIRECTORY_TITLE,
  BACK_TO_SEARCH_LABEL,
  BRAND_TITLE,
  CHIPS,
  CONTACT_EMAIL,
  ADS_CONVERSION_SEND_TO,
  CONSENT_KEY,
  PAGE_DESCRIPTIONS,
  PAGE_TITLES,
  NOT_FOUND_TITLE,
  FAZIER_BADGE_ALT,
  FAZIER_BADGE_HEIGHT,
  FAZIER_BADGE_SRC,
  FAZIER_BADGE_WIDTH,
  FAZIER_HREF,
  FILTERS,
  FOOTER_LINKS,
  BROWSE_LINKS,
  HOME_NOTE,
  LOGO_HOME_LABEL,
  PAGES,
  SITE_ORIGIN,
  STARTUP_FAME_BADGE_ALT,
  STARTUP_FAME_BADGE_HEIGHT,
  STARTUP_FAME_BADGE_SRC,
  STARTUP_FAME_BADGE_WIDTH,
  STARTUP_FAME_HREF,
  SUGGESTIONS,
  SUPPORTING,
  TAGLINE,
  splitLinks,
} from "./content.js";
import {
  formatJobLine,
  formatJobType,
  formatSnippet,
  jobLocation,
  resultsHeading,
  safeApplyUrl,
  safeColor,
} from "./format.js";
import { buildSearchUrl, normalizePath, normalizeSearch, parseSearchParams } from "./searchParams.js";
import {
  readNewYearDismissed,
  shouldShowNewYearBanner,
  writeNewYearDismissed,
} from "./newYearBanner.js";
import { jobPath } from "./jobUrl.js";

const SEARCH_TIMEOUT_MS = 25000;
const SLOW_AFTER_MS = 8000;
// Sponsored partner jobs sit after this many direct results, in their own block.
const SPONSORED_AFTER = 3;

function track(event, params) {
  if (typeof window.gtag === "function") {
    window.gtag("event", event, params);
  }
}

function trackApply(job) {
  track("apply_click", {
    job_title: job.title || "",
    company: job.company || "",
  });
  track("conversion", { send_to: ADS_CONVERSION_SEND_TO });
  if (job.id) logJobClick(job.id);
}

function trackSponsored(job) {
  track("sponsored_click", {
    job_title: job.title || "",
    company: job.company || "",
    network: job.network || "",
  });
}

function setCanonical(url) {
  const link = document.querySelector('link[rel="canonical"]');
  if (link) link.setAttribute("href", url);
  const og = document.querySelector('meta[property="og:url"]');
  if (og) og.setAttribute("content", url);
  const twitter = document.querySelector('meta[name="twitter:url"]');
  if (twitter) twitter.setAttribute("content", url);
}

function remoteFlag(remote) {
  if (remote === "remote") return true;
  if (remote === "onsite") return false;
  return undefined;
}

function runSearch({ q, location, remote, page = 1, signal }) {
  return searchJobs({
    q,
    location,
    remote: remoteFlag(remote),
    page,
    signal,
  });
}

function searchErrorMessage(err) {
  if (err?.name === "AbortError") return "This search is taking too long. Please try again.";
  if (err?.message && !/failed to fetch|networkerror|load failed/i.test(err.message)) return err.message;
  return "Search failed. Please try again.";
}

function readRecentData() {
  const el = document.getElementById("recent-data");
  if (!el) return null;
  try {
    const data = JSON.parse(el.textContent || "null");
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

function getSourceLabel(url = "", sourceType = "", source = "") {
  if (sourceType === "aggregator") {
    if (source === "remotive") return "Remotive";
    if (source === "remoteok") return "RemoteOK";
    if (source === "arbeitnow") return "Arbeitnow";
    if (source === "adzuna") return "Adzuna";
    return "Listing";
  }
  if (url.includes("greenhouse.io")) return "Greenhouse";
  if (url.includes("lever.co")) return "Lever";
  if (url.includes("ashbyhq.com")) return "Ashby";
  if (url.includes("workable.com")) return "Workable";
  return "Direct";
}

function getViaLabel(source = "") {
  if (source === "remotive") return "Via Remotive";
  if (source === "remoteok") return "Via RemoteOK";
  if (source === "arbeitnow") return "Via Arbeitnow";
  if (source === "adzuna") return "Via Adzuna";
  return "Via listing";
}

function timeAgo(iso) {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso);
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function Wordmark({ large = false, heading = false }) {
  const className = large ? "wordmark" : "wordmark-sm";
  const mark = (
    <>
      <span className="g1">Goo</span>
      <span className="g2">job</span>
    </>
  );
  if (heading) {
    return (
      <h1 className={className}>
        <a href="/" aria-label={LOGO_HOME_LABEL}>
          {mark}
        </a>
      </h1>
    );
  }
  return (
    <a className={className} href="/" aria-label={LOGO_HOME_LABEL}>
      {mark}
    </a>
  );
}

function RichText({ text }) {
  return splitLinks(text).map((part, index) =>
    part.href ? (
      <a
        key={index}
        href={part.href}
        {...(part.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {part.text}
      </a>
    ) : (
      <span key={index}>{part.text}</span>
    )
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <nav className="footer-nav" aria-label="Footer">
        {FOOTER_LINKS.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
      <nav className="footer-browse" aria-label="Browse jobs">
        {BROWSE_LINKS.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
      <div className="site-footer-row">
        <a className="footer-email" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
        <a
          className="footer-x"
          href="https://x.com/contactgoojob"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Goojob on X"
          title="Follow Goojob on X"
          onClick={() => track("x_profile_click")}
        >
          <XIcon />
        </a>
      </div>
        <button type="button" className="footer-cookie" onClick={() => window.dispatchEvent(new Event("goojob-consent-open"))}>
          Cookie settings
        </button>
      <div className="footer-featured">
        <p className="footer-featured-label">Featured on</p>
        <a href={FAZIER_HREF} target="_blank" rel="noopener">
          <img
            src={FAZIER_BADGE_SRC}
            width={FAZIER_BADGE_WIDTH}
            height={FAZIER_BADGE_HEIGHT}
            alt={FAZIER_BADGE_ALT}
            loading="lazy"
          />
        </a>
        <a href={STARTUP_FAME_HREF} target="_blank">
          <img
            src={STARTUP_FAME_BADGE_SRC}
            alt={STARTUP_FAME_BADGE_ALT}
            width={STARTUP_FAME_BADGE_WIDTH}
            height={STARTUP_FAME_BADGE_HEIGHT}
          />
        </a>
        <a href={ANOTHER_DIRECTORY_HREF} title={ANOTHER_DIRECTORY_TITLE}>
          <img
            src={ANOTHER_DIRECTORY_BADGE_SRC}
            alt={ANOTHER_DIRECTORY_BADGE_ALT}
            width={ANOTHER_DIRECTORY_BADGE_WIDTH}
            height={ANOTHER_DIRECTORY_BADGE_HEIGHT}
          />
        </a>
      </div>
    </footer>
  );
}

function SearchForm({
  remote = "all",
  initialQ = "",
  initialLocation = "",
  showSuggestions = false,
  showChips = false,
}) {
  const [query, setQuery] = useState(initialQ);
  const [location, setLocation] = useState(initialLocation);
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState("");
  const trimmed = query.trim().toLowerCase();
  const suggestions = SUGGESTIONS.filter(
    (item) => trimmed.length > 0 && item.includes(trimmed) && item !== trimmed
  );

  function onSubmit(event) {
    const normalized = normalizeSearch({ q: query, location, remote });
    if (!normalized.q && normalized.remote === "all" && !normalized.location) {
      event.preventDefault();
      setHint("Enter a role to search.");
      return;
    }
    event.preventDefault();
    window.location.assign(buildSearchUrl(normalized));
  }

  return (
    <>
      <div className="search-wrap">
        <form className="search-form" role="search" action="/search" method="get" onSubmit={onSubmit}>
          {remote === "remote" && <input type="hidden" name="remote" value="true" />}
          {remote === "onsite" && <input type="hidden" name="remote" value="false" />}
          <div className="search-box">
            <label className="sr-only" htmlFor="q">
              Search jobs
            </label>
            <span className="search-icon" aria-hidden="true">
              ⌕
            </span>
            <input
              id="q"
              className="search-input"
              type="search"
              name="q"
              aria-label="Search jobs"
              placeholder="Job title, company, or skill..."
              autoComplete="off"
              maxLength={100}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setHint("");
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => setTimeout(() => setOpen(false), 150)}
            />
            <label className="sr-only" htmlFor="location">
              Location
            </label>
            <input
              id="location"
              className="search-input loc-input"
              type="text"
              name="location"
              aria-label="Location"
              placeholder="City or country"
              autoComplete="off"
              maxLength={100}
              value={location}
              onChange={(event) => {
                setLocation(event.target.value);
                setHint("");
              }}
            />
            <button className="search-btn" type="submit">
              Search
            </button>
          </div>
          {showSuggestions && open && suggestions.length > 0 && (
            <ul className="suggestions">
              {suggestions.map((item) => (
                <li key={item}>
                  <a
                    className="suggestion-item"
                    href={buildSearchUrl(normalizeSearch({ q: item, location, remote }))}
                    onMouseDown={(event) => event.preventDefault()}
                  >
                    <span aria-hidden="true">↗</span> {item}
                  </a>
                </li>
              ))}
            </ul>
          )}
          {hint && (
            <p className="form-hint" role="status">
              {hint}
            </p>
          )}
        </form>
      </div>
      {showChips && (
        <div className="hero-chips">
          {CHIPS.map((chip) => (
            <a
              key={chip.label}
              className="hero-chip"
              href={
                chip.path && !location.trim() && remote === "all"
                  ? chip.path
                  : buildSearchUrl(
                      normalizeSearch({ q: chip.q || "", remote: chip.remote || remote, location })
                    )
              }
            >
              {chip.label}
            </a>
          ))}
        </div>
      )}
    </>
  );
}

function LatestCard({ job }) {
  const href = safeApplyUrl(job.apply_url);
  if (!href) return null;
  const page = jobPath(job);
  const main = (
    <>
      <h3 className="latest-title">{job.title}</h3>
      <p className="latest-company">{formatJobLine(job)}</p>
    </>
  );
  return (
    <div className="latest-card">
      {page ? (
        <a className="latest-card-main" href={page}>
          {main}
        </a>
      ) : (
        <span className="latest-card-main">{main}</span>
      )}
      <a
        className="latest-apply"
        href={href}
        target="_blank"
        rel="noopener nofollow"
        aria-label={`Apply on ${job.company || "the company"}'s site`}
        onClick={() => trackApply(job)}
      >
        Apply on {job.company || "the company"}'s site
      </a>
    </div>
  );
}

function JobCard({ job }) {
  const href = safeApplyUrl(job.apply_url);
  const { text, showRemoteTag } = jobLocation(job);
  const type = formatJobType(job.type);
  const snippet = formatSnippet(job.description);
  const company = String(job.company || "").replace(/\s+/g, " ").trim();
  const where = [company, text].filter(Boolean).join(" · ");
  const posted = timeAgo(job.posted_at);

  return (
    <article className="job-card">
      <div className="job-top">
        <div className="company-logo" style={{ background: safeColor(job.logo_color) }} aria-hidden="true">
          {(company || "?").charAt(0) || "?"}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 className="job-title">
            {href ? (
              <a
                className="card-stretch-link"
                href={href}
                target="_blank"
                rel="noopener nofollow"
                onClick={() => trackApply(job)}
              >
                {job.title}
                {company ? <span className="sr-only"> at {company}</span> : null}
              </a>
            ) : (
              job.title
            )}
          </h3>
          {where && <p className="job-company">{where}</p>}
          {(type || showRemoteTag) && (
            <div className="job-tags">
              {type && <span className="tag">{type}</span>}
              {showRemoteTag && <span className="tag remote">Remote</span>}
            </div>
          )}
        </div>
      </div>
      {snippet && <p className="job-snippet">{snippet}</p>}
      {href && (
        <div className="job-link-row">
          <span aria-hidden="true">🔗</span>
          <span className="job-link-url">{href}</span>
          <span className="job-link-source">{getSourceLabel(href, job.source_type, job.source)}</span>
        </div>
      )}
      <div className="job-footer">
        <div>
          {posted && <div className="job-posted">{posted}</div>}
          {job.source_type === "aggregator" ? (
            <div className="via-badge">
              <span className="via-dot" /> {getViaLabel(job.source)} — broader listing
            </div>
          ) : (
            href && (
              <div className="direct-badge">
                <span className="direct-dot" /> Direct link to this specific role
              </div>
            )
          )}
        </div>
        {href && (
          <a
            className="apply-btn"
            href={href}
            target="_blank"
            rel="noopener nofollow"
            aria-label={`Apply on ${company || "the company"}'s site`}
            onClick={() => trackApply(job)}
          >
            Apply on {company || "the company"}'s site
          </a>
        )}
      </div>
    </article>
  );
}

function SponsoredCard({ job }) {
  const href = safeApplyUrl(job.url);
  if (!href || !job.title) return null;
  const company = String(job.company || "").replace(/\s+/g, " ").trim();
  const place = String(job.location || "").replace(/\s+/g, " ").trim();
  const where = [company, place].filter(Boolean).join(" · ");
  const type = formatJobType(job.type);
  return (
    <article className="job-card sponsored-card">
      <div className="job-top">
        <div className="company-logo sponsored-logo" aria-hidden="true">
          {(company || "?").charAt(0) || "?"}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <span className="sponsored-badge">Sponsored</span>
          <h3 className="job-title">
            <a
              className="card-stretch-link"
              href={href}
              target="_blank"
              rel="sponsored noopener nofollow"
              onClick={() => trackSponsored(job)}
            >
              {job.title}
              {company ? <span className="sr-only"> at {company}</span> : null}
            </a>
          </h3>
          {where && <p className="job-company">{where}</p>}
          {(type || job.remote) && (
            <div className="job-tags">
              {type && <span className="tag">{type}</span>}
              {job.remote && <span className="tag remote">Remote</span>}
            </div>
          )}
        </div>
      </div>
      <div className="job-footer">
        <div className="sponsored-note">Opens a partner site. Goojob may earn a fee.</div>
        <a
          className="apply-btn sponsored-btn"
          href={href}
          target="_blank"
          rel="sponsored noopener nofollow"
          aria-label={`View sponsored job ${job.title} on partner site`}
          onClick={() => trackSponsored(job)}
        >
          View job
        </a>
      </div>
    </article>
  );
}

function SponsoredBlock({ jobs }) {
  const visible = (jobs || []).filter((job) => safeApplyUrl(job.url) && job.title);
  if (!visible.length) return null;
  return (
    <section className="sponsored-block" aria-label="Sponsored jobs">
      <p className="sponsored-heading">
        Sponsored jobs from our partners. These go through a partner site, not straight to the employer.
      </p>
      {visible.map((job, index) => (
        <SponsoredCard key={job.id || job.url || index} job={job} />
      ))}
    </section>
  );
}

function NewYearBanner() {
  const [visible, setVisible] = useState(() =>
    shouldShowNewYearBanner({
      search: window.location.search,
      dismissed: readNewYearDismissed(),
    })
  );

  if (!visible) return null;

  function dismiss() {
    writeNewYearDismissed();
    setVisible(false);
  }

  return (
    <section className="ny-banner" aria-labelledby="ny-banner-title">
      <button
        type="button"
        className="ny-banner-close"
        aria-label="Dismiss New Year banner"
        onClick={dismiss}
      >
        <span aria-hidden="true">×</span>
      </button>
      <p className="ny-banner-title" id="ny-banner-title">
        New Year, New Job <span aria-hidden="true">🎉</span>
      </p>
      <p className="ny-banner-text">Start 2027 with a fresh role. Browse the newest jobs.</p>
      <a className="ny-banner-link" href="#latest-heading">
        See the newest jobs
      </a>
    </section>
  );
}

function HomePage() {
  const seeded = readRecentData();
  const [jobs, setJobs] = useState(() => seeded || []);
  const [loading, setLoading] = useState(!seeded);

  useEffect(() => {
    let active = true;
    getRecentJobs()
      .then((data) => {
        if (active && Array.isArray(data.jobs) && data.jobs.length) setJobs(data.jobs);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visible = jobs.filter((job) => safeApplyUrl(job.apply_url) && job.title);

  return (
    <div className="page-wrap">
      <main className="hero">
        <Wordmark large heading />
        <p className="brand-line">{SUPPORTING}</p>
        <p className="tagline">{TAGLINE}</p>
        <NewYearBanner />
        <SearchForm showSuggestions showChips />
        <p className="footer-note">{HOME_NOTE}</p>
        {loading && visible.length === 0 && (
          <p className="footer-note" role="status">
            Loading latest jobs…
          </p>
        )}
        {visible.length > 0 && (
          <section className="latest-section" aria-labelledby="latest-heading">
            <h2 className="latest-heading" id="latest-heading">
              Latest jobs
            </h2>
            <div className="latest-list">
              {visible.map((job, index) => (
                <LatestCard key={job.id || job.apply_url || index} job={job} />
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}

function SearchPage() {
  const params = normalizeSearch(parseSearchParams(window.location.search));
  const canSearch = Boolean(params.q) || params.remote !== "all" || Boolean(params.location);
  const [results, setResults] = useState([]);
  const [sponsored, setSponsored] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(canSearch);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [exact, setExact] = useState(true);
  const [note, setNote] = useState("");
  const searchGen = useRef(0);
  const listingRef = useRef({ q: params.q, location: params.location, remote: params.remote });

  useEffect(() => {
    const next = buildSearchUrl(params);
    const here = `${window.location.pathname}${window.location.search}`;
    if (here !== next) window.history.replaceState(null, "", next);
    const label = params.q.length > 60 ? `${params.q.slice(0, 57)}…` : params.q;
    document.title = label ? `${label} jobs — Goojob` : PAGE_TITLES["/search"];
    setCanonical(`${SITE_ORIGIN}${next}`);
    setMetaDescription(PAGE_DESCRIPTIONS["/search"]);
  }, [params.q, params.remote, params.location]);

  useEffect(() => {
    if (!canSearch) return undefined;
    const gen = ++searchGen.current;
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setSlow(false);
    setError("");
    setMoreError("");
    setNote("");
    const slowTimer = setTimeout(() => {
      if (active) setSlow(true);
    }, SLOW_AFTER_MS);
    const timeoutTimer = setTimeout(() => controller.abort(), SEARCH_TIMEOUT_MS);
    track("search", {
      search_term: params.q || `[filter:${params.remote}]`,
      filter: params.remote,
    });

    resolveJobSearch({
      q: params.q,
      location: params.location,
      remote: params.remote,
      search: runSearch,
      recent: ({ signal }) => getRecentJobs(signal),
      signal: controller.signal,
    })
      .then((data) => {
        if (!active) return;
        setResults(data.jobs || []);
        setSponsored(Array.isArray(data.sponsored) ? data.sponsored : []);
        setTotal(data.total || 0);
        setPage(1);
        setHasMore(Boolean(data.hasMore));
        setExact(Boolean(data.exact));
        setNote(data.note || "");
        listingRef.current = data.listing || {
          q: params.q,
          location: params.location,
          remote: params.remote,
        };
      })
      .catch((err) => {
        if (!active) return;
        setResults([]);
        setSponsored([]);
        setTotal(0);
        setHasMore(false);
        setExact(true);
        setNote("");
        setError(searchErrorMessage(err));
      })
      .finally(() => {
        clearTimeout(slowTimer);
        clearTimeout(timeoutTimer);
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
      clearTimeout(slowTimer);
      clearTimeout(timeoutTimer);
    };
  }, [params.q, params.remote, params.location, attempt, canSearch]);

  async function loadMore() {
    if (loadingMore || !hasMore) return;
    const gen = searchGen.current;
    setLoadingMore(true);
    setMoreError("");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SEARCH_TIMEOUT_MS);
    try {
      const listing = listingRef.current || {
        q: params.q,
        location: params.location,
        remote: params.remote,
      };
      const data = await runSearch({
        q: listing.q,
        location: listing.location,
        remote: listing.remote,
        page: page + 1,
        signal: controller.signal,
      });
      if (searchGen.current !== gen) return;
      setResults((prev) => [...prev, ...(data.jobs || [])]);
      setPage((current) => current + 1);
      setHasMore(Boolean(data.hasMore));
    } catch (err) {
      setMoreError(
        err?.name === "AbortError" ? "Loading more jobs timed out." : "Couldn't load more jobs."
      );
    } finally {
      clearTimeout(timer);
      setLoadingMore(false);
    }
  }

  const count = total > 0 ? total : results.length;
  const prompt = canSearch ? "" : "Search a role, or choose Remote or On-site to browse.";
  const showExactHeading = !loading && !error && exact && results.length > 0;
  const showRelatedNote = !loading && !error && !exact && note && results.length > 0;

  return (
    <div className="page-wrap">
      <div className="top-bar">
        <Wordmark heading />
        <SearchForm
          remote={params.remote}
          initialQ={params.q}
          initialLocation={params.location}
          showSuggestions
        />
      </div>
      <div className="filters">
        <a className="home-btn" href="/">
          ← Home
        </a>
        {FILTERS.map((filter) => {
          const active = filter.key === "all" ? params.remote === "all" : params.remote === filter.key;
          return (
            <a
              key={filter.key}
              className={`filter-btn${active ? " active" : ""}`}
              href={buildSearchUrl({
                q: params.q,
                location: params.location,
                remote: filter.key === "all" ? "all" : filter.key,
              })}
              aria-current={active ? "true" : undefined}
            >
              {filter.label}
            </a>
          );
        })}
      </div>
      <main className="results-wrap">
        {prompt && (
          <div className="empty">
            <h2>Search jobs</h2>
            <p>{prompt}</p>
          </div>
        )}
        {loading && (
          <div className="loading-wrap" role="status">
            <div className="loader" aria-hidden="true">
              <div className="ld" />
              <div className="ld" />
              <div className="ld" />
            </div>
            <p>{slow ? "Still searching… this is taking longer than usual." : "Finding direct job links…"}</p>
          </div>
        )}
        {!loading && error && (
          <div className="error-box" role="alert">
            <p>{error}</p>
            <button className="retry-btn" type="button" onClick={() => setAttempt((value) => value + 1)}>
              Try again
            </button>
          </div>
        )}
        {showExactHeading && (
          <h2 className="results-heading">
            {resultsHeading({
              total: count,
              q: params.q,
              remote: params.remote,
              location: params.location,
            })}
          </h2>
        )}
        {showRelatedNote && (
          <p className="related-note" role="status">
            {note}
          </p>
        )}
        {!loading &&
          !error &&
          results
            .slice(0, SPONSORED_AFTER)
            .map((job, index) => <JobCard key={job.id || job.apply_url || index} job={job} />)}
        {!loading && !error && canSearch && <SponsoredBlock jobs={sponsored} />}
        {!loading &&
          !error &&
          results
            .slice(SPONSORED_AFTER)
            .map((job, index) => <JobCard key={job.id || job.apply_url || index} job={job} />)}
        {!loading && !error && canSearch && results.length === 0 && (
          <div className="empty">
            <h2>No jobs found</h2>
            <p>
              {params.q
                ? `No jobs for "${params.q}". Try another role, or clear the location and remote filters.`
                : "No jobs matched these filters. Try another role, or clear the location and remote filters."}
            </p>
            <p>
              <a href="/">Back to home</a>
            </p>
          </div>
        )}
        {moreError && <p className="more-error">{moreError}</p>}
        {!loading && !error && results.length > 0 && hasMore && (
          <button className="load-more-btn" type="button" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? "Loading…" : "Load more jobs"}
          </button>
        )}
      </main>
      <Footer />
    </div>
  );
}

function InfoPage({ page }) {
  return (
    <div className="page-wrap">
      <header className="sub-header">
        <Wordmark />
        <a className="back-home" href="/">
          {BACK_TO_SEARCH_LABEL}
        </a>
      </header>
      <main className="prose">
        <h1>{page.h1}</h1>
        {page.blocks.map((block, index) => {
          if (block.type === "h2") return <h2 key={index}>{block.text}</h2>;
          if (block.type === "p")
            return (
              <p key={index}>
                <RichText text={block.text} />
              </p>
            );
          if (block.type === "ul") {
            return (
              <ul key={index}>
                {block.items.map((item) => (
                  <li key={item}>
                    <RichText text={item} />
                  </li>
                ))}
              </ul>
            );
          }
          return null;
        })}
      </main>
      <Footer />
    </div>
  );
}

function setMetaDescription(text) {
  const tag = document.querySelector('meta[name="description"]');
  if (tag && text) tag.setAttribute("content", text);
}

function NotFound() {
  useEffect(() => {
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", "noindex, follow");
    document.title = NOT_FOUND_TITLE;
    return () => {
      robots.setAttribute("content", "index, follow");
    };
  }, []);
  return (
    <div className="page-wrap">
      <header className="sub-header">
        <Wordmark />
      </header>
      <main className="prose">
        <h1>Page not found</h1>
        <p>That page isn't on Goojob.</p>
        <p>
          <a href="/">Back to the homepage</a>
        </p>
      </main>
      <Footer />
    </div>
  );
}

function ConsentBanner() {
  const [open, setOpen] = useState(() => {
    try {
      return !localStorage.getItem(CONSENT_KEY);
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const reopen = () => setOpen(true);
    window.addEventListener("goojob-consent-open", reopen);
    return () => window.removeEventListener("goojob-consent-open", reopen);
  }, []);

  function choose(value) {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {
      // the choice still applies for this page view
    }
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        ad_storage: value,
        ad_user_data: value,
        ad_personalization: value,
        analytics_storage: value,
      });
    }
    setOpen(false);
  }

  if (!open) return null;
  return (
    <div className="consent-banner" role="dialog" aria-label="Cookie choices">
      <p>
        Goojob uses cookies for analytics and to measure Apply clicks from ads.{" "}
        <a href="/privacy">Privacy</a>
      </p>
      <div className="consent-actions">
        <button type="button" onClick={() => choose("denied")}>
          Reject
        </button>
        <button type="button" onClick={() => choose("granted")}>
          Accept
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const path = normalizePath(window.location.pathname);

  useEffect(() => {
    if (path === "/search") return;
    if (path === "/") {
      document.title = BRAND_TITLE;
      setCanonical(`${SITE_ORIGIN}/`);
      setMetaDescription(PAGE_DESCRIPTIONS["/"] || undefined);
      return;
    }
    const page = PAGES[path];
    if (page) {
      document.title = PAGE_TITLES[path] || `${page.h1} — Goojob`;
      setCanonical(`${SITE_ORIGIN}${path}`);
      setMetaDescription(PAGE_DESCRIPTIONS[path]);
    }
  }, [path]);

  if (path === "/") return <><HomePage /><ConsentBanner /></>;
  if (path === "/search") return <><SearchPage /><ConsentBanner /></>;
  if (PAGES[path]) return <><InfoPage page={PAGES[path]} /><ConsentBanner /></>;
  return <><NotFound /><ConsentBanner /></>;
}
