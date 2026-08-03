export type LeafTone = 'mint' | 'soft' | 'sage' | 'aqua' | 'pale'
export type LeafSize = 'xs' | 'md' | 'lg'

export type FixedSlot = {
	id: string
	x: number
	y: number
	size: LeafSize
	tone: LeafTone
	kind: 'nav' | 'nav-empty' | 'time' | 'date' | 'github' | 'email' | 'blank'
	navHref?: string
	navLabel?: string
	navKey?: 'blog' | 'projects' | 'about' | 'share'
	parentNav?: string
	depth: 0 | 1 | 2 | 3
}

export type LeafNode = {
	id: string
	x: number
	y: number
	size: LeafSize
}

export type SpawnedLeaf = {
	id: string
	parentId: string
	linkIds: string[]
	x: number
	y: number
	size: LeafSize
	tone: LeafTone
}

export type PerchLeaf = {
	id: string
	x: number
	y: number
	radiusPx: number
	tier: 1 | 2 | 3
	/** Leaf–branch intersection in screen px. */
	perchX: number
	perchY: number
}

export const HUB = { id: 'hub', x: 50, y: 49 } as const
export const LAB_POS = { x: 50, y: 49 } as const

/** Polar ring radii (% of stage). Nav leaves use per-id NAV_R; sun uses SUN_R. */
export const RING1_R = 20
/** Non-nav mid ring — tightened so leaves gather outside navs without stage scatter. */
export const RING2_R = 32
export const RING3_R = 38
/** Last-resort blank ring when sector clusters fill R2/R3. */
const RING_BLANK_FALLBACK = 44
/** Sun on R1 @300° (card_api); 0° = east, angles increase clockwise (y-down). */
export const SUN_R = 20
export const SUN_ANG = 300
/** Per-nav distance from lab (%). vitality closer, canopy farther, engine slightly closer. */
export const NAV_R_REF = { vitality: 17, canopy: 23, engine: 18, branches: 20 } as const

export const MAX_LEAVES = 40
export const COLLISION_GAP = 2.2
/** Spawn / layout stage inset (%). Keeps leaves inside stage edges. */
export const STAGE_PAD = 3

/** Shared visual footprint for stage overlays such as the sun and particle bird. */
export function stageIconSizePx(stage: Pick<DOMRectReadOnly, 'width'>) {
	return Math.max(96, stage.width * 0.11)
}

const NAV_MAX_DEV = 12
const NAV_REF = { vitality: 30, canopy: 75, engine: 150, branches: 240 } as const
const NAV_IDS = new Set(['vitality', 'canopy', 'engine', 'branches'])
type NavId = keyof typeof NAV_REF

/** Landing: depth-wave leaf fade-in (ms; CSS vars bind these). */
export const LEAF_IN_MS = 550
/** Disabled — same depth must share one wave (kept for API compat). */
export const SIBLING_STAGGER_MS = 0

const LEAF_RADIUS: Record<LeafSize, number> = { xs: 3.8, md: 6.2, lg: 8.4 }
const SPECIAL_RADIUS: Record<string, number> = { lab: 10.2, __sun__: 5.6 }

export const PERCH_CAP: Record<1 | 2 | 3, number> = { 1: 3, 2: 2, 3: 1 }

function at(r: number, deg: number) {
	const rad = (deg * Math.PI) / 180
	return {
		x: Math.round((LAB_POS.x + r * Math.cos(rad)) * 10) / 10,
		y: Math.round((LAB_POS.y + r * Math.sin(rad)) * 10) / 10,
	}
}

function clampAngle(deg: number) {
	return ((deg % 360) + 360) % 360
}

function clampToRef(id: NavId, deg: number) {
	const ref = NAV_REF[id]
	let d = deg
	while (d - ref > 180) d -= 360
	while (ref - d > 180) d += 360
	return Math.max(ref - NAV_MAX_DEV, Math.min(ref + NAV_MAX_DEV, d))
}

function clampNavR(id: NavId, r: number) {
	const ref = NAV_R_REF[id]
	return Math.max(ref - 1, Math.min(ref + 1, r))
}

function navNode(id: NavId, deg: number, ringR: number): LeafNode {
	return { id, size: 'lg', ...at(ringR, deg) }
}

function minRingArcDeg(rA: number, rB: number, ringR: number) {
	const need = rA + rB + COLLISION_GAP
	const ratio = Math.min(1, need / (2 * Math.max(ringR, 1)))
	return ((2 * Math.asin(ratio)) / Math.PI) * 180
}

export function leafRadius(node: Pick<LeafNode, 'id' | 'size'>) {
	return SPECIAL_RADIUS[node.id] ?? LEAF_RADIUS[node.size]
}

export function collides(a: LeafNode, b: LeafNode, gap = COLLISION_GAP) {
	if (a.id === b.id) return false
	return Math.hypot(a.x - b.x, a.y - b.y) < leafRadius(a) + leafRadius(b) + gap
}

/** Parent trunk + R1 nav anchors may touch lab; all other pairs must clear. */
function layoutPairNeedsClear(a: LeafNode, b: LeafNode) {
	if (a.id === b.id) return false
	const ids = [a.id, b.id]
	if (ids.includes('lab') && ids.some(id => NAV_IDS.has(id))) return false
	return true
}

