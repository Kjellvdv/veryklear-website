#!/usr/bin/env python3
"""Makes the time map that lets an artikel drawing draw itself (src/components/InkFigure.astro).

    python3 scripts/ink-map.py <slug> [<slug> ...]    # or no slug: every drawing without a map

Reads public/artikels/<slug>.jpg and writes public/artikels/ink/<slug>.png: a grey image in
which a pixel's value says when the pen gets there. 0 to 178 is the ink, measured along the
lines and starting next to the red object. 185 to 250 is the red, which fills in last, at the
angle of the logo. An artikel without a map simply shows its drawing.

Needs numpy and Pillow, which this Mac's python3 has. Not part of the build.
"""
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / "public" / "artikels"
NEAR = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
WIDTH = 960


def time_map(src):
    im = Image.open(src).convert("RGB")
    im = im.resize((WIDTH, round(im.height * WIDTH / im.width)), Image.LANCZOS)
    a = np.asarray(im).astype(int)
    h, w = a.shape[:2]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    red = (r - (g + b) / 2) > 45
    ink = ((r + g + b) / 3 < 150) & ~red
    ry, rx = np.nonzero(red)
    sx, sy = (int(np.median(rx)), int(np.median(ry))) if len(rx) > 500 else (w // 2, h // 2)

    # Every line starts from its point closest to the red object, later the further away it is.
    t = np.full((h, w), np.inf)
    ys, xs = np.nonzero(ink)
    for k in np.argsort((xs - sx) ** 2 + (ys - sy) ** 2):
        y, x = ys[k], xs[k]
        if t[y, x] < np.inf:
            continue
        t[y, x] = 0.8 * np.hypot(x - sx, y - sy)
        queue = deque([(y, x)])
        while queue:
            cy, cx = queue.popleft()
            for dy, dx in NEAR:
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < h and 0 <= nx < w and ink[ny, nx] and t[ny, nx] == np.inf:
                    t[ny, nx] = t[cy, cx] + 1
                    queue.append((ny, nx))
    done = np.isfinite(t)
    m = np.where(done, np.minimum(t / np.percentile(t[done], 99.5), 1) * 178, np.inf)

    yy, xx = np.mgrid[0:h, 0:w]
    slant = xx + yy * 0.566
    if red.any():
        lo, hi = slant[red].min(), slant[red].max()
        m = np.where(red, 185 + (slant - lo) / (hi - lo) * 65, m)

    # The soft pixels beside a line come with the line.
    for _ in range(40):
        miss = ~np.isfinite(m)
        if not miss.any():
            break
        p = np.pad(m, 1, constant_values=np.inf)
        near = np.min([p[1 + dy:h + 1 + dy, 1 + dx:w + 1 + dx] for dy, dx in NEAR], axis=0)
        m = np.where(miss, near, m)
    return Image.fromarray(np.where(np.isfinite(m), m, 250).clip(0, 250).astype(np.uint8))


if __name__ == "__main__":
    (ART / "ink").mkdir(exist_ok=True)
    slugs = sys.argv[1:] or [f.stem for f in sorted(ART.glob("*.jpg")) if not (ART / "ink" / f"{f.stem}.png").exists()]
    for slug in slugs:
        out = ART / "ink" / f"{slug}.png"
        time_map(ART / f"{slug}.jpg").save(out, optimize=True)
        print(f"{slug}: {out.stat().st_size // 1024} KB")
