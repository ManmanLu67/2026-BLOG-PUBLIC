const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const INPUT = path.join(ROOT, 'public', 'bird.svg')
const OUTPUT = path.join(ROOT, 'src', 'app', '(home)', 'bird-particles.data.ts')
const LOCAL_SPAN = 40

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const percentile = (values, p) => {
	const sorted = [...values].sort((a, b) => a - b)
	return sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * p)))]
}

function pathPoints(d) {
	const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi) || []
	const points = []
	let i = 0
	let command = ''
	let x = 0
	let y = 0

	const number = () => Number(tokens[i++])
	const point = (px, py) => {
		x = px
		y = py
		points.push({ x, y })
	}

	while (i < tokens.length) {
		if (/^[a-zA-Z]$/.test(tokens[i])) command = tokens[i++]
		if (!command || i >= tokens.length) break

		if (command === 'M' || command === 'm') {
			const relative = command === 'm'
			point((relative ? x : 0) + number(), (relative ? y : 0) + number())
			command = relative ? 'l' : 'L'
		} else if (command === 'L' || command === 'l') {
			const relative = command === 'l'
			point((relative ? x : 0) + number(), (relative ? y : 0) + number())
		} else if (command === 'H' || command === 'h') {
			point((command === 'h' ? x : 0) + number(), y)
		} else if (command === 'V' || command === 'v') {
			point(x, (command === 'v' ? y : 0) + number())
		} else if (command === 'C' || command === 'c') {
			const relative = command === 'c'
			const ox = relative ? x : 0
			const oy = relative ? y : 0
			const c1 = { x: ox + number(), y: oy + number() }
			const c2 = { x: ox + number(), y: oy + number() }
			const end = { x: ox + number(), y: oy + number() }
			points.push(c1, c2)
			point(end.x, end.y)
		} else if (command === 'Q' || command === 'q') {
			const relative = command === 'q'
			const ox = relative ? x : 0
			const oy = relative ? y : 0
			const control = { x: ox + number(), y: oy + number() }
			const end = { x: ox + number(), y: oy + number() }
			points.push(control)
			point(end.x, end.y)
		} else if (command === 'Z' || command === 'z') {
			command = ''
		} else {
			throw new Error(`Unsupported SVG path command: ${command}`)
		}
	}
	return points
}

function main() {
	const svg = fs.readFileSync(INPUT, 'utf8')
	const paths = [...svg.matchAll(/<path\b[^>]*\bd="([^"]+)"/g)].map(match => match[1])
	if (!paths.length) throw new Error(`No paths found in ${INPUT}`)

	const raw = paths.map(d => {
		const points = pathPoints(d)
		if (!points.length) throw new Error(`Empty SVG path: ${d.slice(0, 40)}`)
		const transformed = points.map(({ x, y }) => ({ x: x * 0.1, y: 1139 - y * 0.1 }))
		const xs = transformed.map(point => point.x)
		const ys = transformed.map(point => point.y)
		const minX = Math.min(...xs)
		const maxX = Math.max(...xs)
		const minY = Math.min(...ys)
		const maxY = Math.max(...ys)
		return {
			x: (minX + maxX) / 2,
			y: (minY + maxY) / 2,
			r: Math.max(maxX - minX, maxY - minY) / 2,
		}
	})

	// Center by the cloud bbox rather than mean: sparse wing-tip particles should
	// not pull the body off the visual center.
	const minX = Math.min(...raw.map(p => p.x - p.r))
	const maxX = Math.max(...raw.map(p => p.x + p.r))
	const minY = Math.min(...raw.map(p => p.y - p.r))
	const maxY = Math.max(...raw.map(p => p.y + p.r))
	const centerX = (minX + maxX) / 2
	const centerY = (minY + maxY) / 2
	const scale = LOCAL_SPAN / Math.max(maxX - minX, maxY - minY)
	let particles = raw.map(p => ({
		x: (p.x - centerX) * scale,
		y: (p.y - centerY) * scale,
		r: Math.max(0.08, p.r * scale),
	}))

	// Prefer the tighter vertical extreme on top so the side-silhouette wing sits at -Y.
	const yLo = percentile(particles.map(p => p.y), 0.18)
	const yHi = percentile(particles.map(p => p.y), 0.82)
	const spread = group => percentile(group.map(p => Math.abs(p.x)), 0.75)
	const topSpread = spread(particles.filter(p => p.y <= yLo))
	const bottomSpread = spread(particles.filter(p => p.y >= yHi))
	if (bottomSpread < topSpread) particles = particles.map(p => ({ ...p, y: -p.y }))

	// Side silhouette (head right, tail left, wing top, body center).
	const absX = particles.map(p => Math.abs(p.x))
	const bodyHalfWidth = Math.max(0.8, percentile(absX, 0.28) * 1.35)
	const maxSideX = Math.max(...absX)
	const band = bodyHalfWidth * 1.15
	const central = particles.filter(p => Math.abs(p.x) <= band)
	const centralY = central.map(p => p.y)
	const wingEnd = percentile(centralY, 0.3)
	const minCentralY = Math.min(...centralY)

	const output = particles.map(p => {
		let region
		let t = 0
		if (p.x > band) {
			// Right = head
			region = 'head'
			t = clamp((p.x - bodyHalfWidth) / Math.max(0.01, maxSideX - bodyHalfWidth), 0, 1)
		} else if (p.x < -band) {
			// Left = tail
			region = 'tail'
			t = clamp((-p.x - bodyHalfWidth) / Math.max(0.01, maxSideX - bodyHalfWidth), 0, 1)
		} else if (p.y <= wingEnd) {
			// Top = wing
			region = 'wing'
			t = clamp((wingEnd - p.y) / Math.max(0.01, wingEnd - minCentralY), 0, 1)
		} else {
			// Center + bottom scraps = body (bottom no longer joins tail)
			region = 'body'
		}
		return { ...p, region, t }
	})

	const counts = output.reduce((acc, p) => {
		acc[p.region] = (acc[p.region] || 0) + 1
		return acc
	}, {})
	for (const region of ['wing', 'tail', 'head', 'body']) {
		if (!counts[region]) throw new Error(`Region classification produced no ${region} particles`)
	}

	const round = value => Number(value.toFixed(3))
	const rows = output
		.map(p => `\t{ x: ${round(p.x)}, y: ${round(p.y)}, r: ${round(p.r)}, region: '${p.region}', t: ${round(p.t)} },`)
		.join('\n')
	const content = `// Auto-generated by scripts/gen-bird-particles.js
// Do not edit manually.
// Side silhouette regions: wing (top), tail (left), head (right), body (center+bottom).

export type BirdParticleRegion = 'wing' | 'tail' | 'head' | 'body'

export type BirdParticle = {
	x: number
	y: number
	r: number
	region: BirdParticleRegion
	t: number
}

export const BIRD_LOCAL_SPAN = ${LOCAL_SPAN}
export const BIRD_BODY_HALF_WIDTH = ${round(bodyHalfWidth)}
export const BIRD_PARTICLES: BirdParticle[] = [
${rows}
]
`
	fs.writeFileSync(OUTPUT, content)
	console.log(`Generated ${output.length} bird particles: ${JSON.stringify(counts)}`)
}

main()
