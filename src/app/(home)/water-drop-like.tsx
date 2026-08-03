'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { useRouter } from 'next/navigation'
import clsx from 'clsx'
import { OVERLAY_MARGIN as MARGIN, WATER_DROP_SIZE as DROP_SIZE } from './overlay-constants'

type WaterDropLikeProps = {
	visible?: boolean
}

export default function WaterDropLike({ visible = false }: WaterDropLikeProps) {
	const router = useRouter()
	const [position, setPosition] = useState<{ x: number; y: number } | null>(null)
	const [dragging, setDragging] = useState(false)
	const dragMoved = useRef(false)
	const dragOffset = useRef({ x: 0, y: 0 })
	const userMoved = useRef(false)

	useEffect(() => {
		const placeDefault = () => {
			if (userMoved.current) return
			const stage = document.querySelector('.ecosystem-stage')
			if (!(stage instanceof HTMLElement)) {
				setPosition({
					x: DROP_SIZE / 2 + MARGIN,
					y: window.innerHeight - DROP_SIZE / 2 - MARGIN,
				})
				return
			}
			const rect = stage.getBoundingClientRect()
			setPosition({
				x: rect.left + DROP_SIZE / 2 + MARGIN,
				y: rect.bottom - DROP_SIZE / 2 - MARGIN,
			})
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
		const maxX = window.innerWidth - DROP_SIZE / 2 - MARGIN
		const maxY = window.innerHeight - DROP_SIZE / 2 - MARGIN
		const min = DROP_SIZE / 2 + MARGIN
		return {
			x: Math.min(maxX, Math.max(min, x)),
			y: Math.min(maxY, Math.max(min, y)),
		}
	}, [])

	if (!position) return null

	return (
		<button
			type='button'
			className={clsx('water-drop', visible && 'is-visible', dragging && 'is-dragging')}
			style={{ left: position.x, top: position.y }}
			aria-label='去写作'
			aria-hidden={!visible}
			tabIndex={visible ? 0 : -1}
			onPointerDown={event => {
				dragMoved.current = false
				dragOffset.current = {
					x: event.clientX - position.x,
					y: event.clientY - position.y,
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
				if (!wasDrag) router.push('/write')
			}}
			onPointerCancel={() => setDragging(false)}>
			<svg viewBox='0 0 70 96' aria-hidden='true'>
				<path d='M35 8 C29 22 12 42 12 60 C12 76 22 88 35 88 C48 88 58 76 58 60 C58 42 41 22 35 8 Z' />
				<path className='drop-glint' d='M25 60 C25 51 29 43 34 37' />
			</svg>
		</button>
	)
}
