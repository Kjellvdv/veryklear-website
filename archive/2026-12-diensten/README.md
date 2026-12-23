# The three-service site, archived 2026-12-23

Very Klear sold three services until the relaunch: Positionering, Marketingstrategie and
AI implementeren. Kjell asked to archive the pages rather than delete them. Nothing in this
folder is built or served.

| Old URL | Page file | Copy file |
|---|---|---|
| `/diensten` | `pages/diensten.astro` | `copy/diensten.yaml` |
| `/positionering`, `/marketing-strategie`, `/ai` | `pages/pillar-index.astro` (was `src/pages/[pillar]/index.astro`) | `copy/dienst-*.yaml` |
| `/` (before the relaunch) | `pages/index.astro` | `copy/home.yaml` |
| `/in-house` (before the relaunch) | `pages/in-house.astro` | `copy/in-house.yaml` |

The old URLs redirect in `src/redirects.js`. To bring a page back, move its two files to where
they came from, remove its redirect, and restore `PILLAR_COPY`, `pillarUrl` and the share-image
entries from commit `e785af8`, the last one before the relaunch.
