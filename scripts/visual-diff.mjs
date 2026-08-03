/**
 * Visual pixel diff: recolored Stitch HTML baselines vs local Next routes.
 * Compares structure / layout / chrome — not Stitch Material palette.
 *
 * Usage: pnpm visual-diff
 * Optional: BASE_URL=http://127.0.0.1:2025 pnpm visual-diff  (reuse running server)
 */

import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { chromium } from 'playwright'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const ARCHIVE = path.join(ROOT, 'design-archive/stitch-10632787925745097851')
const HTML_DIR = path.join(ARCHIVE, 'html')
const DIFF_DIR = path.join(ARCHIVE, 'diff')
const VIEWPORT = { width: 1440, height: 900 }
const PIXEL_THRESHOLD = 0.1

/** Homepage ecosystem tokens (docs/design.md) replacing Stitch Material hexes */
const COLOR_MAP = {
	'#1b6b4f': '#60c8a9',
	'#8bd6b4': '#a8e3cf',
	'#a6f2cf': '#c8eee1',
	'#a7f3d0': '#a8e3cf',
	'#247156': '#173f3e',
	'#00513a': '#173f3e',
	'#002115': '#173f3e',
	'#0d1c2f': '#173f3e',
	'#3f4943': '#729792',
	'#6f7973': '#729792',
	'#bec9c2': '#b8d4ce',
	'#f8f9ff': '#f7fbf9',
	'#eff4ff': '#eef8f3',
	'#e6eeff': '#e6f5ef',
	'#dde9ff': '#dceee6',
	'#d5e3fd': '#d0ebe2',
	'#ccdbf4': '#c8eee1',
	'#ebf1ff': '#eef8f3',
	'#233144': '#173f3e',
	'#855316': '#ffae42',
	'#79490b': '#ff8a3d',
	'#683c00': '#e08a30',
	'#2c1600': '#5c3a10',
	'#fcb973': '#ffae42',
	'#ffdcbd': '#ffe4c4',
	'#ffbc76': '#ffc078',
	'#3d6568': '#76c7cd',
	'#436b6f': '#5a9a9e',
	'#244d50': '#4a7a7e',
	'#002022': '#173f3e',
	'#c0eaee': '#b8e4e8',
	'#c0ebef': '#b8e4e8',
	'#a4ced2': '#76c7cd'
}

const BASELINE_OVERRIDE_CSS = `
html, body {
  background: #f7fbf9 !important;
  background-image: none !important;
}
.ambient-glow { opacity: 0.15 !important; }
`

const ACTUAL_NORMALIZE_CSS = `
html, body {
  background: #f7fbf9 !important;
}
canvas {
  visibility: hidden !important;
  opacity: 0 !important;
}
[style*="backgroundImage"],
[style*="background-image"] {
  background-image: none !important;
}
`

function recolorHtml(html) {
	let out = html
	// Longer hex first to avoid partial collisions (none expected with full 6-digit)
	const entries = Object.entries(COLOR_MAP).sort((a, b) => b[0].length - a[0].length)
	for (const [from, to] of entries) {
		const re = new RegExp(from.replace('#', '#?'), 'gi')
		out = out.replace(re, match => (match.startsWith('#') ? to : to.slice(1)))
	}
	// Soften body gradient leftovers
	out = out.replace(/linear-gradient\(135deg,\s*[^)]+\)/gi, 'linear-gradient(135deg, #f7fbf9 0%, #eef8f3 100%)')
	if (!out.includes('data-visual-diff-override')) {
		out = out.replace(
			'</head>',
			`<style data-visual-diff-override>${BASELINE_OVERRIDE_CSS}</style></head>`
		)
	}
	return out
}

function readBlogSlug() {
	const indexPath = path.join(ROOT, 'public/blogs/index.json')
	const items = JSON.parse(fs.readFileSync(indexPath, 'utf8'))
	const first = items.find(i => !i.hidden) || items[0]
	if (!first?.slug) throw new Error('No blog slug in public/blogs/index.json')
	return first.slug
}

const SCREENS = [
	{ slug: 'blog-v4', html: 'blog-v4.html', route: '/blog' },
	{ slug: 'detail', html: 'detail.html', route: null }, // filled at runtime
	{ slug: 'about', html: 'about.html', route: '/about' },
	{ slug: 'share', html: 'share.html', route: '/share' },
	{ slug: 'projects', html: 'projects.html', route: '/projects' },
	{ slug: 'write', html: 'write.html', route: '/write' }
]

