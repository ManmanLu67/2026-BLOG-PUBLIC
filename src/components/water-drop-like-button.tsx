'use client'

import { motion } from 'motion/react'
import clsx from 'clsx'
import { useSiteLike } from '@/app/(home)/use-site-like'

type WaterDropLikeButtonProps = {
	slug?: string
	delay?: number
	className?: string
}

/** Inline water-drop like control (homepage visual, no drag / no /write nav). */
export function WaterDropLikeButton({ slug = 'open-source', delay = 0, className }: WaterDropLikeButtonProps) {
	const { count, liked, handleLike } = useSiteLike(slug)

	return (
		<motion.button
			type='button'
			initial={{ opacity: 0, scale: 0.6 }}
			animate={{ opacity: 1, scale: 1 }}
			transition={{ delay: delay / 1000 }}
			whileHover={{ scale: 1.05 }}
			whileTap={{ scale: 0.95 }}
			className={clsx('water-drop-like-btn', className)}
			aria-label='点赞'
			onClick={() => void handleLike()}>
			{typeof count === 'number' && (
				<span className={clsx('water-drop-count', liked && 'is-liked')}>{count}</span>
			)}
			<svg viewBox='0 0 70 96' aria-hidden='true'>
				<path d='M35 8 C29 22 12 42 12 60 C12 76 22 88 35 88 C48 88 58 76 58 60 C58 42 41 22 35 8 Z' />
				<path className='drop-glint' d='M25 60 C25 51 29 43 34 37' />
			</svg>
		</motion.button>
	)
}
