import { hashId, LAB_POS } from './ecosystem-leaf-utils'
import {
	BIRD_BODY_HALF_WIDTH,
	BIRD_LOCAL_SPAN,
	BIRD_PARTICLES,
	type BirdParticle,
	type BirdParticleRegion
} from './bird-particles.data'

export type ParticleBird = {
	x: number
	y: number
	tx: number
	ty: number
	fromX: number
	fromY: number
	scale: number
	phaseStart: number
	/** Idle horizontal facing; wing stays up via scaleX only. */
	facing: 1 | -1
	/** Flight heading (head = local +x). */
	travelAngle: number
	arrived: boolean
}

const FACING_DX_EPS = 0.5

/** Update facing from segment dx; keep previous when nearly vertical. */
export function resolveFacing(dx: number, prev: 1 | -1): 1 | -1 {
	if (Math.abs(dx) <= FACING_DX_EPS) return prev
	return dx >= 0 ? 1 : -1
}

export type BirdCyclePhase = 'disperse' | 'migrate' | 'reassemble' | 'done'

export type BirdCycleStep = {
	phase: BirdCyclePhase
	anchorX: number
	anchorY: number
}

const TAU = Math.PI * 2
const DISPERSE_MS = 220
const MIGRATE_MS = 550
const REASSEMBLE_MS = 320
const LAUNCH_BLEND_MS = 120
const LAUNCH_START_MS = DISPERSE_MS - LAUNCH_BLEND_MS
const LAUNCH_TRAVEL_MS = MIGRATE_MS + LAUNCH_BLEND_MS
const MIGRATE_END_MS = DISPERSE_MS + MIGRATE_MS
const TOTAL_CYCLE_MS = DISPERSE_MS + MIGRATE_MS + REASSEMBLE_MS
const LINE_LEN = 0.85 * BIRD_LOCAL_SPAN
/** Narrow forward cone for launch burst (was ±50°). */
const BURST_CONE = (22 * Math.PI) / 180
const BURST_FORWARD_MIX = 0.75
const BURST_DISTANCE_SCALE = 1.15
const STREAM_STAGGER_MAX = 0.18

const TAIL_FLAP_HZ = 0.72
const TAIL_MAX_FLAP_ANGLE = 0.35
const TAIL_WING_DELAY = 0.115
/** Softer idle wing (top): gentle sine, not segmented wingCycle. */
const IDLE_WING_HZ = 0.45
const IDLE_WING_MAX_ANGLE = 0.22
const IDLE_WING_TIP_LAG = 0.55
const IDLE_WING_NORMAL = 0.06

/** Side silhouette fills: wing top, tail left, head right, body center. */
const REGION_FILL: Record<BirdParticleRegion, string> = {
	wing: '#7aada8',
	tail: '#8fb5ae',
	head: '#80b5a6',
	body: '#6e9c94'
}

const wingParticles = BIRD_PARTICLES.filter(p => p.region === 'wing')
const wingRoots = wingParticles.filter(p => p.t < 0.35)
const SHOULDER_Y =
	wingRoots.reduce((sum, p) => sum + p.y, 0) / Math.max(1, wingRoots.length || wingParticles.length)

const maxParticleDist = Math.max(...BIRD_PARTICLES.map(p => Math.hypot(p.x, p.y)), 1)

const clamp01 = (value: number) => Math.max(0, Math.min(1, value))
const easeOutCubic = (value: number) => 1 - Math.pow(1 - clamp01(value), 3)
const easeOutQuint = (value: number) => 1 - Math.pow(1 - clamp01(value), 5)
const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount
const smooth = (value: number) => {
	const t = clamp01(value)
	return t * t * (3 - 2 * t)
}

function seeded(particle: BirdParticle, salt: string) {
	const key = `${Math.round(particle.x * 100)}:${Math.round(particle.y * 100)}:${Math.round(particle.r * 100)}:${salt}`
	return hashId(key) / 996
}

/** Fast downstroke, slower recovery, then a short near-zero glide. */
function wingCycle(rawPhase: number) {
	const phase = ((rawPhase % 1) + 1) % 1
	if (phase < 0.28) return smooth(phase / 0.28)
	if (phase < 0.7) return 1 - 2 * smooth((phase - 0.28) / 0.42)
	if (phase < 0.86) return -1 + smooth((phase - 0.7) / 0.16)
	return 0
}

function headContour(particle: BirdParticle) {
	return clamp01(Math.abs(particle.y) / 12)
}