function startStaticServer(rootDir) {
	return new Promise((resolve, reject) => {
		const server = http.createServer((req, res) => {
			const urlPath = decodeURIComponent((req.url || '/').split('?')[0])
			const filePath = path.join(rootDir, urlPath === '/' ? 'index.html' : urlPath)
			if (!filePath.startsWith(rootDir)) {
				res.writeHead(403)
				res.end('Forbidden')
				return
			}
			fs.readFile(filePath, (err, data) => {
				if (err) {
					res.writeHead(404)
					res.end('Not found')
					return
				}
				const ext = path.extname(filePath)
				const type =
					ext === '.html' ? 'text/html; charset=utf-8' : ext === '.css' ? 'text/css' : 'application/octet-stream'
				res.writeHead(200, { 'Content-Type': type })
				res.end(data)
			})
		})
		server.listen(0, '127.0.0.1', () => {
			const { port } = server.address()
			resolve({ server, port })
		})
		server.on('error', reject)
	})
}

function sleep(ms) {
	return new Promise(r => setTimeout(r, ms))
}

async function waitForHttp(url, attempts = 60) {
	for (let i = 0; i < attempts; i++) {
		try {
			const res = await fetch(url)
			if (res.ok || res.status === 404) return true
		} catch {
			/* retry */
		}
		await sleep(1000)
	}
	throw new Error(`Server not ready: ${url}`)
}

async function ensureAppServer() {
	const preferred = (process.env.BASE_URL || `http://127.0.0.1:${process.env.PORT || '3025'}`).replace(/\/$/, '')
	try {
		await waitForHttp(preferred, 3)
		console.log(`[app] reuse ${preferred}`)
		return { baseUrl: preferred, stop: async () => {} }
	} catch {
		/* start fresh */
	}

	const port = process.env.PORT || '3025'
	const baseUrl = `http://127.0.0.1:${port}`
	const child = spawn(`pnpm exec next start -p ${port}`, {
		cwd: ROOT,
		shell: true,
		stdio: 'pipe',
		env: { ...process.env, PORT: String(port) }
	})
	child.stdout?.on('data', d => process.stdout.write(`[next] ${d}`))
	child.stderr?.on('data', d => process.stderr.write(`[next] ${d}`))
	await waitForHttp(baseUrl)
	return {
		baseUrl,
		stop: async () => {
			child.kill('SIGTERM')
			await sleep(500)
		}
	}
}

function ensureBuild() {
	const nextDir = path.join(ROOT, '.next')
	if (!fs.existsSync(nextDir)) {
		throw new Error('Missing .next — run `pnpm build` before `pnpm visual-diff`')
	}
}

function prepareBaselineHtml() {
	const outDir = path.join(DIFF_DIR, '_baseline-html')
	fs.mkdirSync(outDir, { recursive: true })
	for (const screen of SCREENS) {
		const src = path.join(HTML_DIR, screen.html)
		const raw = fs.readFileSync(src, 'utf8')
		fs.writeFileSync(path.join(outDir, screen.html), recolorHtml(raw), 'utf8')
	}
	return outDir
}

async function screenshotPage(page, url, outPath, { injectCss } = {}) {
	await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })
	try {
		await page.waitForLoadState('networkidle', { timeout: 15000 })
	} catch {
		/* write / CDN may keep connections open */
	}
	if (injectCss) await page.addStyleTag({ content: injectCss })
	await sleep(1200)
	await page.screenshot({ path: outPath, type: 'png' })
}

function comparePng(baselinePath, actualPath, diffPath) {
	const img1 = PNG.sync.read(fs.readFileSync(baselinePath))
	const img2 = PNG.sync.read(fs.readFileSync(actualPath))
	const w = Math.min(img1.width, img2.width)
	const h = Math.min(img1.height, img2.height)
	if (img1.width !== img2.width || img1.height !== img2.height) {
		console.warn(`Size mismatch ${path.basename(path.dirname(diffPath))}: ${img1.width}x${img1.height} vs ${img2.width}x${img2.height} — cropping to ${w}x${h}`)
	}
	const diff = new PNG({ width: w, height: h })
	const crop = (img) => {
		if (img.width === w && img.height === h) return img.data
		const out = Buffer.alloc(w * h * 4)
		for (let y = 0; y < h; y++) {
			for (let x = 0; x < w; x++) {
				const si = (y * img.width + x) * 4
				const di = (y * w + x) * 4
				out[di] = img.data[si]
				out[di + 1] = img.data[si + 1]
				out[di + 2] = img.data[si + 2]
				out[di + 3] = img.data[si + 3]
			}
		}
		return out
	}
	const d1 = crop(img1)
	const d2 = crop(img2)
	const mismatched = pixelmatch(d1, d2, diff.data, w, h, { threshold: PIXEL_THRESHOLD })
	fs.writeFileSync(diffPath, PNG.sync.write(diff))
	const total = w * h
	return { mismatched, total, percent: (mismatched / total) * 100, width: w, height: h }
}

function classifyDrift(slug, percent) {
	const notes = []
	if (percent > 35) notes.push('high overall mismatch')
	const chromeHints = {
		'blog-v4': 'chrome: FixedSiteRail + center timeline (mirrored right blobs); content: CMS titles/dates vs Stitch lorem',
		detail: 'chrome: DetailTopChrome + centered glass article (no TOC); content: real post vs Stitch sample',
		about: 'chrome: FixedSiteRail + about glass blob; content: CMS about markdown vs Stitch copy',
		share: 'chrome: FixedSiteRail + blob share grid; content: CMS shares vs Stitch cards',
		projects: 'chrome: FixedSiteRail + floating absolute nodes; content: CMS projects vs Stitch nodes',
		write: 'chrome: MetaRail cover/metadata panels + editor; content: empty editor vs Stitch filled UI'
	}
	notes.push(chromeHints[slug] || 'see screenshots')
	return notes
}

