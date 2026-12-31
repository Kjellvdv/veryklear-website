export const RANGES = [7, 30, 90, 365] as const;

/** The pages a visitor lands on when they act. */
export const TARGET_PATHS = [
  "/kennismaking",
  "/contact",
  "/en/intro-call",
  "/en/contact",
  "/strategiesessie", // the booking page before 2026-12-31
] as const;

/** What Very Klear sells, as pages. A session that opens one of these looked at the offer.
 *  The first four were retired on 2026-12-23 and stay listed for older visits. */
export const SERVICE_PATHS = [
  "/diensten",
  "/positionering",
  "/marketing-strategie",
  "/ai",
  "/in-house",
  "/sprint",
  "/studio",
  "/en/in-house",
  "/en/sprint",
  "/en/studio",
  "/ai-marketing-workshop",
  "/fractioneel", // the same page before 2026-10-21
] as const;

/** Our own addresses that redirect here. A visit from one of these didn't come from elsewhere. */
export const OWN_HOSTS = ["veryklear.be", "veryklear.com"] as const;

/** Browser languages of the people the site is written for. */
export const LOCAL_LANGUAGES = ["nl", "fr", "de"] as const;

export const TABS = [
  { id: "overview", label: "Overview" },
  { id: "sources", label: "Sources" },
  { id: "pages", label: "Pages" },
  { id: "journeys", label: "Journeys" },
  { id: "audience", label: "Audience" },
  { id: "quality", label: "Data quality" },
] as const;

export type TabId = (typeof TABS)[number]["id"];

export interface Counts {
  visitors: number;
  views: number;
}

export interface Report {
  days: number;
  from: string;
  to: string;
  totals: Counts & { sessions: number };
  /** The same measures for the equal-length window just before this one. */
  previous: (Counts & { sessions: number }) | null;
  /**
   * Visitors who did something the automated traffic rarely does: opened a second page,
   * came from another site or a campaign link, or browse in Dutch, French or German.
   * An estimate next to the totals, never a filter: nobody is left out because of it.
   * The three signs overlap, so they add up to more than `visitors`.
   */
  likely: {
    visitors: number;
    /** The same for the equal-length window before this one, null when that has no visitors. */
    previous: number | null;
    secondPage: number;
    elsewhere: number;
    language: number;
  };
  daily: { day: string; views: number; visitors: number; likely: number }[];
  /**
   * Visitors and page views per hour, from Belgian midnight six days ago up to
   * the current hour, whatever range was picked. `start` is the epoch ms of the hour.
   * A visitor who comes back in another hour counts again, so these add up to more
   * than the daily visitors.
   */
  hourly: { start: number; visitors: number; views: number }[];
  /** Page views per hour of the day, Belgian time, index 0 to 23. */
  hours: number[];
  /** Page views per weekday, Belgian time, Monday first. */
  weekdays: number[];
  pages: { path: string; visitors: number; views: number; entries: number; exits: number }[];
  /** Visits to the contact and booking pages, by the page of ours they came from. */
  routes: { target: string; source: string; visitors: number; views: number }[];
  referrers: { source: string; visitors: number; views: number }[];
  campaigns: {
    source: string;
    medium: string;
    campaign: string;
    visitors: number;
    views: number;
  }[];
  /** Sessions by where they started, and how many of them reached contact or booking. */
  sources: {
    source: string;
    kind: "campaign" | "referrer" | "direct";
    sessions: number;
    reached: number;
  }[];
  /** What sessions did. Not nested: one session can count under several. */
  behaviour: {
    sessions: number;
    multiPage: number;
    service: number;
    article: number;
    reached: number;
  };
  devices: { device: string; visitors: number; views: number }[];
  languages: { lang: string; visitors: number; views: number }[];
  flows: Flows;
  /** Automated page requests the filter left out, by reason, summed over the window. */
  filtered: { reason: string; requests: number }[];
  filteredDaily: { day: string; reasons: Record<string, number> }[];
  /** Left-out requests as a share of every page request that reached a real page. */
  automated: { requests: number; share: number };
  /**
   * Measuring aid (SIGNAL_TALLY): how counted requests look at the header level, per
   * group, as daily totals. Null when nothing was tallied in the window.
   */
  signals: Signals | null;
}

export interface Flows {
  sessions: number;
  /** Sessions in which the visitor saw one page only (reloads included). */
  singlePage: number;
  pagesPerSession: number;
  entries: { path: string; sessions: number }[];
  exits: { path: string; sessions: number }[];
  /** Page to the page opened next, across all multi-page sessions. */
  steps: { from: string; to: string; sessions: number }[];
  /** The first five pages of multi-page sessions. `more` is true when the session went on. */
  paths: { pages: string[]; more: boolean; sessions: number }[];
  /** The most recent sessions, one by one, each with what the visitor arrived with. */
  recent: SessionRow[];
}

/**
 * One session. Source, language and device are those of its first page: that is
 * the visit that arrived from somewhere, the later pages only moved around.
 */
export interface SessionRow {
  /** Epoch ms of the first page, UTC. */
  start: number;
  /** Seconds from the first page to the last. How long the last page was read is not known. */
  seconds: number;
  /** Pages opened, reloads left out. */
  pageCount: number;
  /** The first eight pages with the seconds since the session began. */
  pages: { path: string; at: number }[];
  more: boolean;
  /** The referring site of the first page, "(own site)" or "(direct)". */
  from: string;
  /** utm_source / utm_medium / utm_campaign of the first page, empty parts left out. */
  campaign: string;
  lang: string;
  device: string;
}

export interface Signals {
  groups: { grp: string; requests: number }[];
  /** Requests past the daily cap of distinct signatures, per group. */
  overflow: Record<string, number>;
  components: { key: string; values: { value: string; counts: Record<string, number> }[] }[];
}
