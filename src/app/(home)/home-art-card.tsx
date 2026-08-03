'use client'

import { useEffect, useState } from 'react'
import { useConfigStore } from './stores/config-store'

const ROTATE_MS = 4500

export default function HomeArtCard() {
	const { siteContent } = useConfigStore()
	const enabled = siteContent.enableHomeArtCard ?? false
	const images = (siteContent.artImages ?? []).filter(img => img.url)
	const [index, setIndex] = useState(0)
	const [open, setOpen] = useState(false)

	useEffect(() => {
		if (!enabled || images.length < 2) return
		const id = window.setInterval(() => {
			setIndex(i => (i + 1) % images.length)
		}, ROTATE_MS)
		return () => window.clearInterval(id)
	}, [enabled, images.length])

	useEffect(() => {
		setIndex(0)
	}, [images.length, enabled])

	if (!enabled || images.length === 0) return null

	const current = images[index % images.length]

	return (
		<>
			<button type='button' className='home-art-card' onClick={() => setOpen(true)} aria-label='首页图片'>
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img src={current.url} alt='' className='home-art-card__img' />
				<span className='home-art-card__caption'>Gallery</span>
			</button>
			{open && (
				<button type='button' className='home-art-lightbox' onClick={() => setOpen(false)} aria-label='关闭预览'>
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img src={current.url} alt='' className='home-art-lightbox__img' />
				</button>
			)}
		</>
	)
}