function writeReport(results) {
	const lines = [
		'# Visual pixel diff report',
		'',
		'Baseline = archived Stitch HTML with **homepage token recolor** (`scripts/visual-diff.mjs`).',
		'Actual = local Next routes; bubble canvas / photo bg normalized to `#f7fbf9`.',
		'',
		`Viewport: ${VIEWPORT.width}×${VIEWPORT.height} · pixelmatch threshold: ${PIXEL_THRESHOLD}`,
		'',
		'> Low %-numbers are expected: shared pale empty regions. Prefer heatmaps + chrome notes over raw %.',
		'',
		'| Screen | Mismatch % | Pixels | Notes |',
		'|--------|------------|--------|-------|'
	]
	for (const r of results) {
		const note = r.notes.join('; ').replace(/\|/g, '/')
		lines.push(`| \`${r.slug}\` | **${r.percent.toFixed(2)}%** | ${r.mismatched}/${r.total} | ${note} |`)
	}
	lines.push('')
	lines.push('## Chrome vs content')
	lines.push('')
	lines.push('- **chrome drift**: sidebar shell, timeline axis, detail top bar, floating project slots, write meta rail — structure/control style.')
	lines.push('- **content drift**: CMS titles, body length, card counts, images — expected; do not chase pixel parity on copy.')
	lines.push('')
	lines.push('See the curated analysis in this folder after a run (agents may expand `REPORT.md` with per-screen chrome notes).')
	lines.push('')
	lines.push('## Suggested fixes (auto heuristic)')
	lines.push('')
	for (const r of results) {
		if (r.percent > 40) {
			lines.push(`- \`${r.slug}\` (${r.percent.toFixed(1)}%): inspect \`diff/${r.slug}/diff.png\` for chrome misalignment first; ignore text blocks.`)
		} else if (r.percent > 20) {
			lines.push(`- \`${r.slug}\` (${r.percent.toFixed(1)}%): moderate; check spacing/radius of glass panels and rail width.`)
		} else {
			lines.push(`- \`${r.slug}\` (${r.percent.toFixed(1)}%): %-wise close (whitespace-heavy); still review heatmap for chrome.`)
		}
	}
	lines.push('')
	lines.push('## Artifacts')
	lines.push('')
	lines.push('Per screen: `diff/{slug}/baseline.png`, `actual.png`, `diff.png`.')
	lines.push('')
	fs.writeFileSync(path.join(DIFF_DIR, 'METRICS.md'), lines.join('\n'), 'utf8')
}

async function main() {
	ensureBuild()
	const detailSlug = readBlogSlug()
	SCREENS.find(s => s.slug === 'detail').route = `/blog/${detailSlug}`

	fs.mkdirSync(DIFF_DIR, { recursive: true })
	const baselineHtmlDir = prepareBaselineHtml()
	const { server, port } = await startStaticServer(baselineHtmlDir)
	const baselineOrigin = `http://127.0.0.1:${port}`

	const app = await ensureAppServer()
	const browser = await chromium.launch({ headless: true })
	const context = await browser.newContext({
		viewport: VIEWPORT,
		deviceScaleFactor: 1
	})
	const page = await context.newPage()

	const results = []
	try {
		for (const screen of SCREENS) {
			const dir = path.join(DIFF_DIR, screen.slug)
			fs.mkdirSync(dir, { recursive: true })
			const baselinePath = path.join(dir, 'baseline.png')
			const actualPath = path.join(dir, 'actual.png')
			const diffPath = path.join(dir, 'diff.png')

			console.log(`\n[capture] ${screen.slug}`)
			await screenshotPage(page, `${baselineOrigin}/${screen.html}`, baselinePath, {
				injectCss: BASELINE_OVERRIDE_CSS
			})
			await screenshotPage(page, `${app.baseUrl}${screen.route}`, actualPath, {
				injectCss: ACTUAL_NORMALIZE_CSS
			})

			const stats = comparePng(baselinePath, actualPath, diffPath)
			const notes = classifyDrift(screen.slug, stats.percent)
			results.push({ slug: screen.slug, ...stats, notes, route: screen.route })
			console.log(`  mismatch ${stats.percent.toFixed(2)}% (${stats.mismatched}/${stats.total})`)
		}
		writeReport(results)
		console.log(`\nWrote ${path.join(DIFF_DIR, 'METRICS.md')} (see also REPORT.md)`)
	} finally {
		await browser.close()
		server.close()
		await app.stop()
	}
}

main().catch(err => {
	console.error(err)
	process.exit(1)
})