function edgeWeightFor(particle: BirdParticle) {
	if (particle.region === 'head') {
		if (!idleBreathAllowed(particle)) return 0
		return 0.55 + 0.45 * headContour(particle)
	}
	if (particle.region === 'body') return idleBreathAllowed(particle) ? 0.85 : 0
	const radial = Math.hypot(particle.x, particle.y) / maxParticleDist
	const tip = particle.t
	return clamp01(radial * 0.55 + tip * 0.45)
}

/** JS displacement while perched: wing (top) + left tail only. */
export function idleMotionAllowed(particle: BirdParticle) {
	return particle.region === 'wing' || particle.region === 'tail'
}

/** CSS breathe while perched (no JS move): lower-right body + near-torso head. */
export function idleBreathAllowed(particle: BirdParticle) {
	if (particle.region === 'body' && particle.x > 0 && particle.y > 2) return true
	if (particle.region === 'head' && particle.t <= 0.4) return true
	return false
}

export function idleStaticParticle(particle: BirdParticle) {
	return !idleMotionAllowed(particle) && !idleBreathAllowed(particle)
}

function softWingIdle(particle: BirdParticle, time: number) {
	const rootX = 0
	const rootY = SHOULDER_Y
	const dx = particle.x - rootX
	const dy = particle.y - rootY
	const influence = Math.pow(smooth(particle.t), 1.6)
	const phase = time * IDLE_WING_HZ * TAU - particle.t * IDLE_WING_TIP_LAG + seeded(particle, 'delay') * 0.2
	const stroke = Math.sin(phase)
	const angle = IDLE_WING_MAX_ANGLE * stroke * influence
	const cos = Math.cos(angle)
	const sin = Math.sin(angle)
	const nx = -dy
	const ny = dx
	const nLen = Math.hypot(nx, ny) || 1
	const normal = Math.sin(phase * 1.7) * particle.t * IDLE_WING_NORMAL
	return {
		x: rootX + dx * cos - dy * sin + (nx / nLen) * normal,
		y: rootY + dx * sin + dy * cos + (ny / nLen) * normal
	}
}

function flapTailAround(particle: BirdParticle, time: number) {
	const rootX = -BIRD_BODY_HALF_WIDTH * 0.9
	const rootY = 0
	const sizeStability = 0.72 + 0.55 / (1 + particle.r * 2.4)
	const dx = particle.x - rootX
	const dy = particle.y - rootY
	const influence = smooth(particle.t)
	const phase01 = time * TAIL_FLAP_HZ - particle.t * TAIL_WING_DELAY + seeded(particle, 'delay') * 0.028
	const stroke = wingCycle(phase01)
	const angle = -1 * TAIL_MAX_FLAP_ANGLE * stroke * influence * sizeStability
	const cos = Math.cos(angle)
	const sin = Math.sin(angle)
	return {
		x: rootX + dx * cos - dy * sin,
		y: rootY + dx * sin + dy * cos
	}
}

function idleParticlePosition(particle: BirdParticle, time: number) {
	if (!idleMotionAllowed(particle)) {
		return { x: particle.x, y: particle.y }
	}

	const phase = seeded(particle, 'phase') * TAU
	const sizeStability = 0.72 + 0.55 / (1 + particle.r * 2.4)

	if (particle.region === 'wing') {
		return softWingIdle(particle, time)
	}

	const pivoted = flapTailAround(particle, time)
	const delayed = time * 2.25 - particle.t * 0.55 + phase * 0.06
	const tipSwing = Math.sin(delayed) * (0.08 + particle.t * 0.28) * sizeStability
	return {
		x: pivoted.x + tipSwing,
		y: pivoted.y + Math.sin(delayed - 0.65) * particle.t * 0.1
	}
}

/** Per-particle burst profile; direction resolved each cycle from travelAngle. */
const BURST_PROFILE = BIRD_PARTICLES.map(particle => ({
	cone: (seeded(particle, 'burst-cone') - 0.5) * 2 * BURST_CONE,
	distance: (6 + seeded(particle, 'burst-distance') * 10) * BURST_DISTANCE_SCALE,
	speed: 0.55 + seeded(particle, 'burst-speed') * 0.45,
	jitter: (seeded(particle, 'line-jitter') - 0.5) * 1.2
}))

/** 0 = front (early gather), 1 = back (late gather). */
const STREAM_STAGGER = BIRD_PARTICLES.map(particle => seeded(particle, 'stream-stagger') * STREAM_STAGGER_MAX)
const LINE_SLOT = STREAM_STAGGER.map(stagger => stagger / STREAM_STAGGER_MAX)

