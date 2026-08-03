'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import clsx from 'clsx'
import { toast } from 'sonner'
import type { PerchLeaf } from './ecosystem-leaf-utils'
import { PERCH_CAP, stageIconSizePx } from './ecosystem-leaf-utils'
import { BIRD_LOCAL_SPAN, BIRD_PARTICLES } from './bird-particles.data'
import {
	groupTransformFor,
	labScreenFromStage,
	resetBirdParticleNodes,
	resolveFacing,
	SPECK_STYLE,
	stepBirdCycle,
	updateIdleBirdParticles,
	type ParticleBird
} from './bird-particles'
import { useConfigStore } from './stores/config-store'
import { useMusicPlayerStore } from './stores/music-player-store'
import { hasUsableMusicTracks } from '@/lib/site-resource-gates'

type SwallowPerchProps = {
	leaves: PerchLeaf[]
	active: boolean
}

type Bird = ParticleBird & {
	edgeAngle: number
	leafId: string | null
}

const THROTTLE_MS = 120
const TARGET_MOVED_PX = 24

function moveTriggerPx() {
	return Math.max(160, Math.hypot(window.innerWidth, window.innerHeight) * 0.12)
}

function randomEdgeEntry(w: number, h: number) {
	const side = Math.floor(Math.random() * 4)
	if (side === 0) return { x: Math.random() * w, y: -40 }
	if (side === 1) return { x: w + 40, y: Math.random() * h }
	if (side === 2) return { x: Math.random() * w, y: h + 40 }
	return { x: -40, y: Math.random() * h }
}

function perchPoint(leaf: PerchLeaf, slotIndex: number, slotCount: number) {
	const tangent =
		Math.atan2(leaf.perchY - leaf.y, leaf.perchX - leaf.x) + Math.PI / 2
	const spread = slotCount > 1 ? (slotIndex - (slotCount - 1) / 2) * 10 : 0
	return {
		x: leaf.perchX + Math.cos(tangent) * spread,
		y: leaf.perchY + Math.sin(tangent) * spread,
		angle: Math.atan2(leaf.perchY - leaf.y, leaf.perchX - leaf.x)
	}
}

function assignTargets(
	pointer: { x: number; y: number },
	leaves: PerchLeaf[],
	birdCount: number,
	prevAngles: number[]
): Array<{ leafId: string; angle: number; x: number; y: number }> {
	if (!leaves.length) {
		return Array.from({ length: birdCount }, (_, i) => ({
			leafId: '',
			angle: prevAngles[i] ?? 0,
			x: pointer.x,
			y: pointer.y
		}))
	}

	const sorted = [...leaves].sort((a, b) => Math.hypot(a.x - pointer.x, a.y - pointer.y) - Math.hypot(b.x - pointer.x, b.y - pointer.y))
	const nearest = sorted[0]
	const results: Array<{ leafId: string; angle: number; x: number; y: number }> = []

	if (PERCH_CAP[nearest.tier] >= birdCount) {
		for (let i = 0; i < birdCount; i++) {
			const p = perchPoint(nearest, i, birdCount)
			results.push({ leafId: nearest.id, angle: p.angle, x: p.x, y: p.y })
		}
		return results
	}

	const remaining = [...sorted]
	let birdIdx = 0
	while (birdIdx < birdCount && remaining.length) {
		const leaf = remaining.shift()!
		const slots = PERCH_CAP[leaf.tier]
		for (let s = 0; s < slots && birdIdx < birdCount; s++) {
			const p = perchPoint(leaf, s, slots)
			results.push({ leafId: leaf.id, angle: p.angle, x: p.x, y: p.y })
			birdIdx++
		}
	}
	while (birdIdx < birdCount) {
		const leaf = sorted[birdIdx % sorted.length]
		const p = perchPoint(leaf, birdIdx, birdCount)
		results.push({ leafId: leaf.id, angle: p.angle, x: p.x, y: p.y })
		birdIdx++
	}
	return results
}