export function findPairCollisions(nodes: LeafNode[]) {
	const hits: Array<[string, string]> = []
	for (let i = 0; i < nodes.length; i++) {
		for (let j = i + 1; j < nodes.length; j++) {
			if (!layoutPairNeedsClear(nodes[i], nodes[j])) continue
			if (collides(nodes[i], nodes[j])) hits.push([nodes[i].id, nodes[j].id])
		}
	}
	return hits
}

/** R1 nav: per-id radii + reference angles ±12°; push apart until lg circles + sun clear. */
export function resolveR1NavLayout(): {
	angles: Record<NavId, number>
	radii: Record<NavId, number>
} {
	const ids: NavId[] = ['vitality', 'canopy', 'engine', 'branches']
	const angles: Record<NavId, number> = { ...NAV_REF }
	const radii: Record<NavId, number> = { ...NAV_R_REF }
	const sun: LeafNode = { id: '__sun__', size: 'md', ...at(SUN_R, SUN_ANG) }
	const lgR = leafRadius({ id: 'nav', size: 'lg' })
	const sunR = leafRadius(sun)

	const arcBetween = (a: number, b: number) => {
		let d = b - a
		if (d < 0) d += 360
		return d
	}

	const stillHits = () => {
		for (let i = 0; i < ids.length; i++) {
			const a = navNode(ids[i], angles[ids[i]], radii[ids[i]])
			if (collides(a, sun)) return true
			for (let j = i + 1; j < ids.length; j++) {
				const b = navNode(ids[j], angles[ids[j]], radii[ids[j]])
				if (collides(a, b)) return true
			}
		}
		return false
	}

	for (let iter = 0; iter < 120; iter++) {
		let moved = false
		for (let i = 0; i < ids.length; i++) {
			for (let j = i + 1; j < ids.length; j++) {
				const idA = ids[i]
				const idB = ids[j]
				const a = navNode(idA, angles[idA], radii[idA])
				const b = navNode(idB, angles[idB], radii[idB])
				if (!collides(a, b)) continue
				const ringAvg = (radii[idA] + radii[idB]) / 2
				const navMin = minRingArcDeg(lgR, lgR, ringAvg)
				const gap = arcBetween(angles[idA], angles[idB])
				const push = (navMin - gap) / 2 + 0.4
				angles[idA] = clampToRef(idA, angles[idA] - push)
				angles[idB] = clampToRef(idB, angles[idB] + push)
				moved = true
			}
			const id = ids[i]
			const node = navNode(id, angles[id], radii[id])
			if (collides(node, sun)) {
				const ringAvg = (radii[id] + SUN_R) / 2
				const sunMin = minRingArcDeg(lgR, sunR, ringAvg)
				const toSun = arcBetween(angles[id], SUN_ANG)
				const fromSun = arcBetween(SUN_ANG, angles[id])
				if (toSun <= fromSun) {
					angles[id] = clampToRef(id, angles[id] - ((sunMin - toSun) / 2 + 0.4))
				} else {
					angles[id] = clampToRef(id, angles[id] + ((sunMin - fromSun) / 2 + 0.4))
				}
				moved = true
			}
		}
		if (!moved) break
	}

	if (stillHits()) {
		for (const id of ids) {
			for (const delta of [-1, 1, -1] as const) {
				if (!stillHits()) break
				radii[id] = clampNavR(id, radii[id] + delta)
				for (let iter = 0; iter < 40; iter++) {
					let moved = false
					for (let i = 0; i < ids.length; i++) {
						for (let j = i + 1; j < ids.length; j++) {
							const idA = ids[i]
							const idB = ids[j]
							if (!collides(navNode(idA, angles[idA], radii[idA]), navNode(idB, angles[idB], radii[idB]))) continue
							const ringAvg = (radii[idA] + radii[idB]) / 2
							const navMin = minRingArcDeg(lgR, lgR, ringAvg)
							const gap = arcBetween(angles[idA], angles[idB])
							const push = (navMin - gap) / 2 + 0.4
							angles[idA] = clampToRef(idA, angles[idA] - push)
							angles[idB] = clampToRef(idB, angles[idB] + push)
							moved = true
						}
						const nid = ids[i]
						if (collides(navNode(nid, angles[nid], radii[nid]), sun)) {
							const ringAvg = (radii[nid] + SUN_R) / 2
							const sunMin = minRingArcDeg(lgR, sunR, ringAvg)
							const toSun = arcBetween(angles[nid], SUN_ANG)
							const fromSun = arcBetween(SUN_ANG, angles[nid])
							if (toSun <= fromSun) {
								angles[nid] = clampToRef(nid, angles[nid] - ((sunMin - toSun) / 2 + 0.4))
							} else {
								angles[nid] = clampToRef(nid, angles[nid] + ((sunMin - fromSun) / 2 + 0.4))
							}
							moved = true
						}
					}
					if (!moved) break
				}
			}
		}
	}

	return { angles, radii }
}

/** @deprecated use resolveR1NavLayout */
export function resolveR1NavAngles(): Record<NavId, number> {
	return resolveR1NavLayout().angles
}

