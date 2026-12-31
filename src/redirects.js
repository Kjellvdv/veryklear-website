// Retired URLs and where they go. The server answers these with a real 301
// (server/pages.ts). Astro builds a meta-refresh stub for each from the same map
// (astro.config.mjs), which only matters when dist/ is served by something else.
// Add new ones here, nowhere else.
export const REDIRECTS = {
  // The strategiesessie became a kennismaking (Kjell, 2026-12-31).
  '/strategiesessie': '/kennismaking',
  // The three services were retired at the relaunch (Kjell, 2026-12-23). The pages are in
  // archive/2026-12-diensten/. The artikel lists under /artikels/<pillar> stay.
  '/diensten': '/',
  '/positionering': '/',
  '/marketing-strategie': '/',
  '/ai': '/',
  '/strategie': '/',
  '/automatisatie': '/',
  '/websites': '/',
  // Fractioneel became In-house (Kjell, 2026-10-21: "fractioneel is not the right word").
  '/fractioneel': '/in-house',
  // /marketing was the pillar's first slug, live for a few hours on 2026-10-06.
  '/marketing': '/',
  // Artikels moved from /<pillar>/<slug> to /artikels/<pillar>/<slug> (2026-10-06).
  '/marketing-strategie/een-kanaal-erbij-is-zelden-het-antwoord': '/artikels/marketing-strategie/een-kanaal-erbij-is-zelden-het-antwoord',
};