export const SPECK_STYLE = BIRD_PARTICLES.map(particle => {
	const canMotion = idleMotionAllowed(particle)
	const canBreath = idleBreathAllowed(particle)
	const animated = canMotion || canBreath
	const duration = 3 + seeded(particle, 'breath-duration') * 2
	const angle = seeded(particle, 'breath-angle') * TAU
	const edgeWeight = edgeWeightFor(particle)
	const contour = particle.region === 'head' ? headContour(particle) : 0
	const nearRoot = particle.region === 'head' ? clamp01(1 - particle.t / 0.4) : 0
	const headAmp = 0.85 + 0.35 * Math.max(contour, nearRoot * 0.7)
	const driftBase = canBreath
		? particle.region === 'head'
			? (0.3 + seeded(particle, 'breath-drift') * 0.12) * headAmp
			: 0.28 + seeded(particle, 'breath-drift') * 0.14
		: 0.08 + seeded(particle, 'breath-drift') * 0.18
	const drift = animated ? driftBase * (canBreath ? 1 : 0.3 + edgeWeight * 1.2) : 0
	const opacityJitter = 0.97 + seeded(particle, 'opacity') * 0.06
	const headBreath = canBreath && particle.region === 'head'

	return {
		/** Breath: non-negative delay so idle resume starts at 0% (no gather bloom). */
		delay: !animated ? 0 : canBreath ? seeded(particle, 'breath-delay') * 2 : -(seeded(particle, 'breath-delay') * 5),
		duration: canBreath ? 2.4 + seeded(particle, 'breath-duration') * 1.2 : duration,
		dx: animated ? Math.cos(angle) * drift : 0,
		dy: animated ? Math.sin(angle) * drift : 0,
		scaleMin: headBreath ? 0.86 : canBreath ? 0.88 : canMotion ? 0.9 - edgeWeight * 0.04 : 1,
		scaleMax: headBreath ? 1.14 : canBreath ? 1.12 : canMotion ? 1.02 + edgeWeight * 0.08 : 1,
		fill: REGION_FILL[particle.region],
		opacityJitter,
		region: particle.region,
		edgeWeight,
		static: idleStaticParticle(particle)
	}
})

function quadPoint(
	p0: { x: number; y: number },
	p1: { x: number; y: number },
	p2: { x: number; y: number },
	t: number
) {
	const u = 1 - t
	return {
		x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
		y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
	}
}

function screenPathControl(
	from: { x: number; y: number },
	to: { x: number; y: number },
	lab: { x: number; y: number }
) {
	const mx = (from.x + to.x) / 2
	const my = (from.y + to.y) / 2
	const dx = mx - lab.x
	const dy = my - lab.y
	const len = Math.hypot(dx, dy) || 1
	const travel = Math.hypot(to.x - from.x, to.y - from.y)
	const bulge = Math.min(48, travel * 0.08)
	return {
		x: mx + (dx / len) * bulge,
		y: my + (dy / len) * bulge
	}
}

/** Comet slots along local −x (behind head); group rotate aligns to travel. */
function cometLocal(lineT: number, jitter: number) {
	return {
		x: -lineT * LINE_LEN,
		y: jitter
	}
}

/** Burst around local +x (head forward). */
function burstOffset(index: number) {
	const profile = BURST_PROFILE[index]
	const dist = profile.distance * profile.speed
	const coneAngle = profile.cone
	const forwardX = 1
	const forwardY = 0
	const coneX = Math.cos(coneAngle)
	const coneY = Math.sin(coneAngle)
	const dirX = forwardX * BURST_FORWARD_MIX + coneX * (1 - BURST_FORWARD_MIX)
	const dirY = forwardY * BURST_FORWARD_MIX + coneY * (1 - BURST_FORWARD_MIX)
	const dirLen = Math.hypot(dirX, dirY) || 1
	return {
		x: (dirX / dirLen) * dist,
		y: (dirY / dirLen) * dist,
		speed: profile.speed,
		jitter: profile.jitter
	}
}

export function groupTransformFor(bird: ParticleBird) {
	const s = bird.scale || 1
	if (bird.arrived) {
		return `translate(${bird.x}px, ${bird.y}px) scale(${bird.facing * s}, ${s})`
	}
	const deg = (bird.travelAngle * 180) / Math.PI
	return `translate(${bird.x}px, ${bird.y}px) rotate(${deg}deg) scale(${s})`
}

export function updateIdleBirdParticles(circles: Array<SVGCircleElement | null>, timeSeconds: number) {
	BIRD_PARTICLES.forEach((particle, index) => {
		const circle = circles[index]
		if (!circle) return
		const position = idleParticlePosition(particle, timeSeconds)
		circle.setAttribute('cx', String(position.x))
		circle.setAttribute('cy', String(position.y))
		circle.setAttribute('r', String(particle.r))
		circle.style.transform = ''
	})
}

