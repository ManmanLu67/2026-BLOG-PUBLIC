# Stitch archive — project `10632787925745097851`

Layout reference only. Product colors follow homepage ecosystem tokens (`docs/design.md`), not Stitch Material palette.

| Screen | ID | Local route | Files |
|--------|-----|-------------|-------|
| Recent Articles v4 | `37dff7ad5e474671bbd61e1c70b478d1` | `/blog` | `html/blog-v4.html`, `screenshots/blog-v4.png` |
| Article Detail | `c7b8f94e29d74bb8862da2723673b97c` | `/blog/[id]` | (URLs in Stitch MCP) |
| About Suni | `01599aba71284daa977454da5f57f209` | `/about` | |
| Recommended Sharing | `884ee73e15b84d04b53dbce393fe7002` | `/share` | |
| Projects Portfolio | `af2e393e831245f3a7f0553cb79d8a00` | `/projects` | |
| Write Zen Leaf | `e929f17fd4574017a8d10b911790de60` | `/write` | |
| Bird avatar | `15a8119cd199406686e524017a63dc56` | `public/images/bird-avatar.png` | |

## Visual diff

```bash
pnpm build && pnpm visual-diff
```

Outputs under `diff/` (recolored HTML baseline vs local routes). See [`diff/REPORT.md`](diff/REPORT.md).

Do not use archived HTML as production pages.