function placePolarSlot(
	id: string,
	ringR: number,
	size: LeafSize,
	preferredDeg: number,
	occupied: LeafNode[]
): { x: number; y: number; ang: number } {
	const offsets = [0, 6, -6, 12, -12, 18, -18]
	for (const offset of offsets) {
		for (let step = 0; step < 120; step++) {
			const ang = clampAngle(preferredDeg + offset + step * 3)
			const pos = at(ringR, ang)
			const node: LeafNode = { id, ...pos, size }
			if (!occupied.some(o => collides(node, o))) return { ...pos, ang }
		}
	}
	throw new Error(`layout: no polar slot for ${id} @ R${ringR}`)
}

/** Place near preferred angle only (keeps sector clusters; no full-circle spill). */
function placePolarSlotNear(
	id: string,
	ringR: number,
	size: LeafSize,
	preferredDeg: number,
	occupied: LeafNode[],
	maxDev = 42
): { x: number; y: number; ang: number } {
	for (let step = 0; step <= maxDev; step++) {
		const signs = step === 0 ? [0] : [1, -1]
		for (const sign of signs) {
			const ang = clampAngle(preferredDeg + sign * step)
			const pos = at(ringR, ang)
			const node: LeafNode = { id, ...pos, size }
			if (!occupied.some(o => collides(node, o))) return { ...pos, ang }
		}
	}
	throw new Error(`layout: no near slot for ${id} @ R${ringR} ±${maxDev}°`)
}

/** Prefer listed rings in-sector; last-resort full ring search on outermost. */
function placePolarSlotOnRings(
	id: string,
	rings: number[],
	size: LeafSize,
	preferredDeg: number,
	occupied: LeafNode[]
): { x: number; y: number; ang: number } {
	for (const ringR of rings) {
		try {
			return placePolarSlotNear(id, ringR, size, preferredDeg, occupied)
		} catch {
			/* try next ring */
		}
	}
	const last = rings[rings.length - 1]
	return placePolarSlot(id, last, size, preferredDeg, occupied)
}

type LayoutResult = {
	fixedSlots: FixedSlot[]
	articleSlots: FixedSlot[]
	sunPos: { x: number; y: number }
	navAng: Record<NavId, number>
	navR: Record<NavId, number>
}

