# personalblog

Serverless blog forked from [YYsuni/2025-blog-public](https://github.com/YYsuni/2025-blog-public), with an ecosystem-lab homepage.

## Stack

- Next.js 16 + React 19 + Tailwind CSS v4
- Content: `public/blogs/{slug}/` + `index.json`
- CMS write path: GitHub App (browser JWT → Installation Token)
- Hosting: Vercel (or OpenNext → Cloudflare)

## Key paths

- `src/app/(home)/ecosystem-home.tsx` — homepage content map
- `src/app/(home)/water-drop-like.tsx` — draggable water-drop overlay (tap → `/write`)
- `src/app/(home)/swallow-perch.tsx` — particle swallow; click toggles music when enabled
- `src/config/site-content.json` — site meta, palette, art / background / music tracks + enables
- `src/styles/ecosystem.css` — leaf / sun / drop / bird styles (transparent stage)
- `src/layout/backgrounds/` — BlurredBubbles background (kept from upstream)
- `docs/design.md` — design tokens
- `docs/deploy.md` — App + deploy checklist
- `docs/progress-report.md` — project progress / gaps / uncertainties
- `docs/assets/` — doc / review screenshots (not runtime)
- `design-archive/` — Stitch HTML archive + visual-diff
- `reference/` — old Vite snapshot; **gitignored**, local optional

## Scripts

```bash
pnpm install
pnpm dev
pnpm build
```
