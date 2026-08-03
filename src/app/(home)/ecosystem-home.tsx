'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import clsx from 'clsx'
import type { BlogIndexItem } from '@/app/blog/types'
import projectList from '@/app/projects/list.json'
import shareList from '@/app/share/list.json'
import { useConfigStore } from './stores/config-store'
import {
	ARTICLE_SLOTS,
	FIXED_SLOTS,
	HUB,
	LAB_POS,
	LEAF_IN_MS,
	MAX_LEAVES,
	buildEdges,
	computeLeafPerchPoint,
	findSpawnPosition,
	formatDateLabel,
	getAllLeafNodes,
	getGreeting,
	leafAppearDelay,
	navKeyForEmpty,
	perchTierForSize,
	pickRandom,
	pickSpawnSize,
	flowerClusterPos,
	shapeClassFor,
	truncateTitle,
	unfoldDoneMs,
	type FixedSlot,
	type PerchLeaf,
	type SpawnedLeaf,
} from './ecosystem-leaf-utils'

type ProjectItem = { name: string; url: string }
type ShareItem = { name: string; url: string }

const projectsSeed = projectList as ProjectItem[]
const sharesSeed = shareList as ShareItem[]

type NavPreview = {
	blog?: BlogIndexItem
	projects?: ProjectItem
	share?: ShareItem
}

type EcosystemHomeProps = {
	onPerchLeavesChange?: (leaves: PerchLeaf[]) => void
	onUnfoldDone?: () => void
}

function leafClasses(slot: FixedSlot | SpawnedLeaf, active: string, extra = '', allowFloat = false) {
	return [
		'eco-node',
		`eco-node-${slot.size}`,
		`eco-node-${slot.tone}`,
		shapeClassFor(slot.id),
		allowFloat ? `float-${slot.id}` : '',
		active === slot.id ? 'is-active' : '',
		extra,
	]
		.filter(Boolean)
		.join(' ')
}

function GitHubIcon() {
	return (
		<svg className='eco-scatter-icon' viewBox='0 0 16 16' aria-hidden='true'>
			<path
				fill='currentColor'
				d='M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8'
			/>
		</svg>
	)
}

function EmailIcon() {
	return (
		<svg className='eco-scatter-icon' viewBox='0 0 16 16' aria-hidden='true'>
			<path
				fill='currentColor'
				d='M1.75 2A1.75 1.75 0 0 0 0 3.75v8.5C0 13.216.784 14 1.75 14h12.5A1.75 1.75 0 0 0 16 12.25v-8.5A1.75 1.75 0 0 0 14.25 2ZM1.5 3.75a.25.25 0 0 1 .25-.25h12.5a.25.25 0 0 1 .25.25v.817l-6.5 4.333L1.5 4.567Zm0 2.236 5.97 3.98a.75.75 0 0 0 .84 0l5.97-3.98v6.034a.25.25 0 0 1-.25.25H1.75a.25.25 0 0 1-.25-.25Z'
			/>
		</svg>
	)
}