function resolveEcosystemLayout(): LayoutResult {
	const { angles: navAng, radii: navR } = resolveR1NavLayout()
	const occupied: LeafNode[] = [{ id: 'lab', x: LAB_POS.x, y: LAB_POS.y, size: 'lg' }]
	const sunPos = at(SUN_R, SUN_ANG)
	occupied.push({ id: '__sun__', ...sunPos, size: 'md' })

	const navMeta = [
		{
			id: 'vitality',
			tone: 'mint' as const,
			navHref: '/blog',
			navLabel: '近期文章',
			navKey: 'blog' as const,
		},
		{
			id: 'engine',
			tone: 'sage' as const,
			navHref: '/projects',
			navLabel: '我的项目',
			navKey: 'projects' as const,
		},
		{
			id: 'branches',
			tone: 'aqua' as const,
			navHref: '/about',
			navLabel: '关于网站',
			navKey: 'about' as const,
		},
		{
			id: 'canopy',
			tone: 'pale' as const,
			navHref: '/share',
			navLabel: '推荐分享',
			navKey: 'share' as const,
		},
	] as const

	const fixed: FixedSlot[] = []

	for (const n of navMeta) {
		const id = n.id as NavId
		const ang = navAng[id]
		const pos = at(navR[id], ang)
		fixed.push({
			id: n.id,
			...pos,
			size: 'lg',
			tone: n.tone,
			kind: 'nav',
			navHref: n.navHref,
			navLabel: n.navLabel,
			navKey: n.navKey,
			depth: 1,
		})
		occupied.push({ id: n.id, ...pos, size: 'lg' })
	}

	const previewMeta = [
		{ id: 'vitality-empty', parentNav: 'vitality' as NavId, tone: 'pale' as const },
		{ id: 'engine-empty', parentNav: 'engine' as NavId, tone: 'soft' as const },
		{ id: 'branches-empty', parentNav: 'branches' as NavId, tone: 'pale' as const },
		{ id: 'canopy-empty', parentNav: 'canopy' as NavId, tone: 'mint' as const },
	] as const

	/** Tightest same-ray clear of parent lg disc (+ gap); +7 alone is below collision floor. */
	const previewOut = LEAF_RADIUS.lg + LEAF_RADIUS.md + COLLISION_GAP
	for (const p of previewMeta) {
		const base = navR[p.parentNav]
		const pref = navAng[p.parentNav]
		let placed: { x: number; y: number; ang: number } | null = null
		for (let delta = previewOut; delta <= previewOut + 6; delta += 1.5) {
			try {
				placed = placePolarSlotNear(p.id, base + delta, 'md', pref, occupied, 28)
				break
			} catch {
				/* try a slightly farther ring */
			}
		}
		if (!placed) {
			placed = placePolarSlotOnRings(
				p.id,
				[Math.max(RING2_R, base + previewOut), RING3_R],
				'md',
				pref,
				occupied
			)
		}
		fixed.push({
			id: p.id,
			x: placed.x,
			y: placed.y,
			size: 'md',
			tone: p.tone,
			kind: 'nav-empty',
			parentNav: p.parentNav,
			depth: 2,
		})
		occupied.push({ id: p.id, x: placed.x, y: placed.y, size: 'md' })
	}

	const github = placePolarSlotOnRings(
		'base',
		[RING2_R, RING3_R],
		'md',
		clampAngle(navAng.canopy + 28),
		occupied
	)
	fixed.push({ id: 'base', ...github, size: 'md', tone: 'sage', kind: 'github', depth: 2 })
	occupied.push({ id: 'base', x: github.x, y: github.y, size: 'md' })

	const githubAng = clampAngle((Math.atan2(github.y - LAB_POS.y, github.x - LAB_POS.x) * 180) / Math.PI)
	/** Outer ring + modest angle keeps email beside GitHub without hitting engine-empty. */
	const email = placePolarSlotOnRings(
		'stage',
		[RING_BLANK_FALLBACK, RING3_R, RING2_R],
		'md',
		clampAngle(githubAng + 12),
		occupied
	)
	fixed.push({ id: 'stage', ...email, size: 'md', tone: 'aqua', kind: 'email', depth: 3 })
	occupied.push({ id: 'stage', x: email.x, y: email.y, size: 'md' })

	const date = placePolarSlotOnRings(
		'nodes',
		[RING2_R, RING3_R],
		'md',
		clampAngle(navAng.branches + 12),
		occupied
	)
	fixed.push({ id: 'nodes', ...date, size: 'md', tone: 'soft', kind: 'date', depth: 2 })
	occupied.push({ id: 'nodes', x: date.x, y: date.y, size: 'md' })

	/** Time leaf: sun upper-right blank (sun @ SUN_ANG/SUN_R), keep close to lab. */
	const time = placePolarSlotOnRings(
		'flow',
		[SUN_R + 8, RING2_R, RING1_R + 6],
		'md',
		clampAngle(SUN_ANG + 20),
		occupied
	)
	fixed.push({ id: 'flow', ...time, size: 'md', tone: 'pale', kind: 'time', depth: 3 })
	occupied.push({ id: 'flow', x: time.x, y: time.y, size: 'md' })

	const blankMeta = [
		{ id: 'gateway', tone: 'sage' as const, ring: RING2_R, pref: clampAngle(navAng.vitality - 14) },
		{ id: 'logs', tone: 'mint' as const, ring: RING2_R, pref: clampAngle(navAng.vitality + 16) },
		{ id: 'health', tone: 'aqua' as const, ring: RING2_R, pref: clampAngle(navAng.canopy - 10) },
		{ id: 'spark', tone: 'soft' as const, ring: RING3_R, pref: clampAngle(navAng.canopy + 14) },
		{ id: 'reach', tone: 'pale' as const, ring: RING2_R, pref: clampAngle(navAng.engine - 12) },
		{ id: 'drift', tone: 'pale' as const, ring: RING3_R, pref: clampAngle(navAng.engine + 14) },
		{ id: 'roots', tone: 'sage' as const, ring: RING2_R, pref: clampAngle(navAng.branches - 14) },
		{ id: 'growth', tone: 'aqua' as const, ring: RING2_R, pref: clampAngle(navAng.branches + 16) },
	] as const

	const articleSlots: FixedSlot[] = []
	for (const b of blankMeta) {
		const rings =
			b.ring === RING3_R
				? [RING3_R, RING2_R, RING_BLANK_FALLBACK]
				: [RING2_R, RING3_R, RING_BLANK_FALLBACK]
		const placed = placePolarSlotOnRings(b.id, rings, 'xs', b.pref, occupied)
		articleSlots.push({
			id: b.id,
			x: placed.x,
			y: placed.y,
			size: 'xs',
			tone: b.tone,
			kind: 'blank',
			depth: 3,
		})
		occupied.push({ id: b.id, x: placed.x, y: placed.y, size: 'xs' })
	}

	return { fixedSlots: fixed, articleSlots, sunPos, navAng, navR }
}

const _layout = resolveEcosystemLayout()

export const SUN_POS = _layout.sunPos
export const NAV_ANG = _layout.navAng
export const NAV_R = _layout.navR
export const FIXED_SLOTS: FixedSlot[] = _layout.fixedSlots
export const ARTICLE_SLOTS: FixedSlot[] = _layout.articleSlots

const SHAPE_VARIANTS = [
	'eco-shape-a',
	'eco-shape-b',
	'eco-shape-c',
	'eco-shape-d',
	'eco-shape-e',
	'eco-shape-f',
	'eco-shape-g',
	'eco-shape-h',
	'eco-shape-i',
	'eco-shape-j',
] as const

export function hashId(id: string) {
	let hash = 0
	for (let i = 0; i < id.length; i++) hash = (hash + id.charCodeAt(i) * (i + 1)) % 997
	return hash
}

export function shapeClassFor(id: string) {
	return SHAPE_VARIANTS[hashId(id) % SHAPE_VARIANTS.length]
}

