export const SITE_ORIGIN = "https://www.goojob.io";
export const BRAND_TITLE = "Goojob — The Search Engine for Jobs";
export const DESCRIPTION =
  "Goojob is the search engine for jobs. Search a role and apply on the company's own posting. No middlemen. No sign-up.";
export const SUPPORTING = "The search engine for jobs";
export const TAGLINE =
  "Search a role. Hit Apply. Go straight to that job on the company's site - no middlemen, no sign-up.";
export const HOME_NOTE =
  "Apply opens the official posting for that role - not a generic careers page.";
export const GTM_ID = "GTM-TJZLWC74";
export const GA_ID = "G-H5X43NYENX";
export const ADS_CONVERSION_SEND_TO = "AW-18593450469/ITDhCJrIy74dEOWThqJF";
export const CONSENT_KEY = "goojob-consent";
export const CONTACT_EMAIL = "contact@goojob.io";

export const SUGGESTIONS = [
  "engineer",
  "designer",
  "marketing",
  "data",
  "sales",
  "product",
  "devops",
  "intern",
];

// path is the crawlable landing page (served by the backend through a
// Vercel rewrite). Chips fall back to a search when a location is typed.
export const CHIPS = [
  { label: "Engineer", q: "Engineer", path: "/jobs/engineering" },
  { label: "Designer", q: "Designer", path: "/jobs/design" },
  { label: "Marketing", q: "Marketing", path: "/jobs/marketing" },
  { label: "Sales", q: "Sales", path: "/jobs/sales" },
  { label: "Remote", remote: "remote", path: "/remote-jobs" },
  { label: "Data", q: "Data", path: "/jobs/data" },
  { label: "Internship", q: "Internship", path: "/jobs/internships" },
];

export const FILTERS = [
  { key: "all", label: "All jobs" },
  { key: "remote", label: "Remote" },
  { key: "onsite", label: "On-site" },
];

export const LOGO_HOME_LABEL = "Goojob home";
export const BACK_TO_SEARCH_LABEL = "← Back to search";

export const FAZIER_HREF = "https://fazier.com";
export const FAZIER_BADGE_SRC =
  "https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=light";
export const FAZIER_BADGE_ALT = "Fazier badge";
// The SVG is 103×44. At the required 120px width the reserved height is 51px.
export const FAZIER_BADGE_WIDTH = 120;
export const FAZIER_BADGE_HEIGHT = 51;

export const STARTUP_FAME_HREF = "https://startupfa.me/s/goojob?utm_source=www.goojob.io";
export const STARTUP_FAME_BADGE_SRC = "https://startupfa.me/badges/featured-badge-small.webp";
export const STARTUP_FAME_BADGE_ALT = "Goojob - Featured on Startup Fame";
export const STARTUP_FAME_BADGE_WIDTH = 224;
export const STARTUP_FAME_BADGE_HEIGHT = 36;

export const ANOTHER_DIRECTORY_HREF = "https://another.directory/tools/goojob";
export const ANOTHER_DIRECTORY_TITLE = "Listed on Another Directory";
export const ANOTHER_DIRECTORY_BADGE_SRC = "https://another.directory/badges/listed-light.svg";
export const ANOTHER_DIRECTORY_BADGE_ALT = "Listed on Another Directory";
export const ANOTHER_DIRECTORY_BADGE_WIDTH = 214;
export const ANOTHER_DIRECTORY_BADGE_HEIGHT = 48;

export const FOOTER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/contact", label: "Contact" },
];

