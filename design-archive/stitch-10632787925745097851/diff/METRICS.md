# Visual pixel diff report

Baseline = archived Stitch HTML with **homepage token recolor** (`scripts/visual-diff.mjs`).
Actual = local Next routes; bubble canvas / photo bg normalized to `#f7fbf9`.

Viewport: 1440×900 · pixelmatch threshold: 0.1

> Low %-numbers are expected: shared pale empty regions. Prefer heatmaps + chrome notes over raw %.

| Screen | Mismatch % | Pixels | Notes |
|--------|------------|--------|-------|
| `blog-v4` | **4.63%** | 59950/1296000 | chrome: FixedSiteRail + center timeline (mirrored right blobs); content: CMS titles/dates vs Stitch lorem |
| `detail` | **7.26%** | 94051/1296000 | chrome: DetailTopChrome + centered glass article (no TOC); content: real post vs Stitch sample |
| `about` | **2.10%** | 27247/1296000 | chrome: FixedSiteRail + about glass blob; content: CMS about markdown vs Stitch copy |
| `share` | **6.10%** | 79059/1296000 | chrome: FixedSiteRail + blob share grid; content: CMS shares vs Stitch cards |
| `projects` | **3.82%** | 49571/1296000 | chrome: FixedSiteRail + floating absolute nodes; content: CMS projects vs Stitch nodes |
| `write` | **1.77%** | 22887/1296000 | chrome: MetaRail cover/metadata panels + editor; content: empty editor vs Stitch filled UI |

## Chrome vs content

- **chrome drift**: sidebar shell, timeline axis, detail top bar, floating project slots, write meta rail — structure/control style.
- **content drift**: CMS titles, body length, card counts, images — expected; do not chase pixel parity on copy.

Curated notes: [`REPORT.md`](REPORT.md). Project progress: [`docs/progress-report.md`](../../../docs/progress-report.md).

## Suggested fixes (auto heuristic)

- `blog-v4` (4.6%): %-wise close (whitespace-heavy); still review heatmap for chrome.
- `detail` (7.3%): %-wise close (whitespace-heavy); still review heatmap for chrome.
- `about` (2.1%): %-wise close (whitespace-heavy); still review heatmap for chrome.
- `share` (6.1%): %-wise close (whitespace-heavy); still review heatmap for chrome.
- `projects` (3.8%): %-wise close (whitespace-heavy); still review heatmap for chrome.
- `write` (1.8%): %-wise close (whitespace-heavy); still review heatmap for chrome.

## Artifacts

Per screen: `diff/{slug}/baseline.png`, `actual.png`, `diff.png`.