export function stepBirdCycle(
	circles: Array<SVGCircleElement | null>,
	bird: ParticleBird,
	now: number,
	labScreen: { x: number; y: number }
): BirdCycleStep {
	const elapsed = Math.max(0, now - bird.phaseStart)
	const scale = bird.scale || 1
	const from = { x: bird.fromX, y: bird.fromY }
	const to = { x: bird.tx, y: bird.ty }
	const travelAngle = bird.travelAngle
	const cos = Math.cos(travelAngle)
	const sin = Math.sin(travelAngle)
	const control = screenPathControl(from, to, labScreen)

	if (elapsed >= TOTAL_CYCLE_MS) {
		return { phase: 'done', anchorX: to.x, anchorY: to.y }
	}

	/** Overlap start reports migrate so CSS/migrating flag engages before disperse ends. */
	const phase: BirdCyclePhase =
		elapsed < LAUNCH_START_MS ? 'disperse' : elapsed < MIGRATE_END_MS ? 'migrate' : 'reassemble'

	let anchorX = from.x
	let anchorY = from.y

	if (phase === 'migrate') {
		const u = easeOutCubic((elapsed - LAUNCH_START_MS) / LAUNCH_TRAVEL_MS)
		const anchor = quadPoint(from, control, to, u)
		anchorX = anchor.x
		anchorY = anchor.y
	} else if (phase === 'reassemble') {
		anchorX = to.x
		anchorY = to.y
	}

	BIRD_PARTICLES.forEach((particle, index) => {
		const circle = circles[index]
		if (!circle) return

		const burst = burstOffset(index)
		const lineT = LINE_SLOT[index]
		const slot = cometLocal(lineT, burst.jitter)
		let x: number
		let y: number
		let r = particle.r

		if (phase === 'disperse') {
			/** Burst completes by launch blend so migrate start matches full offset. */
			const raw = elapsed / LAUNCH_START_MS
			const progress = easeOutQuint(clamp01(raw * (burst.speed / 0.55)))
			x = particle.x + burst.x * progress
			y = particle.y + burst.y * progress
			circle.style.transform = ''
			circle.style.fill = REGION_FILL[particle.region]
		} else if (phase === 'migrate') {
			const migratePhase = (elapsed - LAUNCH_START_MS) / LAUNCH_TRAVEL_MS
			const stagger = STREAM_STAGGER[index]
			const progress = easeOutCubic((migratePhase - stagger) / (1 - stagger))
			/** Screen from→anchor into bird-local (inverse of group rotate). */
			const sx = from.x - anchorX
			const sy = from.y - anchorY
			const fromOffsetX = (cos * sx + sin * sy) / scale
			const fromOffsetY = (-sin * sx + cos * sy) / scale
			const startX = fromOffsetX + particle.x + burst.x
			const startY = fromOffsetY + particle.y + burst.y
			x = lerp(startX, slot.x, progress)
			y = lerp(startY, slot.y, progress)
			r = lerp(particle.r, lerp(particle.r * 0.45, particle.r * 1.25, lineT), progress)
			circle.style.transform = ''
			circle.style.fill = REGION_FILL.body
		} else {
			const progress = easeOutCubic((elapsed - MIGRATE_END_MS) / REASSEMBLE_MS)
			x = lerp(slot.x, particle.x, progress)
			y = lerp(slot.y, particle.y, progress)
			r = lerp(lerp(particle.r * 0.45, particle.r * 1.25, lineT), particle.r, progress)
			circle.style.transform = ''
			circle.style.fill = REGION_FILL[particle.region]
		}

		circle.setAttribute('cx', String(x))
		circle.setAttribute('cy', String(y))
		circle.setAttribute('r', String(r))
	})

	return { phase, anchorX, anchorY }
}

export function resetBirdParticleNodes(circles: Array<SVGCircleElement | null>) {
	BIRD_PARTICLES.forEach((particle, index) => {
		const circle = circles[index]
		if (!circle) return
		circle.setAttribute('cx', String(particle.x))
		circle.setAttribute('cy', String(particle.y))
		circle.setAttribute('r', String(particle.r))
		circle.style.transform = ''
		circle.style.fill = REGION_FILL[particle.region]
	})
}

export function labScreenFromStage(stageRect: DOMRectReadOnly) {
	return {
		x: stageRect.left + (LAB_POS.x / 100) * stageRect.width,
		y: stageRect.top + (LAB_POS.y / 100) * stageRect.height
	}
}