/** Pull stage % coords toward lab for flower-cluster mode (lines off). */
export function flowerClusterPos(x: number, y: number, factor = 0.88) {
	return {
		x: Math.round((LAB_POS.x + (x - LAB_POS.x) * factor) * 10) / 10,
		y: Math.round((LAB_POS.y + (y - LAB_POS.y) * factor) * 10) / 10
	}
}

/* ── Nutrient network: outward-growing cubic branches ── */

export type BranchTier = 'limb' | 'twig' | 'tip'

export type EcoEdge = {
	id: string
	d: string
	kind: 'to' | 'shoot'
	tier: BranchTier
	depth: number
	/** Edge to a runtime-spawned leaf: fades in immediately instead of joining the depth wave. */
	dyn: boolean
	fromId: string
	toId: string
}

/** Stage % → SVG viewBox 1000×588 (preserveAspectRatio='none'). */
const EDGE_SX = 10
const EDGE_SY = 588 / 100
const EDGE_VB_W = 1000
const EDGE_VB_H = 588
const FREE_SHOOT_TARGET = 5

type VbPoint = { x: number; y: number }
type CubicSeg = { p0: VbPoint; p1: VbPoint; p2: VbPoint; p3: VbPoint }

function pctToVb(p: { x: number; y: number }): VbPoint {
	return { x: p.x * EDGE_SX, y: p.y * EDGE_SY }
}

function vbToScreen(vbX: number, vbY: number, stageRect: DOMRectReadOnly) {
	return {
		x: stageRect.left + (vbX / EDGE_VB_W) * stageRect.width,
		y: stageRect.top + (vbY / EDGE_VB_H) * stageRect.height
	}
}

function stagePercentToScreen(sx: number, sy: number, stageRect: DOMRectReadOnly) {
	return {
		x: stageRect.left + (sx / 100) * stageRect.width,
		y: stageRect.top + (sy / 100) * stageRect.height
	}
}

function cubicPoint(p0: VbPoint, p1: VbPoint, p2: VbPoint, p3: VbPoint, t: number): VbPoint {
	const u = 1 - t
	return {
		x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
		y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
	}
}

/** Parse `M … C … C …` branch paths into cubic segments. */
function parseCubicPath(d: string): CubicSeg[] | null {
	const parts = d.trim().split(/[,\s]+/).filter(Boolean)
	if (parts.length < 8 || parts[0] !== 'M') return null
	let i = 1
	let cur: VbPoint = { x: Number(parts[i++]), y: Number(parts[i++]) }
	if (!Number.isFinite(cur.x) || !Number.isFinite(cur.y)) return null
	const segs: CubicSeg[] = []
	while (i < parts.length) {
		if (parts[i] !== 'C' || i + 6 >= parts.length) return null
		i++
		const p1 = { x: Number(parts[i++]), y: Number(parts[i++]) }
		const p2 = { x: Number(parts[i++]), y: Number(parts[i++]) }
		const p3 = { x: Number(parts[i++]), y: Number(parts[i++]) }
		if (![p1.x, p1.y, p2.x, p2.y, p3.x, p3.y].every(Number.isFinite)) return null
		segs.push({ p0: cur, p1, p2, p3 })
		cur = p3
	}
	return segs.length ? segs : null
}

function pathSamplesVb(d: string, stepsPerSeg = 36): VbPoint[] {
	const segs = parseCubicPath(d)
	if (!segs) return []
	const out: VbPoint[] = []
	for (const seg of segs) {
		for (let i = 0; i <= stepsPerSeg; i++) {
			out.push(cubicPoint(seg.p0, seg.p1, seg.p2, seg.p3, i / stepsPerSeg))
		}
	}
	return out
}

/**
 * Multi-cubic branch from → to in stage %. Radial outward bias + seeded wobble.
 * Nav limbs and leaf twigs share this generator (no double-stroke of a second trunk).
 */
export function branchPath(from: { x: number; y: number }, to: { x: number; y: number }, key = '') {
	const a = pctToVb(from)
	const b = pctToVb(to)
	const hx = LAB_POS.x * EDGE_SX
	const hy = LAB_POS.y * EDGE_SY
	const segments = 2 + (hashId(key) % 2)
	let d = `M ${roundPath(a.x)} ${roundPath(a.y)}`
	let prev = a
	for (let i = 1; i <= segments; i++) {
		const tEnd = i / segments
		const end =
			i === segments
				? { ...b }
				: {
						x: a.x + (b.x - a.x) * tEnd,
						y: a.y + (b.y - a.y) * tEnd
					}
		const midT = (i - 0.5) / segments
		const mid = {
			x: a.x + (b.x - a.x) * midT,
			y: a.y + (b.y - a.y) * midT
		}
		const ox = mid.x - hx
		const oy = mid.y - hy
		const olen = Math.hypot(ox, oy) || 1
		const ux = ox / olen
		const uy = oy / olen
		const px = -uy
		const py = ux
		const seed = hashId(`${key}:${i}`)
		const outward = 10 + (seed % 14)
		const lateral = ((seed % 19) - 9) * 1.35
		const c1 = {
			x: prev.x + (end.x - prev.x) * 0.32 + ux * outward * 0.35 + px * lateral * 0.45,
			y: prev.y + (end.y - prev.y) * 0.32 + uy * outward * 0.35 + py * lateral * 0.45
		}
		const c2 = {
			x: prev.x + (end.x - prev.x) * 0.72 + ux * outward * 0.75 + px * lateral,
			y: prev.y + (end.y - prev.y) * 0.72 + uy * outward * 0.75 + py * lateral
		}
		d += ` C ${roundPath(c1.x)} ${roundPath(c1.y)} ${roundPath(c2.x)} ${roundPath(c2.y)} ${roundPath(end.x)} ${roundPath(end.y)}`
		prev = end
	}
	return d
}

