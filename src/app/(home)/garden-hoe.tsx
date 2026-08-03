'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import clsx from 'clsx'
import { useConfigStore } from './stores/config-store'
import { LAB_POS } from './ecosystem-leaf-utils'
import { OVERLAY_MARGIN as MARGIN, WATER_DROP_SIZE as HOE_WIDTH } from './overlay-constants'

const HOE_HEIGHT = HOE_WIDTH * (190 / 90)
/** Gap between water-drop and hoe centers beyond their radii (diameter + GAP). */
const HOE_DROP_GAP = 12
/** SVG blade centroid points roughly 110° from the viewBox center at zero rotation. */
const BLADE_REST_ANGLE = 110
/** Keep the handle near vertical while still leaning toward the lab. */
const MAX_LEAN_DEG = 20

function defaultHoeBesideDrop(stageLeft: number, stageBottom: number) {
	const dropX = stageLeft + HOE_WIDTH / 2 + MARGIN
	const dropY = stageBottom - HOE_WIDTH / 2 - MARGIN
	return {
		x: dropX + HOE_WIDTH + HOE_DROP_GAP,
		y: dropY
	}
}

function normalizeDeltaDeg(degrees: number) {
	const wrapped = ((((degrees + 180) % 360) + 360) % 360) - 180
	return wrapped === -180 ? 180 : wrapped
}

type GardenHoeProps = {
	visible?: boolean
}

export default function GardenHoe({ visible = false }: GardenHoeProps) {
	const { setConfigDialogOpen } = useConfigStore()
	const [position, setPosition] = useState<{ x: number; y: number } | null>(null)
	const [labCenter, setLabCenter] = useState<{ x: number; y: number } | null>(null)
	const [dragging, setDragging] = useState(false)
	const dragMoved = useRef(false)
	const dragOffset = useRef({ x: 0, y: 0 })
	const userMoved = useRef(false)

	useEffect(() => {
		const placeDefault = () => {
			const stage = document.querySelector('.ecosystem-stage')
			if (!(stage instanceof HTMLElement)) {
				setLabCenter({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
				if (!userMoved.current) {
					setPosition(defaultHoeBesideDrop(0, window.innerHeight))
				}
				return
			}
			const rect = stage.getBoundingClientRect()
			setLabCenter({
				x: rect.left + (LAB_POS.x / 100) * rect.width,
				y: rect.top + (LAB_POS.y / 100) * rect.height
			})
			if (!userMoved.current) {
				setPosition(defaultHoeBesideDrop(rect.left, rect.bottom))
			}
		}
		placeDefault()
		window.addEventListener('resize', placeDefault)
		const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(placeDefault) : null
		const stage = document.querySelector('.ecosystem-stage')
		if (stage && ro) ro.observe(stage)
		return () => {
			window.removeEventListener('resize', placeDefault)
			ro?.disconnect()
		}
	}, [])

	const clampPosition = useCallback((x: number, y: number) => {
		const minX = HOE_WIDTH / 2 + MARGIN
		const minY = HOE_HEIGHT / 2 + MARGIN
		const maxX = window.innerWidth - minX
		const maxY = window.innerHeight - minY
		return {
			x: Math.min(maxX, Math.max(minX, x)),
			y: Math.min(maxY, Math.max(minY, y))
		}
	}, [])

	if (!position) return null
	const angleToLab = labCenter ? (Math.atan2(labCenter.y - position.y, labCenter.x - position.x) * 180) / Math.PI : BLADE_REST_ANGLE
	const lean = Math.max(-MAX_LEAN_DEG, Math.min(MAX_LEAN_DEG, normalizeDeltaDeg(angleToLab - BLADE_REST_ANGLE)))
	const rotation = `${lean}deg`

	return (
		<button
			type='button'
			className={clsx('garden-hoe', visible && 'is-visible', dragging && 'is-dragging')}
			style={
				{
					left: position.x,
					top: position.y,
					'--hoe-rotation': rotation
				} as CSSProperties
			}
			aria-label='打开站点配置'
			aria-hidden={!visible}
			tabIndex={visible ? 0 : -1}
			onPointerDown={event => {
				dragMoved.current = false
				dragOffset.current = {
					x: event.clientX - position.x,
					y: event.clientY - position.y
				}
				event.currentTarget.setPointerCapture(event.pointerId)
				setDragging(true)
			}}
			onPointerMove={(event: ReactPointerEvent<HTMLButtonElement>) => {
				if (!dragging) return
				dragMoved.current = true
				userMoved.current = true
				setPosition(clampPosition(event.clientX - dragOffset.current.x, event.clientY - dragOffset.current.y))
			}}
			onPointerUp={() => {
				const wasDrag = dragMoved.current
				setDragging(false)
				if (!wasDrag) setConfigDialogOpen(true)
			}}
			onPointerCancel={() => setDragging(false)}>
			<svg viewBox='0 0 90 190' aria-hidden='true'>
				<defs>
					<linearGradient id='hoeWoodTone' x1='0' y1='0' x2='1' y2='1'>
						<stop stopColor='#c99562' />
						<stop offset='1' stopColor='#a76f4a' />
					</linearGradient>
					<linearGradient id='hoeBladeTone' x1='0' y1='0' x2='1' y2='1'>
						<stop stopColor='#8db9a4' />
						<stop offset='1' stopColor='#5e9386' />
					</linearGradient>
				</defs>
				<path className='hoe-handle' d='M56 12 L23 142' />
				<path className='hoe-grip' d='M51 12 C53 3 64 3 66 11 L68 18 L49 23 Z' />
				<path className='hoe-head' d='M15 137 C27 136 39 139 48 147 L45 163 C31 159 18 153 8 145 Z' />
			</svg>
		</button>
	)
}
