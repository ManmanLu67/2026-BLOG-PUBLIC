# personalblog

Serverless blog forked from [YYsuni/2025-blog-public](https://github.com/YYsuni/2025-blog-public), with an **Ecosystem Lab** homepage.

## Quick start

```bash
pnpm install
pnpm dev
pnpm build
```

## Docs

| Doc | What |
|-----|------|
| [`AGENTS.md`](./AGENTS.md) | Stack, key paths, scripts |
| [`docs/deploy.md`](./docs/deploy.md) | GitHub App + Vercel / Cloudflare env |
| [`docs/design.md`](./docs/design.md) | Design tokens |
| [`docs/progress-report.md`](./docs/progress-report.md) | Progress / gaps |

## Config (CMS)

Homepage hoe or `Ctrl/Cmd + ,` / `L` opens site settings (meta, palette, art / background / music, social). Saves via GitHub App (browser JWT → Installation Token). Keep the App **Private Key** private — never commit `*.pem`.

Music: upload tracks in site settings; with tracks enabled, click the homepage swallow to play / pause.

## Content layout

- Posts: `public/blogs/{slug}/` + `index.json`
- Site config: `src/config/site-content.json`
- Runtime static: `public/` (including `public/music/`)
- Doc / review screenshots: `docs/assets/`
- Stitch archive: `design-archive/` (tracked)
- Old Vite snapshot: `reference/` (local optional, gitignored)

## License

See [LICENSE](./LICENSE). Upstream community / deploy walkthrough: [yysuni.com/blog/readme](https://www.yysuni.com/blog/readme).
