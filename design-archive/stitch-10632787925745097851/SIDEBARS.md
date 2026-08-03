# Stitch sidebar types (project 10632787925745097851)

Color/background stay homepage tokens. Structure from Stitch HTML + chrome fixes.

Progress narrative: [`docs/progress-report.md`](../../docs/progress-report.md).

| Type | Component | Stitch chrome | Routes |
|------|-----------|---------------|--------|
| A FixedRail | `FixedSiteRail` | `fixed left-0 top-0 h-full w-72` blur | `/blog`, `/about`, `/share`, `/projects` |
| C Detail chrome | `DetailTopChrome` | top Back; **no** site rail | `/blog/[id]` |
| D MetaRail | `WriteSidebar` | Cover + Metadata panels | `/write`, `/write/[slug]` |

Nav labels (no Settings):

| Label | href / action |
|-------|---------------|
| HOMEPAGE | `/` |
| ARCHIVES | `/blog` |
| PROJECTS | `/projects` |
| ABOUT | `/about` |
| SHARE | `/share` |
| GET IN TOUCH | copy `siteContent.socialButtons` email (clipboard + toast) |

Profile display name: `siteContent.meta.username` (default **Lila**).

HTML blueprints: `html/blog-v4.html`, `about.html`, `share.html`, `projects.html`, `detail.html`, `write.html`.
