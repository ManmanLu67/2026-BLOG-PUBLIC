'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X } from 'lucide-react'
import { FixedSiteRail } from '@/components/site-nav/fixed-site-rail'
import type { SiteNavId } from '@/components/site-nav/nav-items'
import { cn } from '@/lib/utils'

type PageWithRailProps = {
	title: string
	children: ReactNode
	className?: string
	forceActive?: SiteNavId
	/** @deprecated Blog now uses FixedSiteRail; ignored. */
	variant?: 'fixed' | 'blog'
}

export function PageWithRail({ title, children, className, forceActive }: PageWithRailProps) {
	const [open, setOpen] = useState(false)
	const [mounted, setMounted] = useState(false)

	useEffect(() => setMounted(true), [])

	useEffect(() => {
		if (!open) return
		const prev = document.body.style.overflow
		document.body.style.overflow = 'hidden'
		return () => {
			document.body.style.overflow = prev
		}
	}, [open])

	const close = () => setOpen(false)

	return (
		<div className={cn('fixed-rail-page', className)}>
			<div className='inner-shell__mobile-bar'>
				<button type='button' className='inner-shell__menu-btn' aria-label='打开导航' onClick={() => setOpen(true)}>
					<Menu size={18} />
				</button>
				<div className='inner-shell__mobile-title'>{title}</div>
			</div>

			<FixedSiteRail className='fixed-rail--desktop' forceActive={forceActive} />
			<div className='fixed-rail-page__main'>{children}</div>

			{mounted &&
				createPortal(
					<AnimatePresence>
						{open && (
							<>
								<motion.button
									type='button'
									key='bd'
									className='inner-shell__drawer-backdrop'
									aria-label='关闭导航'
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									onClick={close}
								/>
								<motion.div
									key='dr'
									className='inner-shell__drawer'
									role='dialog'
									aria-modal='true'
									initial={{ x: '-100%' }}
									animate={{ x: 0 }}
									exit={{ x: '-100%' }}
									transition={{ type: 'tween', duration: 0.22 }}>
									<div className='mb-3 flex justify-end'>
										<button type='button' className='inner-shell__menu-btn' aria-label='关闭' onClick={close}>
											<X size={18} />
										</button>
									</div>
									<FixedSiteRail onNavigate={close} forceActive={forceActive} />
								</motion.div>
							</>
						)}
					</AnimatePresence>,
					document.body
				)}
		</div>
	)
}