function roundPath(n: number) {
	return Math.round(n * 100) / 100
}

/** Free shoot tip in stage % from origin along angle (deg, y-down clockwise from +x). */
function freeShootTip(origin: { x: number; y: number }, angDeg: number, lenPct: number) {
	const rad = (angDeg * Math.PI) / 180
	return {
		x: origin.x + lenPct * Math.cos(rad),
		y: origin.y + lenPct * Math.sin(rad)
	}
}

function shootClearsLeaves(
	tip: { x: number; y: number },
	leaves: Array<{ x: number; y: number; r: number }>
) {
	return leaves.every(leaf => Math.hypot(tip.x - leaf.x, tip.y - leaf.y) > leaf.r + COLLISION_GAP)
}

/** @deprecated Use branchPath — kept for any external Q-era callers. */
export function bezierEdgePath(from: { x: number; y: number }, to: { x: number; y: number }, key = '') {
	return branchPath(from, to, key)
}

/** Nearest point on a cubic branch to the leaf circle perimeter (toward `preferNear`). */
function branchCircleAnchor(
	pathD: string,
	center: { x: number; y: number },
	radiusPx: number,
	stageRect: DOMRectReadOnly,
	preferNear: { x: number; y: number }
) {
	const samples = pathSamplesVb(pathD)
	if (!samples.length) return null
	const r = radiusPx * 0.92
	let best: { x: number; y: number } | null = null
	let bestScore = Infinity
	for (const vb of samples) {
		const p = vbToScreen(vb.x, vb.y, stageRect)
		const dist = Math.hypot(p.x - center.x, p.y - center.y)
		if (Math.abs(dist - r) > 2.2) continue
		const score = Math.hypot(p.x - preferNear.x, p.y - preferNear.y)
		if (score < bestScore) {
			bestScore = score
			best = p
		}
	}
	if (best) return best
	/** Fallback: sample nearest the preferred rim point. */
	const towardLen = Math.hypot(preferNear.x - center.x, preferNear.y - center.y) || 1
	const preferRim = {
		x: center.x + ((preferNear.x - center.x) / towardLen) * r,
		y: center.y + ((preferNear.y - center.y) / towardLen) * r
	}
	let rimBest: { x: number; y: number } | null = null
	let rimScore = Infinity
	for (const vb of samples) {
		const p = vbToScreen(vb.x, vb.y, stageRect)
		const score = Math.hypot(p.x - preferRim.x, p.y - preferRim.y)
		if (score < rimScore) {
			rimScore = score
			rimBest = p
		}
	}
	return rimBest
}

function fallbackPerch(center: { x: number; y: number }, radiusPx: number, stageRect: DOMRectReadOnly) {
	const lab = stagePercentToScreen(LAB_POS.x, LAB_POS.y, stageRect)
	const dx = lab.x - center.x
	const dy = lab.y - center.y
	const len = Math.hypot(dx, dy) || 1
	return {
		x: center.x + (dx / len) * radiusPx * 0.92,
		y: center.y + (dy / len) * radiusPx * 0.92
	}
}

/** Screen-space perch where a nutrient branch meets the leaf disc. */
export function computeLeafPerchPoint(
	leafId: string,
	center: { x: number; y: number },
	radiusPx: number,
	stageRect: DOMRectReadOnly,
	edges: EcoEdge[],
	positionMap: Map<string, { x: number; y: number }>
) {
	const incoming = edges.filter(edge => edge.kind === 'to' && edge.toId === leafId)
	for (const edge of incoming) {
		const from = positionMap.get(edge.fromId)
		if (!from) continue
		const prefer = stagePercentToScreen(from.x, from.y, stageRect)
		const hit = branchCircleAnchor(edge.d, center, radiusPx, stageRect, prefer)
		if (hit) return hit
	}

	const outgoing = edges.filter(edge => edge.kind === 'to' && edge.fromId === leafId)
	for (const edge of outgoing) {
		const to = positionMap.get(edge.toId)
		if (!to) continue
		const prefer = stagePercentToScreen(to.x, to.y, stageRect)
		const hit = branchCircleAnchor(edge.d, center, radiusPx, stageRect, prefer)
		if (hit) return hit
	}

	return fallbackPerch(center, radiusPx, stageRect)
}

/**
 * Branch edges: shared lab→nav limbs (no double trunk), twigs to other leaves,
 * and 4–6 free shoots that avoid leaf discs.
 */