// Crawlable landing pages. Paths match the backend catalogue in services/seo.js.
export const BROWSE_LINKS = [
  { href: "/remote-jobs", label: "Remote jobs" },
  { href: "/jobs/engineering", label: "Engineering jobs" },
  { href: "/jobs/design", label: "Design jobs" },
  { href: "/jobs/marketing", label: "Marketing jobs" },
  { href: "/jobs/sales", label: "Sales jobs" },
  { href: "/jobs/data", label: "Data jobs" },
  { href: "/jobs/internships", label: "Internships" },
  { href: "/jobs/in/united-states", label: "Jobs in United States" },
  { href: "/jobs/in/united-kingdom", label: "Jobs in United Kingdom" },
  { href: "/jobs/in/canada", label: "Jobs in Canada" },
  { href: "/jobs/in/germany", label: "Jobs in Germany" },
  { href: "/jobs/in/ireland", label: "Jobs in Ireland" },
  { href: "/jobs/in/netherlands", label: "Jobs in Netherlands" },
  { href: "/jobs/in/france", label: "Jobs in France" },
  { href: "/jobs/in/spain", label: "Jobs in Spain" },
  { href: "/jobs/in/india", label: "Jobs in India" },
  { href: "/jobs/in/singapore", label: "Jobs in Singapore" },
  { href: "/jobs/in/australia", label: "Jobs in Australia" },
  { href: "/jobs/in/united-arab-emirates", label: "Jobs in United Arab Emirates" },
  { href: "/jobs/in/ghana", label: "Jobs in Ghana" },
  { href: "/jobs/in/nigeria", label: "Jobs in Nigeria" },
  { href: "/jobs/in/kenya", label: "Jobs in Kenya" },
  { href: "/jobs/in/south-africa", label: "Jobs in South Africa" },
  { href: "/jobs/in/london", label: "Jobs in London" },
  { href: "/jobs/in/new-york", label: "Jobs in New York" },
  { href: "/jobs/in/san-francisco", label: "Jobs in San Francisco" },
  { href: "/jobs/in/seattle", label: "Jobs in Seattle" },
  { href: "/jobs/in/austin", label: "Jobs in Austin" },
  { href: "/jobs/in/chicago", label: "Jobs in Chicago" },
  { href: "/jobs/in/boston", label: "Jobs in Boston" },
  { href: "/jobs/in/toronto", label: "Jobs in Toronto" },
  { href: "/jobs/in/berlin", label: "Jobs in Berlin" },
  { href: "/jobs/in/dublin", label: "Jobs in Dublin" },
  { href: "/jobs/in/amsterdam", label: "Jobs in Amsterdam" },
  { href: "/jobs/in/paris", label: "Jobs in Paris" },
  { href: "/jobs/in/sydney", label: "Jobs in Sydney" },
  { href: "/jobs/in/accra", label: "Jobs in Accra" },
  { href: "/jobs/in/lagos", label: "Jobs in Lagos" },
  { href: "/jobs/in/nairobi", label: "Jobs in Nairobi" },
  { href: "/jobs/in/johannesburg", label: "Jobs in Johannesburg" },
  { href: "/jobs/in/dubai", label: "Jobs in Dubai" },
  { href: "/jobs/in/bangalore", label: "Jobs in Bengaluru" },
];

const LINKABLES = [
  { match: "contact@goojob.io", href: "mailto:contact@goojob.io", external: false },
  { match: "https://x.com/contactgoojob", href: "https://x.com/contactgoojob", external: true },
  { match: "https://www.goojob.io/", href: "https://www.goojob.io/", external: false },
  { match: "https://www.goojob.io", href: "https://www.goojob.io/", external: false },
];

export function splitLinks(text) {
  const input = String(text ?? "");
  const parts = [];
  let rest = input;
  while (rest) {
    let foundAt = -1;
    let found = null;
    for (const link of LINKABLES) {
      const at = rest.indexOf(link.match);
      if (at !== -1 && (foundAt === -1 || at < foundAt || (at === foundAt && link.match.length > found.match.length))) {
        foundAt = at;
        found = link;
      }
    }
    if (!found) {
      parts.push({ text: rest });
      break;
    }
    if (foundAt > 0) parts.push({ text: rest.slice(0, foundAt) });
    parts.push({ text: found.match, href: found.href, external: found.external });
    rest = rest.slice(foundAt + found.match.length);
  }
  return parts;
}

export const PAGE_DESCRIPTIONS = {
  "/about": "Goojob lists jobs and links each one to the employer's own posting. No account and no application form on Goojob.",
  "/privacy": "How Goojob uses Google Analytics, Google Ads, and Google Fonts, and what an Apply click stores.",
  "/terms": "The terms for using Goojob: listings are provided as-is, Goojob is not the employer, and Apply opens the company's own page.",
  "/contact": "Email contact@goojob.io about the site, a listing, or the privacy and terms pages.",
  "/search": "Search Goojob for a role, then apply on the company's own posting.",
};

