'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Bookmark, Share2 } from 'lucide-react'

type DetailTopChromeProps = {
	title?: string
}

export function DetailTopChrome({ title }: DetailTopChromeProps) {
	const router = useRouter()

	const share = async () => {
		try {
			if (navigator.share) {
				await navigator.share({ title: title || document.title, url: window.location.href })
			} else {
				await navigator.clipboard.writeText(window.location.href)
			}
		} catch {
			/* user cancelled */
		}
	}

	return (
		<header className='detail-top-chrome'>
			<button type='button' className='detail-top-chrome__back' onClick={() => router.push('/blog')}>
				<ArrowLeft size={16} />
				<span>Back to Hub</span>
			</button>
			<div className='detail-top-chrome__actions'>
				<button type='button' className='detail-top-chrome__icon' aria-label='Share' onClick={share}>
					<Share2 size={16} />
				</button>
				<Link href='/blog' className='detail-top-chrome__icon' aria-label='Back to list'>
					<Bookmark size={16} />
				</Link>
			</div>
		</header>
	)
}