export function buildEdges(spawned: SpawnedLeaf[] = []): EcoEdge[] {
	const edges: EcoEdge[] = []
	const pos = new Map<string, { x: number; y: number }>()
	const sizeById = new Map<string, LeafSize | 'lab'>()
	pos.set('lab', LAB_POS)
	sizeById.set('lab', 'lab')
	for (const s of FIXED_SLOTS) {
		pos.set(s.id, { x: s.x, y: s.y })
		sizeById.set(s.id, s.size)
	}
	for (const s of ARTICLE_SLOTS) {
		pos.set(s.id, { x: s.x, y: s.y })
		sizeById.set(s.id, s.size)
	}
	for (const s of spawned) {
		pos.set(s.id, { x: s.x, y: s.y })
		sizeById.set(s.id, s.size)
	}

	const addTo = (fromId: string, toId: string, depth: number, tier: BranchTier, dyn = false) => {
		const from = pos.get(fromId)
		const to = pos.get(toId)
		if (!from || !to) return
		edges.push({
			id: `p-to-${toId}`,
			d: branchPath(from, to, `${fromId}->${toId}`),
			kind: 'to',
			tier,
			depth,
			dyn,
			fromId,
			toId
		})
	}

	const navs = FIXED_SLOTS.filter(s => s.kind === 'nav')
	const previews = FIXED_SLOTS.filter(s => s.kind === 'nav-empty')

	/** One shared path per nav: limb + leaf connection (no second trunk). */
	for (const n of navs) addTo('lab', n.id, 1, 'limb')
	for (const p of previews) if (p.parentNav) addTo(p.parentNav, p.id, 2, 'twig')

	addTo('lab', 'base', 2, 'twig')
	addTo('lab', 'nodes', 2, 'twig')
	addTo('lab', 'flow', 2, 'twig')
	addTo('base', 'stage', 3, 'tip')

	const nearestOf = (id: string, candidates: Array<{ id: string; x: number; y: number }>) => {
		const p = pos.get(id)
		if (!p || !candidates.length) return null
		let best = candidates[0]
		let bd = Infinity
		for (const c of candidates) {
			const d = Math.hypot(c.x - p.x, c.y - p.y)
			if (d < bd) {
				bd = d
				best = c
			}
		}
		return best
	}

	const anchors = [...navs, ...previews]
	for (const b of ARTICLE_SLOTS) {
		const anchor = nearestOf(b.id, anchors)
		if (anchor) addTo(anchor.id, b.id, 3, 'tip')
	}

	for (const s of spawned) addTo(s.parentId, s.id, 3, 'tip', true)

	const obstacles: Array<{ x: number; y: number; r: number }> = []
	for (const [id, p] of pos) {
		const size = sizeById.get(id)
		if (!size) continue
		const r = size === 'lab' ? SPECIAL_RADIUS.lab : LEAF_RADIUS[size]
		obstacles.push({ x: p.x, y: p.y, r })
	}

	/** Prefer ring gaps; retry with jitter until 4–6 clear tips. */
	const shootAngles = [8, 55, 102, 178, 210, 268, 300, 332]
	let shoots = 0
	for (let attempt = 0; attempt < 48 && shoots < FREE_SHOOT_TARGET; attempt++) {
		const ang = clampAngle(
			shootAngles[attempt % shootAngles.length] + ((hashId(`shoot-ang:${attempt}`) % 13) - 6)
		)
		const useLimb = attempt % 2 === 0 && navs.length > 0
		const nav = navs[attempt % Math.max(1, navs.length)]
		const navPos = nav ? pos.get(nav.id) : null
		const along = 0.28 + (hashId(`shoot-along:${attempt}`) % 5) * 0.06
		const origin =
			useLimb && navPos
				? {
						x: LAB_POS.x + (navPos.x - LAB_POS.x) * along,
						y: LAB_POS.y + (navPos.y - LAB_POS.y) * along
					}
				: { ...LAB_POS }
		const baseLen = 8 + (hashId(`shoot-len:${attempt}`) % 8)
		for (const scale of [1, 0.85, 0.7, 0.55]) {
			const tip = freeShootTip(origin, ang, baseLen * scale)
			if (tip.x < STAGE_PAD || tip.x > 100 - STAGE_PAD || tip.y < STAGE_PAD || tip.y > 100 - STAGE_PAD) continue
			if (!shootClearsLeaves(tip, obstacles)) continue
			const tipId = `shoot-${shoots}`
			edges.push({
				id: `p-shoot-${tipId}`,
				d: branchPath(origin, tip, `shoot:${attempt}:${scale}`),
				kind: 'shoot',
				tier: 'tip',
				depth: 2,
				dyn: false,
				fromId: useLimb && nav ? nav.id : 'lab',
				toId: tipId
			})
			shoots++
			break
		}
	}

	return edges
}

export function getGreeting() {
	const hour = new Date().getHours()
	if (hour >= 6 && hour < 12) return 'Good Morning'
	if (hour >= 12 && hour < 18) return 'Good Afternoon'
	if (hour >= 18 && hour < 22) return 'Good Evening'
	return 'Good Night'
}

export function pickRandom<T>(items: T[]): T | undefined {
	if (!items.length) return undefined
	return items[Math.floor(Math.random() * items.length)]
}

