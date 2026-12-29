# veryklear-website

Very Klear's site, `www.veryklear.com`: an Astro static build in Dutch, served by a small Express server in `server/` that also counts visits on the server. No measuring script, no cookies, no banner.

## Tech stack
- **Site:** Astro 7, content collections (glob loaders in `src/content.config.ts`) for page copy (`src/content/copy/*.yaml`, read with `getCopy()` from `src/lib/copy.js`) and artikels (`src/content/artikels/*.md`, helpers in `src/lib/articles.js`). Plain CSS, Inter self-hosted. Share images rendered at build time with satori and resvg (`src/og/`).
- **Server:** Express 5 + TypeScript run by `tsx`, `better-sqlite3`, Zod 4, helmet, compression. Serves `dist/`, counts page requests, shows the numbers page. No client code.
- **Ports:** Astro dev **4324** (gitignored `.claude/launch.json`), server **3011**.
- **Node:** 24 (`.nvmrc`, `engines`). This Mac also has 22; both run everything.

## Running
```bash
npm run dev          # Astro dev server, for content and design work
npm run build        # dist/, sitemap and share images included
npm run serve        # build, then the server on :3011 (needs .env, see .env.example)
npm run dev:server   # server only, against the existing dist/
npm run check        # tsc on server/ and tests/
npm run lint
npm test             # vitest + supertest against tests/fixtures/site
```

## Deployment
Railway builds and runs it on every push to `main`. Domains, variables, volume and the cutover checklist are in [DEPLOY.md](DEPLOY.md). The contact form is separate: `forms/contact.php` on SiteGround, uploaded by hand (`forms/README.md`).