// Browser-tab and search-result titles. Long enough to describe the page
// (about 30+ characters) and short enough not to be cut off (60 or fewer).
export const PAGE_TITLES = {
  "/search": "Search Jobs on Goojob — Apply on the Company's Site",
  "/about": "About Goojob — Job Search Linked to Employer Sites",
  "/privacy": "Goojob Privacy Policy — Analytics and Apply Clicks",
  "/terms": "Goojob Terms of Use — Rules for Using the Job Search",
  "/contact": "Contact Goojob — Questions About the Site or a Listing",
};
export const NOT_FOUND_TITLE = "Page Not Found — Goojob Job Search";

export const PAGES = {
  "/about": {
    h1: "About",
    blocks: [
      {
        type: "p",
        text: "Goojob is a search engine for jobs. Search a role, hit Apply, and go straight to that job on the company's site. No middlemen. No sign-up.",
      },
      {
        type: "p",
        text: "The index is a set of direct postings we can link to. It is not a promise that every open role is listed here.",
      },
      { type: "h2", text: "Sponsored jobs" },
      {
        type: "p",
        text: "Every Goojob listing links directly to the company's own posting. Some searches also show a few sponsored jobs from partner job networks. Those are always marked Sponsored, kept in their own box, and open a partner site instead of the employer's page. Goojob may earn a fee when you click one. That is how we keep Goojob free.",
      },
      { type: "h2", text: "Contact" },
      { type: "p", text: "Questions about the site: contact@goojob.io." },
    ],
  },
  "/privacy": {
    h1: "Privacy",
    blocks: [
      {
        type: "p",
        text: "Goojob is a job search website at https://www.goojob.io/. You can look up roles and open the company's own posting. You do not create an account to use it.",
      },
      { type: "h2", text: "Analytics" },
      {
        type: "p",
        text: `We use Google Analytics 4 (measurement ID ${GA_ID}) through Google Tag Manager (container ID ${GTM_ID}). Google may receive information such as pages you open, searches you run, an approximate location, and your device and browser. Google handles that information under its own policies. Google Ads (tag AW-18593450469) may set cookies to measure whether an Apply click came from an ad. The typefaces on this site are loaded from Google Fonts, which may set a cookie when those font files are requested.`,
      },
      {
        type: "p",
        text: "You can block or delete cookies in your browser. Google also offers a browser opt-out for Analytics.",
      },
      { type: "h2", text: "Apply clicks" },
      {
        type: "p",
        text: "Apply leaves Goojob and opens the official posting on another website. That site has its own privacy policy. Goojob does not submit an application for you. We count the click so we can see which postings people open, and the server may process the IP address on that request as part of the log.",
      },
      { type: "h2", text: "Sponsored jobs" },
      {
        type: "p",
        text: "A sponsored job opens a partner job network's site, which counts the click so it can pay Goojob. That partner handles the visit under its own privacy policy. Goojob records only that a sponsored job was opened, through Google Analytics.",
      },
      { type: "h2", text: "What we don't collect" },
      {
        type: "ul",
        items: [
          "We don't ask you to sign up or build a profile.",
          "We don't take applications on your behalf.",
          "We don't sell personal information.",
        ],
      },
      { type: "h2", text: "Contact" },
      { type: "p", text: "Privacy questions: contact@goojob.io." },
    ],
  },
  "/terms": {
    h1: "Terms",
    blocks: [
      {
        type: "p",
        text: "Goojob lets you search job postings and follow a link to the company's own page. Listings are provided as-is. A role may already be closed, and a description may be incomplete or out of date.",
      },
      { type: "h2", text: "Not the employer" },
      {
        type: "p",
        text: "Goojob is not the employer and is not a recruiter for the roles it lists. We don't control how a company hires, and we don't guarantee a response.",
      },
      { type: "h2", text: "Using the site" },
      {
        type: "p",
        text: "Don't misuse the site, try to break it, or use it to do something unlawful. The postings belong to the companies that published them.",
      },
      { type: "h2", text: "Other websites" },
      {
        type: "p",
        text: "Apply leaves Goojob. The page you land on is operated by someone else, under their own terms.",
      },
      { type: "h2", text: "Contact" },
      { type: "p", text: "Questions about these terms: contact@goojob.io." },
    ],
  },
  "/contact": {
    h1: "Contact",
    blocks: [
      {
        type: "p",
        text: "Email contact@goojob.io for questions about the site, a listing, or the privacy and terms pages.",
      },
      { type: "p", text: "Goojob is also on X: https://x.com/contactgoojob." },
    ],
  },
};