export function truncateTitle(title: string, max = 10) {
	if (title.length <= max) return title
	return `${title.slice(0, max)}…`
}

export function formatDateLabel(date = new Date()) {
	const y = date.getFullYear()
	const m = String(date.getMonth() + 1).padStart(2, '0')
	const d = String(date.getDate()).padStart(2, '0')
	const weekdays = ['日', '一', '二', '三', '四', '五', '六']
	return `${y}.${m}.${d}\n周${weekdays[date.getDay()]}`
}

export function formatTimeLabel(date: Date) {
	const h = String(date.getHours()).padStart(2, '0')
	const m = String(date.getMinutes()).padStart(2, '0')
	const s = String(date.getSeconds()).padStart(2, '0')
	return `${h}:${m}:${s}`
}

export function getAllLeafNodes(spawned: SpawnedLeaf[]): LeafNode[] {
	return [
		{ id: 'lab', x: LAB_POS.x, y: LAB_POS.y, size: 'lg' },
		{ id: '__sun__', x: SUN_POS.x, y: SUN_POS.y, size: 'md' },
		...FIXED_SLOTS.map(s => ({ id: s.id, x: s.x, y: s.y, size: s.size })),
		...ARTICLE_SLOTS.map(s => ({ id: s.id, x: s.x, y: s.y, size: s.size })),
		...spawned.map(s => ({ id: s.id, x: s.x, y: s.y, size: s.size })),
	]
}

export function pickSpawnSize(): LeafSize {
	return Math.random() > 0.55 ? 'xs' : 'md'
}

export function findSpawnPosition(
	parent: { x: number; y: number },
	size: LeafSize,
	existing: LeafNode[],
	_hub: { x: number; y: number } = HUB
): { x: number; y: number } | null {
	const r = leafRadius({ id: '__candidate__', size })
	const stageMin = STAGE_PAD + r
	const stageMax = 100 - STAGE_PAD - r
	const ring1Min = RING1_R + r

	const tryCandidate = (x: number, y: number) => {
		if (x < stageMin || x > stageMax || y < stageMin || y > stageMax) return false
		if (Math.hypot(x - LAB_POS.x, y - LAB_POS.y) <= ring1Min) return false
		const candidate: LeafNode = { id: '__candidate__', x, y, size }
		return !existing.some(other => collides(candidate, other))
	}

	for (let dist = 10; dist <= 22; dist += 2) {
		for (let deg = 0; deg < 360; deg += 10) {
			const rad = (deg * Math.PI) / 180
			const x = Math.round((parent.x + Math.cos(rad) * dist) * 10) / 10
			const y = Math.round((parent.y + Math.sin(rad) * dist) * 10) / 10
			if (tryCandidate(x, y)) return { x, y }
		}
	}
	for (let dist = 8; dist <= 26; dist += 1) {
		for (let deg = 0; deg < 360; deg += 5) {
			const rad = (deg * Math.PI) / 180
			const x = Math.round((parent.x + Math.cos(rad) * dist) * 10) / 10
			const y = Math.round((parent.y + Math.sin(rad) * dist) * 10) / 10
			if (tryCandidate(x, y)) return { x, y }
		}
	}
	return null
}

export function validateLayout(spawned: SpawnedLeaf[] = []) {
	const nodes = getAllLeafNodes(spawned)
	const hits = findPairCollisions(nodes)
	if (hits.length) {
		return { ok: false as const, message: `leaf collisions: ${hits.map(h => h.join('-')).join(', ')}` }
	}
	for (const id of ['vitality', 'canopy', 'engine', 'branches'] as const) {
		if (Math.abs(NAV_ANG[id] - NAV_REF[id]) > NAV_MAX_DEV + 0.01) {
			return { ok: false as const, message: `nav ${id} deviates >${NAV_MAX_DEV}° (${NAV_ANG[id]} vs ${NAV_REF[id]})` }
		}
		if (Math.abs(NAV_R[id] - NAV_R_REF[id]) > 1.01) {
			return { ok: false as const, message: `nav ${id} radius deviates >1 (${NAV_R[id]} vs ${NAV_R_REF[id]})` }
		}
	}
	return { ok: true as const }
}

export function navKeyForEmpty(slot: FixedSlot): FixedSlot['navKey'] | undefined {
	if (!slot.parentNav) return undefined
	return FIXED_SLOTS.find(s => s.id === slot.parentNav)?.navKey
}

/** When a leaf of `depth` starts fading in (pure depth wave). */
export function leafAppearDelay(depth: number, _siblingIndex = 0) {
	if (depth <= 0) return 0
	return depth * LEAF_IN_MS
}

/** @deprecated use leafAppearDelay — kept for call sites expecting depth*280 shape */
export function unfoldDelay(depth: number) {
	return leafAppearDelay(depth)
}

export function unfoldDoneMs() {
	return leafAppearDelay(3) + LEAF_IN_MS + 240
}

export function perchTierForSize(size: LeafSize): 1 | 2 | 3 {
	if (size === 'lg') return 1
	if (size === 'md') return 2
	return 3
}

const _layoutCheck = validateLayout()
if (!_layoutCheck.ok) throw new Error(_layoutCheck.message)
