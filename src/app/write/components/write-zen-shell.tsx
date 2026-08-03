'use client'

import { PropsWithChildren, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/** One-screen shell: keep control proportions; uniform scale when over viewport. */
export function WriteZenShell({ children, className }: PropsWithChildren<{ className?: string }>) {
	const shellRef = useRef<HTMLDivElement>(null)
	const [scale, setScale] = useState(1)

	useEffect(() => {
		const shell = shellRef.current
		if (!shell) return

		const fit = () => {
			const designW = shell.offsetWidth || 1200
			const designH = shell.offsetHeight || 860
			const availW = Math.max(280, window.innerWidth - 16)
			const availH = Math.max(280, window.innerHeight - 12)
			const next = Math.min(1, availW / designW, availH / designH)
			const rounded = Math.max(0.55, Math.round(next * 1000) / 1000)
			setScale(prev => (Math.abs(prev - rounded) < 0.001 ? prev : rounded))
		}

		fit()
		window.addEventListener('resize', fit)
		return () => window.removeEventListener('resize', fit)
	}, [])

	return (
		<div className='write-zen-shell-frame'>
			<div
				ref={shellRef}
				className={cn('write-zen-shell', className)}
				style={{ ['--write-shell-scale' as string]: String(scale) }}>
				{children}
			</div>
		</div>
	)
}