## Architecture
- `src/layouts/Base.astro`: every page; canonical, `og:url` and `og:image` come from `Astro.site`.
- `src/redirects.js`: the one map of retired URLs. Astro builds stubs from it, the server 301s from it.
- `src/unlisted.js`: path prefixes of pages that exist but that nothing links to, shared by link only. They get `noindex` (Base's `noindex` prop) and the sitemap filter in `astro.config.mjs` leaves them out. Visits still count. The list is empty since the home page and /in-house link to the English case studies (`/en/case-studies/<case>`, collection `cases` in `src/content/cases/`, copy around them in `copy/en/case-study.yaml`). `draft: true` in a case's frontmatter takes its page and share image out of the build and leaves the file. Base also takes `lang` (`nl` default, `en` sets `<html lang>` and `og:locale`); the nav and footer stay Dutch until the bilingual relaunch.
- `server/app.ts`: wiring, in order: request log → helmet (strict policy on the numbers page, site policy elsewhere; above everything so redirects and `/healthz` carry it too) → `/healthz` → canonical-host 301 (drops `Referrer-Policy`, which would otherwise strip the referrer on that hop) → compression → numbers router → URL normaliser → static assets with cache headers → pages → error handler.
- `server/pages.ts`: `listPages()` reads every `*/index.html` once at boot into a Set; `normalizeUrl()` 301s slashes, `index.html`, encodings and retired URLs; `servePages()` counts and sends, or sends `404.html` with 404.
- `server/count.ts`: `classify()` judges a request on its headers (count, ignore, or the reason it is automated); `createCounter()` adds the network check, then writes path, referrer (another site's host, or the path of our own page the click came from), UTM, device, language, daily visitor hash, or adds one to the day's `filtered` total for that reason.
- `server/datacenter.ts` and `server/data/datacenter-ranges.json`: cloud and hosting networks, as sorted ranges with a binary-search lookup. Refreshed by `npm run ranges:update` (AWS, Google Cloud, Oracle, DigitalOcean lists plus RIPE data for the hosters and Microsoft in the script's `ASNS`), reviewed by diff, committed. A missing file switches the rule off with a warning.
- `server/signals.ts`: the measuring aid behind `SIGNAL_TALLY`. A "signature" reduces a counted request's headers to short fixed values (browser family and version, platform in the user agent against the one in the client hints, a headless brand, Sec-Fetch site and user, encoding, Priority, Accept style, referrer kind, device) and `count.ts` adds one to its day and language group in the `signals` table. The report's Data quality tab shows one small table per feature, a group's share per value, while rows exist.
- `server/visitor.ts`: one random salt per UTC day, HMAC of ip|ua, salts older than yesterday deleted.
- `server/report.ts`: `/numeros` (HTML, `?tab=` and `?days=`), `/numeros.json` (everything), `/numeros/whoami`; HTTP Basic; one calendar-day window for everything, with the equal window before it for the change indicators. `buildReport()` makes one pass over the window's sessions for flows, entries and exits per page, sources by session, and the "what sessions did" counts. Every table shows visitors (unique per day) first, then views. `likely` estimates the real visitors among them (Kjell, 2026-12-23): a second page, another site or a campaign link, or a Dutch, French or German browser. It is worked out from stored rows and never leaves anyone out, because bots with a real browser engine can't be told apart by their headers. `OWN_HOSTS` keeps our own redirecting domains from counting as another site. Hour and weekday charts are Belgian time. The overview's "visitors per hour" chart is always the last seven Belgian days, whatever range is picked (`hourly` in the JSON).
- `server/report-types.ts`: the `Report` shape, `RANGES`, `TARGET_PATHS` (contact and booking), `SERVICE_PATHS` (what counts as looking at the offer) and the tab list. Edit the two path lists when the site gets a page that belongs in them.
- `server/report-view.ts`: the six tabs (overview, sources, pages, journeys, audience, data quality) as server-rendered HTML. Charts are plain HTML and CSS, no script, so the numbers page keeps its `default-src 'none'` policy. A new tab means an entry in `TABS`, a function here and a line in `BLURBS`.
- `server/sessions.ts`: `readSessions()` turns stored rows into sessions (one visitor-day, new session after 30 minutes, reloads collapsed). Nothing extra is stored for any of it.
- `server/config.ts`: env via Zod; errors name keys, never values.
- `server/db.ts`: schema plus `migrate()`, one guarded `ALTER TABLE` per column added after the first deploy.

## Key invariants
- **The IP address is never stored or logged.** In `count.ts` it is compared to the datacenter ranges and hashed, and that is all. The request log is method, path, status, time. A test dumps every table, `filtered` included, and asserts the IP and user agent aren't in it.
- **`filtered` holds totals only:** day, reason, number. No visitor hash, no path, no user agent. Keep it that way: it is what lets the numbers page show what the filter caught without keeping anything about the machines.
- **`signals` is a measuring aid, not a log.** Day, group, signature, count: a signature is only short fixed tokens and version numbers, never an address, visitor hash, path or user agent (tests dump the table and assert it). At most 400 distinct signatures a day, the rest go to one overflow row. Switched off on 2026-12-23 (`SIGNAL_TALLY=off`): four weeks held only 9 requests in the local group, too few to judge a rule by. If it ever becomes permanent, the privacy page should say we note the browser type of a visit.
- **Nothing on the pages measures.** Adding a script that sends data would put the site back under ePrivacy 5(3) and need a banner. The privacy page describes what `count.ts` does; change both or neither.
- **Only real navigations count:** GET, `Accept: text/html`, a known page, status 200, no DNT/GPC, no prefetch, `Sec-Fetch-Dest` absent or `document`, and then four more tests, each tallied in `filtered` when it fails: a non-bot user agent; a user agent claiming Chrome 80+, Firefox 90+ or Safari 16.4+ must send `Sec-Fetch-Dest: document` and `Sec-Fetch-Mode: navigate`; an `Accept-Language` header; an address outside the datacenter ranges. Older and unknown agents are not judged on Sec-Fetch headers. Railway's edge forwards Sec-Fetch headers (checked 2026-10-14); if that ever changes the second rule would drop every visitor, so check after any edge or proxy change.
- **One URL per page, no trailing slash.** `trailingSlash: 'never'` in Astro, links written without slash, the server 301s every other spelling. Canonical, sitemap and links agree by construction (the sitemap writes the home as `https://www.veryklear.com/` with a slash, which search engines treat as the same URL).
- **Retention 400 days** in code, "14 maanden" on the privacy page. Change both.
- Retired URLs go in `src/redirects.js` and nowhere else.

## Legitimate-interest note (the documented assessment, 2026-10-14)
Purpose: see which pages and channels work and improve the site. Data per visit: page path, referring site (host only), UTM tags, device class, browser language, and a visitor hash that changes daily; pages of one visitor-day are read in order for the flow tables. The IP is also compared to hosting-network ranges at that moment and forgotten. Necessity: there is no less intrusive way to count visits. Balancing: no cookies or device storage, no cross-day identity, no IP stored, Do Not Track and Global Privacy Control honoured, 14-month retention, described on `/privacy`. Basis: Article 6(1)(f) GDPR. ePrivacy 5(3) does not apply: the server reads the request the browser makes for the page the visitor asked for; nothing instructs the device to send anything else. Kjell reviewed the privacy copy on 2026-10-14. A lawyer's half-hour would turn this from "strongest footing available" into a settled position.

## Gotchas
- `res.sendFile` treats any dotted path segment as a hidden file. Pages are sent relative to `root: dist`, because dist may sit under `.claude/worktrees/`.
- `DATA_DIR` must sit on the Railway volume. `loadConfig` defaults it to `RAILWAY_VOLUME_MOUNT_PATH` and refuses anything else, because a typo (`/data,`) once sent the database to the container's own disk, where every deploy erased it. Locally there is no volume variable and any folder goes.
- **The visitor's address comes from `X-Real-IP`** (`app.ts`). Railway's edge sends `X-Forwarded-For: <client>, <edge node>` and `X-Real-IP: <client>` and overwrites client-supplied values (checked 2026-10-14 with `/numeros/whoami`). Express's `req.ip` with `trust proxy 1` is the edge node: with it, visitors behind one node and the same browser merged into one, and every request looked like a datacenter. Check `/numeros/whoami` after any proxy change; it must show your own address in `ip`.
- `trust proxy` is 1 and only the fallback now; `X-Real-IP` decides the address. If visitors collapse into one in `/numeros`, look at `/numeros/whoami` first.
- Crawlers do fetch HTML, unlike with a script tracker. `server/bots.ts`, the Sec-Fetch and language checks and the datacenter ranges carry the filtering. It is a filter, not a proof: a scanner on a home or small-hoster connection with a real browser engine still gets through, and the numbers page's "Left out" table shows what each rule caught.
- Corporate proxies that strip Sec-Fetch headers, and visitors on a VPN that exits in a datacenter, are not counted. Accepted.
- Every deploy, content publishes included, means a few seconds of downtime (one deployment at a time may hold the volume).
- The site's Content-Security-Policy in `app.ts` allows the booking frame (`clndr.kjellv.com`, Kjell's own scheduler in `~/Projects/tempo`, which keeps the list of sites that may frame it in `server/routes/booking.ts`) and the form endpoint, and no third-party script. A new third-party resource needs a line there, and a sentence on `/privacy`.
- `forms/contact.php` allows `http://localhost:3011` as origin, so the form can be tested against the served build.
- `cookie` is a direct dependency only for Astro: Astro 7 needs cookie 2, Express 5 needs 0.7, and Astro's build-time prerender bundle imports `cookie` from the project root. Without the direct dependency npm hoists Express's 0.7 there and `astro build` fails on `parseCookie`. Remove it once Express moves to cookie 2.
- `vite.build.assetsInlineLimit: 0` in `astro.config.mjs` keeps every script an external file. Astro inlines small scripts otherwise, and the server's CSP (`script-src 'self'`) blocks inline scripts without an error in the build.
- Astro 7 needs Node 22.23.4 or later; this Mac's default nvm Node 22.16 can't build it. Use Node 24 (`nvm use 24`).
- Days in the numbers are UTC.
- The site sends `Referrer-Policy: same-origin`, on purpose: that is how the server learns which of our pages a booking click came from. Other sites, the booking frame included, get no referrer. Don't tighten it to `no-referrer` without dropping the routes table.
- `const PREVIEW` in `Base.astro`: `true` hides the whole site from search. `false` since 2026-10-06.
