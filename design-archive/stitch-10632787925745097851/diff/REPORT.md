# Visual pixel diff report

Baseline = archived Stitch HTML with **homepage token recolor**.  
Actual = local Next after **Write / Config / Projects** redesign (2026-08-03), fresh `pnpm build` on `:3026`.

Viewport: **1440×900** · detail sample: first available CMS post (script default).

Auto table (source of truth after each run): [`METRICS.md`](METRICS.md).  
Full project narrative: [`docs/progress-report.md`](../../../docs/progress-report.md).

## Latest metrics (aligned with METRICS.md)

| Screen | Mismatch % | Notes |
|--------|------------|-------|
| `blog-v4` | **4.63%** | FixedSiteRail + timeline; ecosystem theme vars now from palette (global tint shift vs older stale theme) |
| `detail` | **7.26%** | DetailTopChrome + glass article; theme/palette remap + content drift |
| `about` | **2.10%** | FixedRail + about blob; water-drop like |
| `share` | **6.10%** | FixedRail + squarish blob grid (Share keeps squarish) |
| `projects` | **3.82%** | Constellation 8-slot + homepage eco-shapes + connection lines; featured = index 0 |
| `write` | **1.77%** | zen-shell size/height chain; MetaRail stacks under editor `<1024`; mint cloud controls |

## Chrome shipped this round

- Write: shell owns `min(90vw,1400px)` / `85dvh`; flex height chain; responsive MetaRail; cover/meta/images/tag mint clouds; fullscreen preview
- Config: homepage-only dialog; ecosystem semantic color tab; no bubble color UI / random / presets; glass/pebble shell
- Projects: 8 non-overlapping slots, `shapeClassFor` pebbles (no `--squarish`), SVG connections, floating tags + Open/GitHub/NPM

## HOLD (kept + restyled)

日周月条、Share 筛选、Write edit 取消/删除、About GitHub + 水滴点赞、首页配置入口 — 功能保留。

## Artifacts

`diff/{slug}/baseline.png`, `actual.png`, `diff.png`
