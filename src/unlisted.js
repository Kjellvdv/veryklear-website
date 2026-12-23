// Pages that exist but that nothing on the site links to (Kjell, 2026-12-16).
// Shared by link only: they get noindex and stay out of the sitemap. Visits to
// them are still counted, so /numeros shows whether a shared link gets opened.
// Empty since the English home page links to the case studies (Kjell, 2026-12-23).
// Add a prefix like '/en/some-page/' to hide pages again.
/** @type {string[]} */
export const UNLISTED_PREFIXES = [];

export const isUnlisted = (pathname) => UNLISTED_PREFIXES.some((p) => pathname.startsWith(p));
