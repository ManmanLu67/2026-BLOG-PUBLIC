# Design system — Ecosystem Lab + Ethereal Organic (rewritten)

Homepage leaf stage is the **color source of truth**. Inner pages reuse Stitch layout ideas (sidebar shell, glass panels) but must use these tokens — never Stitch Material `#1b6b4f` / `#f8f9ff` as product colors.

Do **not** change homepage colors in `src/styles/ecosystem.css` to “match” Stitch.

## Background

- Keep `BlurredBubblesBackground` (+ optional `siteContent.backgroundImages`).
- Inner pages stay **transparent** over the layout; no opaque full-screen paper wash.

## Color (homepage anchors)

| Token | Value | Use |
|-------|-------|-----|
| `--ink` / primary text | `#173f3e` | Headings, nav active |
| `--muted-ink` | `#729792` | Eyebrows, secondary labels |
| `--mint` | `#a8e3cf` | Soft fills, hover wash |
| `--mint-deep` / brand | `#60c8a9` | Primary CTA, strong accents |
| `--mint-soft` | `#c8eee1` | Soft containers |
| Leaf mint / soft / sage / aqua / pale | `#9fe0c7` … `#d0f0e5` | Organic accents |
| Sun | `#ffae42` / `#ff8a3d` | Warm highlight (secondary accent) |
| Drop | `#76c7cd` | Cool tertiary / brand-secondary |
| Flow | `#e0ff57` | Motion particles only |
| Status | `#6e9c94` / `#255e56` | Status text / dots |

### Ethereal Organic semantic map (rewritten)

| Stitch-era name | Maps to |
|-----------------|---------|
| primary / surface-tint | `--mint-deep` `#60c8a9` |
| primary-container | `--mint` / `--mint-soft` |
| on-surface / on-background | `--ink` `#173f3e` |
| on-surface-variant | `--muted-ink` `#729792` |
| secondary (warm) | Sun `#ffae42` |
| tertiary | Drop `#76c7cd` |
| glass panel fill | `color-mix(in srgb, white 55%, transparent)` + light mint tint |
| outline | `color-mix(in srgb, var(--ink) 12%, transparent)` |

## Typography

- Family: `"Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif` (homepage stack; no forced Hanken).
- Eyebrow / nav label: small caps feel via `letter-spacing: 0.08em`, weight 600, `--muted-ink`.
- Page title: `clamp(1.5rem, 2.5vw, 2rem)`, weight 700, `--ink`.
- Body: 16px / 1.6.

## Shape & elevation (inner pages)

- Prefer soft rounded panels (`1rem`–`1.5rem`) or light organic radii; avoid hard dashboard cards when possible.
- Glass: `backdrop-filter: blur(12px)`, 1px border mint/ink wash, shadow `0 17px 27px rgba(54, 108, 102, 0.10)`.
- Site nav: sticky glass panel (desktop); hamburger drawer (narrow).

## Components (inner)

- **FixedSiteRail** (`PageWithRail`) — HOMEPAGE / ARCHIVES / PROJECTS / ABOUT / SHARE + GET IN TOUCH (no Settings).
- **Pebbles** — primary CTAs use `--mint-deep` fill, white text, soft mint glow.
- **Floating panels** — list groups, article body, share/project cards: glass + mint shadow.
- **Inputs** — translucent fill, focus ring `--mint-deep`.

## Config color model

- Homepage config dialog (hoe / home shortcut only) edits `siteContent.ecosystemPalette`:
  `ink` / `mutedInk` / `mint` / `mintDeep` / `mintSoft` / `sun` / `drop` + `cardGlassOpacity` (40%–80%).
- Preview/save maps palette → CSS `--ink…--drop` and legacy `--color-brand…--color-article`.
- `theme` / `backgroundColors` remain in JSON as compatibility; bubble colors are **not** edited in UI.

## Motion

- Entrance: opacity + slight y (existing Motion patterns).
- Nav hover: background mint wash, no purple glow.
- Honor `prefers-reduced-motion: reduce`.

## Homepage (do not restyle colors)

- Leaf stage tokens and interactions stay as in `ecosystem.css`.
- Inner pages may share CSS variables already on `:root`; do not retune leaf node fills for Stitch.

## Do / Don't

- **Do** reuse ink/mint on buttons, links, chips on inner pages.
- **Do** keep bubble background site-wide.
- **Don't** introduce purple gradients, Stitch `#f8f9ff` full-page fill, or a second competing theme.
- **Don't** put Site Nav on `/` or `/write`.
