'use client'

import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { useSiteLike } from './use-site-like'
import { stageIconSizePx, SUN_POS } from './ecosystem-leaf-utils'

type SunLikeProps = {
	visible?: boolean
}

export default function SunLike({ visible = false }: SunLikeProps) {
	const { count, liked, handleLike } = useSiteLike('home')
	const [sunSpinning, setSunSpinning] = useState(false)
	const [pos, setPos] = useState<{ x: number; y: number; size: number } | null>(null)

	useEffect(() => {
		const place = () => {
			const stage = document.querySelector('.ecosystem-stage')
			if (!(stage instanceof HTMLElement)) return
			const rect = stage.getBoundingClientRect()
			setPos({
				x: rect.left + (SUN_POS.x / 100) * rect.width,
				y: rect.top + (SUN_POS.y / 100) * rect.height,
				size: stageIconSizePx(rect),
			})
		}
		place()
		window.addEventListener('resize', place)
		const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(place) : null
		const stage = document.querySelector('.ecosystem-stage')
		if (stage && ro) ro.observe(stage)
		return () => {
			window.removeEventListener('resize', place)
			ro?.disconnect()
		}
	}, [])

	if (!pos) return null

	return (
		<button
			type='button'
			className={clsx('sun-like', visible && 'is-visible')}
			style={{ left: pos.x, top: pos.y, width: pos.size, height: pos.size }}
			onClick={() => {
				setSunSpinning(false)
				requestAnimationFrame(() => setSunSpinning(true))
				void handleLike()
			}}
			aria-label='点赞'
			aria-hidden={!visible}
			tabIndex={visible ? 0 : -1}>
			{typeof count === 'number' && (
				<span className={clsx('sun-like-count', liked && 'is-liked')}>{count}</span>
			)}
			<span
				className={clsx('sun-like-spin', sunSpinning && 'is-spinning')}
				onAnimationEnd={() => setSunSpinning(false)}>
				<svg className='sketch-sun' viewBox='0 0 120 120' role='img' aria-label='手绘太阳'>
					<g className='sun-rays' fill='none' strokeLinecap='round'>
						<path d='M60 14 L60 28' />
						<path d='M83 20 L76 32' />
						<path d='M100 37 L88 44' />
						<path d='M106 60 L92 60' />
						<path d='M100 83 L88 76' />
						<path d='M83 100 L76 88' />
						<path d='M60 106 L60 92' />
						<path d='M37 100 L44 88' />
						<path d='M20 83 L32 76' />
						<path d='M14 60 L28 60' />
						<path d='M20 37 L32 44' />
						<path d='M37 20 L44 32' />
					</g>
					<path
						className='sun-swirl'
						d='M61 88 C80 88 91 75 91 59 C91 41 78 28 60 28 C41 28 28 41 28 60 C28 77 41 89 58 89 C72 89 81 80 81 67 C81 54 71 44 58 44 C46 44 37 52 37 64 C37 74 45 80 54 80 C62 80 68 75 68 68 C68 61 63 57 58 57 C53 57 49 60 49 65'
					/>
				</svg>
			</span>
		</button>
	)
}
