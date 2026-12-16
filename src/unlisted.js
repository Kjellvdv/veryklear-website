// Pages that exist but that nothing on the site links to (Kjell, 2026-12-16).
// Shared by link only: they get noindex and stay out of the sitemap. Visits to
// them are still counted, so /numeros shows whether a shared link gets opened.
// Case studies sit here until the bilingual relaunch lists them.
export const UNLISTED_PREFIXES = ['/en/case-studies/'];

export const isUnlisted = (pathname) => UNLISTED_PREFIXES.some((p) => pathname.startsWith(p));