export default function EcosystemHome({ onPerchLeavesChange, onUnfoldDone }: EcosystemHomeProps) {
	const router = useRouter()
	const { siteContent } = useConfigStore()
	const username = siteContent.meta.username || 'Lila'
	const showLines = siteContent.showNutrientLines ?? true
	const avatarUrl = siteContent.avatarUrl || ''
	const stagePos = useCallback(
		(x: number, y: number) => (showLines ? { x, y } : flowerClusterPos(x, y)),
		[showLines]
	)
	const stageRef = useRef<HTMLElement>(null)
	const leafEls = useRef(new Map<string, HTMLElement>())

	const [posts, setPosts] = useState<BlogIndexItem[]>([])
	const [active, setActive] = useState('lab')
	const [mounted, setMounted] = useState(false)
	const [unfolded, setUnfolded] = useState(false)
	const [now, setNow] = useState<Date | null>(null)
	const [greeting, setGreeting] = useState('')
	const [navPreview, setNavPreview] = useState<NavPreview>({})
	const [spawned, setSpawned] = useState<SpawnedLeaf[]>([])

	const githubUrl = siteContent.socialButtons?.find(b => b.type === 'github')?.value || ''
	const emailValue = siteContent.socialButtons?.find(b => b.type === 'email')?.value || ''
	const emailHref = emailValue.includes('@') ? `mailto:${emailValue}` : emailValue

	const [reducedMotion, setReducedMotion] = useState(false)

	useEffect(() => {
		setMounted(true)
		setNow(new Date())
		setGreeting(getGreeting())
		setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
		const timer = setInterval(() => setNow(new Date()), 1000)
		return () => clearInterval(timer)
	}, [])

	useEffect(() => {
		if (!mounted) return
		if (reducedMotion) {
			setUnfolded(true)
			onUnfoldDone?.()
			return
		}
		const t = window.setTimeout(() => {
			setUnfolded(true)
			onUnfoldDone?.()
		}, unfoldDoneMs())
		return () => window.clearTimeout(t)
	}, [mounted, reducedMotion, onUnfoldDone])

	useEffect(() => {
		if (!mounted) return
		setNavPreview({
			blog: pickRandom(posts),
			projects: pickRandom(projectsSeed),
			share: pickRandom(sharesSeed),
		})
	}, [mounted, posts])

	useEffect(() => {
		let cancelled = false
		fetch('/blogs/index.json', { cache: 'no-store' })
			.then(r => (r.ok ? r.json() : []))
			.then((blogData: BlogIndexItem[]) => {
				if (cancelled) return
				const blogList = Array.isArray(blogData)
					? blogData.filter(item => item && !item.hidden).sort((a, b) => (b.date || '').localeCompare(a.date || ''))
					: []
				setPosts(blogList)
			})
			.catch(() => {
				if (!cancelled) setPosts([])
			})
		return () => {
			cancelled = true
		}
	}, [])

	const setLeafRef = useCallback((id: string, el: HTMLElement | null) => {
		if (el) leafEls.current.set(id, el)
		else leafEls.current.delete(id)
	}, [])

	const publishPerchLeaves = useCallback(() => {
		if (!onPerchLeavesChange) return
		const stage = document.querySelector('.ecosystem-stage')
		if (!(stage instanceof HTMLElement)) return
		const stageRect = stage.getBoundingClientRect()
		const edgeList = buildEdges(spawned)
		const pos = new Map<string, { x: number; y: number }>()
		pos.set('lab', LAB_POS)
		for (const s of FIXED_SLOTS) pos.set(s.id, { x: s.x, y: s.y })
		for (const s of ARTICLE_SLOTS) pos.set(s.id, { x: s.x, y: s.y })
		for (const s of spawned) pos.set(s.id, { x: s.x, y: s.y })

		const leaves: PerchLeaf[] = []
		const push = (id: string, size: SpawnedLeaf['size'] | FixedSlot['size']) => {
			if (id === 'lab') return
			const el = leafEls.current.get(id)
			if (!el) return
			const rect = el.getBoundingClientRect()
			const center = {
				x: rect.left + rect.width / 2,
				y: rect.top + rect.height / 2
			}
			const radiusPx = Math.max(rect.width, rect.height) / 2
			const perch = computeLeafPerchPoint(id, center, radiusPx, stageRect, edgeList, pos)
			leaves.push({
				id,
				x: center.x,
				y: center.y,
				radiusPx,
				tier: perchTierForSize(size),
				perchX: perch.x,
				perchY: perch.y
			})
		}
		for (const s of FIXED_SLOTS) push(s.id, s.size)
		for (const s of ARTICLE_SLOTS) push(s.id, s.size)
		for (const s of spawned) push(s.id, s.size)
		onPerchLeavesChange(leaves)
	}, [onPerchLeavesChange, spawned])

	useEffect(() => {
		if (!unfolded) return
		publishPerchLeaves()
		const onResize = () => publishPerchLeaves()
		window.addEventListener('resize', onResize)
		return () => window.removeEventListener('resize', onResize)
	}, [unfolded, publishPerchLeaves, spawned])

	const positionMap = useMemo(() => {
		const map = new Map<string, { x: number; y: number }>()
		map.set(HUB.id, HUB)
		map.set('lab', LAB_POS)
		for (const slot of FIXED_SLOTS) map.set(slot.id, { x: slot.x, y: slot.y })
		for (const slot of ARTICLE_SLOTS) map.set(slot.id, { x: slot.x, y: slot.y })
		for (const leaf of spawned) map.set(leaf.id, { x: leaf.x, y: leaf.y })
		return map
	}, [spawned])

	const edges = useMemo(() => buildEdges(spawned), [spawned])

	const spawnFrom = useCallback(
		(parentId: string) => {
			const total = FIXED_SLOTS.length + ARTICLE_SLOTS.length + spawned.length + 1
			if (total >= MAX_LEAVES) {
				toast('舞台已满，暂时长不出新叶片')
				return
			}

			const parentPos = positionMap.get(parentId)
			if (!parentPos) return

			const existing = getAllLeafNodes(spawned)
			const spawnSize = pickSpawnSize()
			const pos = findSpawnPosition(parentPos, spawnSize, existing, HUB)
			if (!pos) {
				toast('空间不足，暂时长不出新叶片')
				return
			}

			const tones: SpawnedLeaf['tone'][] = ['mint', 'soft', 'sage', 'aqua', 'pale']
			const id = `spawn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

			setSpawned(prev => [
				...prev,
				{
					id,
					parentId,
					linkIds: [],
					x: pos.x,
					y: pos.y,
					size: spawnSize,
					tone: pickRandom(tones) ?? 'pale',
				},
			])
		},
		[positionMap, spawned]
	)

	const leafUnfoldClass = (depth: number) => {
		if (reducedMotion || unfolded) return 'is-unfolded'
		return `eco-unfold eco-unfold-d${depth}`
	}

	const allowFloat = reducedMotion || unfolded

	const leafStyle = (x: number, y: number, depth: number): CSSProperties => {
		const p = stagePos(x, y)
		return { left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${leafAppearDelay(depth)}ms` }
	}

	const renderNavLeaf = (slot: FixedSlot) => (
		<button
			key={slot.id}
			ref={el => setLeafRef(slot.id, el)}
			type='button'
			className={leafClasses(slot, active, `eco-node-nav-only ${leafUnfoldClass(slot.depth)}`, allowFloat)}
			style={leafStyle(slot.x, slot.y, slot.depth)}
			onClick={() => {
				setActive(slot.id)
				if (slot.navHref) router.push(slot.navHref)
			}}>
			<span className='eco-node-label'>{slot.navLabel}</span>
		</button>
	)

	const handlePreviewNavigate = (navKey: FixedSlot['navKey']) => {
		if (navKey === 'blog' && navPreview.blog?.slug) {
			router.push(`/blog/${navPreview.blog.slug}`)
			return
		}
		if (navKey === 'projects' && navPreview.projects?.url) {
			window.open(navPreview.projects.url, '_blank', 'noopener,noreferrer')
			return
		}
		if (navKey === 'share' && navPreview.share?.url) {
			window.open(navPreview.share.url, '_blank', 'noopener,noreferrer')
		}
	}

	const renderPreviewLeaf = (slot: FixedSlot) => {
		const navKey = navKeyForEmpty(slot)
		const title =
			navKey === 'blog'
				? navPreview.blog?.title
				: navKey === 'projects'
					? navPreview.projects?.name
					: navKey === 'share'
						? navPreview.share?.name
						: undefined

		return (
			<button
				key={slot.id}
				ref={el => setLeafRef(slot.id, el)}
				type='button'
				className={leafClasses(slot, active, leafUnfoldClass(slot.depth), allowFloat)}
				style={leafStyle(slot.x, slot.y, slot.depth)}
				disabled={!mounted || !title}
				onClick={() => {
					setActive(slot.id)
					handlePreviewNavigate(navKey)
				}}>
				<span className='eco-node-label'>{!mounted ? '…' : title ? truncateTitle(title, 8) : '暂无内容'}</span>
			</button>
		)
	}

	const renderBlankLeaf = (slot: FixedSlot | SpawnedLeaf, depth = 3) => {
		const id = slot.id
		return (
			<button
				key={id}
				ref={el => setLeafRef(id, el)}
				type='button'
				className={leafClasses(slot, active, `eco-node-blank eco-node-silent ${leafUnfoldClass(depth)}`, allowFloat)}
				style={leafStyle(slot.x, slot.y, depth)}
				onClick={() => {
					setActive(id)
					spawnFrom(id)
				}}
				aria-label='萌芽新叶片'
			/>
		)
	}

	const renderNavEmptyLeaf = (slot: FixedSlot) => {
		const navKey = navKeyForEmpty(slot)
		if (navKey === 'about') return renderBlankLeaf(slot, 2)
		return renderPreviewLeaf(slot)
	}

	return (
		<main className='ecosystem-page'>
			<section
				ref={stageRef}
				className={clsx('ecosystem-stage', !showLines && 'is-flower-cluster')}
				aria-label='Ecosystem Lab network'
				style={
					{
						['--eco-leaf-in-ms']: `${LEAF_IN_MS}ms`,
					} as CSSProperties
				}>
				{showLines && (
					<svg className='nutrient-network' viewBox='0 0 1000 588' preserveAspectRatio='none' aria-hidden='true'>
						<defs>
							<linearGradient id='nutrientStroke' x1='0' x2='1'>
								<stop stopColor='#74d7bd' stopOpacity='.08' />
								<stop offset='.5' stopColor='#75d7bc' stopOpacity='.55' />
								<stop offset='1' stopColor='#74d7bd' stopOpacity='.08' />
							</linearGradient>
							<filter id='flowGlow'>
								<feGaussianBlur stdDeviation='4' />
							</filter>
						</defs>
						<g className='network-paths'>
							{edges.map(e => (
								<path
									key={e.id}
									id={e.id}
									d={e.d}
									className={clsx('eco-edge-in', `eco-branch--${e.tier}`)}
									style={
										{
											['--edge-o']: e.kind === 'shoot' ? 0.48 : 0.88,
											animationDelay: e.dyn || unfolded || reducedMotion ? '0ms' : `${leafAppearDelay(e.depth)}ms`,
										} as CSSProperties
									}
								/>
							))}
						</g>
						{!reducedMotion && unfolded && (
							<g className='flow-particles'>
								{edges
									.filter(e => e.kind === 'to')
									.map((e, i) => (
										<circle key={e.id} className='flow-dot' cx='-40' cy='-40' r='4'>
											<animateMotion dur={`${3.6 + (i % 5) * 0.45}s`} begin={`${(i % 4) * 0.5}s`} repeatCount='indefinite'>
												<mpath href={`#${e.id}`} />
											</animateMotion>
										</circle>
									))}
							</g>
						)}
					</svg>
				)}
				{FIXED_SLOTS.filter(s => s.kind === 'nav').map(renderNavLeaf)}
				{FIXED_SLOTS.filter(s => s.kind === 'nav-empty').map(renderNavEmptyLeaf)}

				{FIXED_SLOTS.filter(s => s.kind === 'time').map(slot => (
					<div
						key={slot.id}
						ref={el => setLeafRef(slot.id, el)}
						className={leafClasses(slot, active, `eco-node-static eco-node-scatter eco-node-clock ${leafUnfoldClass(slot.depth)}`, allowFloat)}
						style={leafStyle(slot.x, slot.y, slot.depth)}>
						<span className='eco-clock-digits' suppressHydrationWarning>
							{now ? (
								<>
									{String(now.getHours()).padStart(2, '0')}
									<span className='eco-clock-colon'>:</span>
									{String(now.getMinutes()).padStart(2, '0')}
									<span className='eco-clock-colon'>:</span>
									{String(now.getSeconds()).padStart(2, '0')}
								</>
							) : (
								'--:--:--'
							)}
						</span>
					</div>
				))}

				{FIXED_SLOTS.filter(s => s.kind === 'date').map(slot => (
					<div
						key={slot.id}
						ref={el => setLeafRef(slot.id, el)}
						className={leafClasses(slot, active, `eco-node-static eco-node-scatter eco-node-clock ${leafUnfoldClass(slot.depth)}`, allowFloat)}
						style={leafStyle(slot.x, slot.y, slot.depth)}>
						<span className='eco-clock-digits' suppressHydrationWarning>
							{now ? formatDateLabel(now) : '----.--.--\n周-'}
						</span>
					</div>
				))}

				{FIXED_SLOTS.filter(s => s.kind === 'github').map(slot => (
					<button
						key={slot.id}
						ref={el => setLeafRef(slot.id, el)}
						type='button'
						className={leafClasses(slot, active, `eco-node-scatter eco-node-scatter-row ${leafUnfoldClass(slot.depth)}`, allowFloat)}
						style={leafStyle(slot.x, slot.y, slot.depth)}
						disabled={!githubUrl}
						onClick={() => githubUrl && window.open(githubUrl, '_blank', 'noopener,noreferrer')}>
						<GitHubIcon />
						<span className='eco-node-label'>GitHub</span>
					</button>
				))}

				{FIXED_SLOTS.filter(s => s.kind === 'email').map(slot => (
					<button
						key={slot.id}
						ref={el => setLeafRef(slot.id, el)}
						type='button'
						className={leafClasses(slot, active, `eco-node-scatter eco-node-scatter-row ${leafUnfoldClass(slot.depth)}`, allowFloat)}
						style={leafStyle(slot.x, slot.y, slot.depth)}
						disabled={!emailHref}
						onClick={async () => {
							if (!emailValue) return
							try {
								await navigator.clipboard.writeText(emailValue)
								toast.success('邮箱已复制到剪贴板')
							} catch {
								toast.error('复制失败')
							}
						}}>
						<EmailIcon />
						<span className='eco-node-label'>邮箱</span>
					</button>
				))}

				{ARTICLE_SLOTS.map(slot => renderBlankLeaf(slot, 3))}
				{spawned.map(leaf => renderBlankLeaf(leaf, 3))}

				<button
					type='button'
					ref={el => setLeafRef('lab', el)}
					className={clsx(
						'eco-node lab-core eco-shape-core',
						leafUnfoldClass(0),
						allowFloat && 'is-breathing',
						active === 'lab' && 'is-active'
					)}
					style={{ animationDelay: `${leafAppearDelay(0)}ms` }}
					onClick={() => {
						setActive('lab')
						router.push('/about')
					}}>
					<div className={clsx('eco-core-stack', avatarUrl && 'has-avatar')}>
						{avatarUrl ? (
							// eslint-disable-next-line @next/next/no-img-element
							<img src={avatarUrl} alt='' className='eco-core-avatar' />
						) : null}
						<h1 className='eco-core-greeting font-averia' suppressHydrationWarning>
							{mounted ? greeting : 'Hello'}
							<br />
							I&apos;m <span className='text-linear'>{username}</span>
							<br />
							Nice to meet you!
						</h1>
					</div>
				</button>
			</section>
		</main>
	)
}