export default function SwallowPerch({ leaves, active }: SwallowPerchProps) {
	const svgRef = useRef<SVGSVGElement>(null)
	const groupRef = useRef<SVGGElement>(null)
	const circleRefs = useRef<Array<SVGCircleElement | null>>([])
	const leavesRef = useRef(leaves)
	const birdsRef = useRef<Bird[]>([])
	const pointerRef = useRef({ x: 0, y: 0 })
	const lastCycleOriginRef = useRef({ x: 0, y: 0 })
	const lastAssignRef = useRef(0)
	const prevLeafCountRef = useRef(0)
	const retargetRef = useRef<(force?: boolean) => void>(() => {})
	/** Single bird (was a 3–5 flock). */
	const flockSizeRef = useRef(1)
	const anglesRef = useRef<number[]>([])
	const birdScaleRef = useRef(96 / BIRD_LOCAL_SPAN)
	const { siteContent } = useConfigStore()
	const playing = useMusicPlayerStore(state => state.playing)
	const toggleMusic = useMusicPlayerStore(state => state.toggle)
	const stopMusic = useMusicPlayerStore(state => state.stop)
	const musicTracks = (siteContent.musicTracks ?? []) as Array<{ id: string; url: string; title?: string }>
	const musicEnabled = Boolean(siteContent.enableMusic) && hasUsableMusicTracks(musicTracks)

	useEffect(() => {
		if (!musicEnabled && playing) {
			stopMusic()
		}
	}, [musicEnabled, playing, stopMusic])

	useEffect(() => {
		const hadLeaves = prevLeafCountRef.current > 0
		leavesRef.current = leaves
		prevLeafCountRef.current = leaves.length
		// Initial mount can race empty perchLeaves; force-perch once leaves appear.
		if (!hadLeaves && leaves.length > 0) retargetRef.current(true)
	}, [leaves])

	const handleBirdClick = async () => {
		if (!musicEnabled) {
			toast.message('尚未开启音乐或未配置曲目')
			return
		}
		await toggleMusic(musicTracks)
	}

	useEffect(() => {
		if (!active) return
		const svg = svgRef.current
		const group = groupRef.current
		if (!svg || !group) return

		const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
		let reduced = motionQuery.matches
		const stageEl = document.querySelector('.ecosystem-stage')

		const labScreen = () => {
			if (stageEl instanceof HTMLElement) return labScreenFromStage(stageEl.getBoundingClientRect())
			return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 }
		}

		const resize = () => {
			const stage = document.querySelector('.ecosystem-stage')
			if (stage instanceof HTMLElement) {
				birdScaleRef.current = stageIconSizePx(stage.getBoundingClientRect()) / BIRD_LOCAL_SPAN
				for (const bird of birdsRef.current) bird.scale = birdScaleRef.current
			}
			// Layout drift only needs a force-perch after the bird has settled.
			if (birdsRef.current.length && birdsRef.current.every(bird => bird.arrived)) {
				retargetRef.current(true)
			}
		}
		resize()
		const resizeObserver = stageEl && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
		if (stageEl && resizeObserver) resizeObserver.observe(stageEl)

		pointerRef.current = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 }
		lastCycleOriginRef.current = { ...pointerRef.current }
		const n = flockSizeRef.current
		anglesRef.current = Array.from({ length: n }, () => Math.random() * Math.PI * 2)
		birdsRef.current = Array.from({ length: n }, () => {
			const entry = randomEdgeEntry(window.innerWidth, window.innerHeight)
			return {
				x: entry.x,
				y: entry.y,
				tx: entry.x,
				ty: entry.y,
				fromX: entry.x,
				fromY: entry.y,
				phaseStart: performance.now(),
				arrived: true,
				scale: birdScaleRef.current,
				facing: 1,
				travelAngle: 0,
				edgeAngle: 0,
				leafId: null
			}
		})
		group.style.transform = groupTransformFor(birdsRef.current[0])
		svg.classList.add('is-idle')
		resetBirdParticleNodes(circleRefs.current)

		const onMotionPreference = (event: MediaQueryListEvent) => {
			reduced = event.matches
			if (!reduced) return
			for (const bird of birdsRef.current) {
				bird.x = bird.tx
				bird.y = bird.ty
				bird.fromX = bird.tx
				bird.fromY = bird.ty
				bird.arrived = true
			}
			resetBirdParticleNodes(circleRefs.current)
			group.style.transform = groupTransformFor(birdsRef.current[0])
			svg.classList.remove('is-migrating')
			svg.classList.add('is-idle')
		}
		motionQuery.addEventListener('change', onMotionPreference)

		const onPointer = (e: PointerEvent) => {
			pointerRef.current = { x: e.clientX, y: e.clientY }
		}
		const onTouch = (e: TouchEvent) => {
			const t = e.touches[0]
			if (t) {
				pointerRef.current = { x: t.clientX, y: t.clientY }
			}
		}
		window.addEventListener('pointermove', onPointer)
		window.addEventListener('touchstart', onTouch, { passive: true })
		window.addEventListener('touchmove', onTouch, { passive: true })
		window.addEventListener('resize', resize)

		const retarget = (force = false) => {
			const now = performance.now()
			if (!force && now - lastAssignRef.current < THROTTLE_MS) return
			const allArrived = birdsRef.current.every(b => b.arrived)
			if (!force && !allArrived) return
			// Avoid parking on the raw pointer before perchLeaves exist.
			if (!leavesRef.current.length) return

			const pointer = pointerRef.current
			const origin = lastCycleOriginRef.current
			const displacement = Math.hypot(pointer.x - origin.x, pointer.y - origin.y)
			if (!force && displacement < moveTriggerPx()) return

			const targets = assignTargets(pointer, leavesRef.current, birdsRef.current.length, anglesRef.current)
			let launched = false
			birdsRef.current.forEach((bird, i) => {
				const t = targets[i]
				if (!t) return
				const leafChanged = bird.leafId !== t.leafId
				const targetMoved = Math.hypot(bird.tx - t.x, bird.ty - t.y) > TARGET_MOVED_PX
				if (leafChanged || targetMoved || force) {
					anglesRef.current[i] = t.angle
					bird.leafId = t.leafId
					bird.edgeAngle = t.angle
					bird.tx = t.x
					bird.ty = t.y
					launched = true
					if (reduced) {
						const dx = t.x - bird.x
						bird.facing = resolveFacing(dx, bird.facing)
						bird.travelAngle = Math.atan2(t.y - bird.y, dx)
						bird.x = t.x
						bird.y = t.y
						bird.fromX = t.x
						bird.fromY = t.y
						bird.arrived = true
						resetBirdParticleNodes(circleRefs.current)
					} else {
						bird.fromX = bird.x
						bird.fromY = bird.y
						const dx = bird.tx - bird.fromX
						const dy = bird.ty - bird.fromY
						bird.travelAngle = Math.atan2(dy, dx)
						bird.facing = resolveFacing(dx, bird.facing)
						bird.phaseStart = now
						bird.arrived = false
					}
				}
			})
			if (launched) {
				lastAssignRef.current = now
				lastCycleOriginRef.current = { ...pointer }
			}
			svg.classList.toggle(
				'is-idle',
				birdsRef.current.every(bird => bird.arrived)
			)
			if (birdsRef.current.every(bird => bird.arrived)) {
				svg.classList.remove('is-migrating')
			}
		}
		retargetRef.current = retarget

		retarget(true)

		let raf = 0
		const tick = () => {
			const now = performance.now()
			retarget(false)
			let migrating = false
			const lab = labScreen()
			for (const bird of birdsRef.current) {
				if (bird.arrived) {
					group.style.transform = groupTransformFor(bird)
					if (!reduced) updateIdleBirdParticles(circleRefs.current, now / 1000)
					continue
				}
				const step = stepBirdCycle(circleRefs.current, bird, now, lab)
				bird.x = step.anchorX
				bird.y = step.anchorY
				group.style.transform = groupTransformFor(bird)
				if (step.phase === 'migrate') migrating = true
				if (step.phase === 'done') {
					bird.x = bird.tx
					bird.y = bird.ty
					bird.fromX = bird.tx
					bird.fromY = bird.ty
					bird.arrived = true
					resetBirdParticleNodes(circleRefs.current)
					if (!reduced) updateIdleBirdParticles(circleRefs.current, now / 1000)
					group.style.transform = groupTransformFor(bird)
				}
			}
			svg.classList.toggle(
				'is-idle',
				birdsRef.current.every(bird => bird.arrived)
			)
			svg.classList.toggle('is-migrating', migrating)
			raf = requestAnimationFrame(tick)
		}
		raf = requestAnimationFrame(tick)

		return () => {
			cancelAnimationFrame(raf)
			retargetRef.current = () => {}
			svg.classList.remove('is-idle', 'is-migrating')
			window.removeEventListener('pointermove', onPointer)
			window.removeEventListener('touchstart', onTouch)
			window.removeEventListener('touchmove', onTouch)
			window.removeEventListener('resize', resize)
			motionQuery.removeEventListener('change', onMotionPreference)
			resizeObserver?.disconnect()
		}
	}, [active])

	if (!active) return null

	return (
		<svg
			ref={svgRef}
			className={clsx('swallow-perch-svg', playing && 'is-playing')}
			aria-hidden={!musicEnabled}
			style={{
				position: 'fixed',
				inset: 0,
				width: '100vw',
				height: '100vh',
				pointerEvents: 'none',
				zIndex: 40,
				overflow: 'visible'
			}}>
			<defs>
				<filter id='birdStreakBlur' x='-20%' y='-20%' width='140%' height='140%'>
					<feGaussianBlur stdDeviation='0.6' />
				</filter>
			</defs>
			<g
				ref={groupRef}
				className={clsx('eco-bird-flock', musicEnabled && 'eco-bird-flock--clickable')}
				style={{ transform: 'translate(-200px, -200px)', pointerEvents: musicEnabled ? 'auto' : 'none', cursor: musicEnabled ? 'pointer' : 'default' }}
				onClick={handleBirdClick}
				role={musicEnabled ? 'button' : undefined}
				aria-label={musicEnabled ? (playing ? '暂停音乐' : '播放音乐') : undefined}
				tabIndex={musicEnabled ? 0 : undefined}
				onKeyDown={
					musicEnabled
						? e => {
								if (e.key === 'Enter' || e.key === ' ') {
									e.preventDefault()
									void handleBirdClick()
								}
							}
						: undefined
				}>
				{/* Larger invisible hit target around particle bird */}
				<circle cx={BIRD_LOCAL_SPAN / 2} cy={BIRD_LOCAL_SPAN / 2} r={BIRD_LOCAL_SPAN * 0.7} fill='transparent' />
				{BIRD_PARTICLES.map((particle, index) => {
					const speck = SPECK_STYLE[index]
					return (
						<circle
							key={index}
							ref={element => {
								circleRefs.current[index] = element
							}}
							className={clsx(
								'eco-bird-speck',
								`eco-bird-speck--${particle.region}`,
								speck.static && 'eco-bird-speck--static'
							)}
							cx={particle.x}
							cy={particle.y}
							r={particle.r}
							style={
								{
									'--speck-delay': `${speck.delay}s`,
									'--speck-dur': `${speck.duration}s`,
									'--speck-dx': `${speck.dx}px`,
									'--speck-dy': `${speck.dy}px`,
									'--speck-fill': speck.fill,
									'--speck-scale-min': speck.scaleMin,
									'--speck-scale-max': speck.scaleMax,
									'--speck-opacity-jitter': speck.opacityJitter
								} as CSSProperties
							}
						/>
					)
				})}
			</g>
		</svg>
	)
}
