'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useWriteStore } from './stores/write-store'
import { usePreviewStore } from './stores/preview-store'
import { WriteEditor } from './components/editor'
import { WriteSidebar } from './components/sidebar'
import { WriteActions } from './components/actions'
import { WritePreview } from './components/preview'
import { WriteZenShell } from './components/write-zen-shell'
import { DEFAULT_BIRD_AVATAR } from '@/lib/brand-assets'
import { useEffect } from 'react'

export default function WritePage() {
	const { form, cover, reset } = useWriteStore()
	useEffect(() => reset(), [])
	const { isPreview, closePreview } = usePreviewStore()

	const coverPreviewUrl = cover ? (cover.type === 'url' ? cover.url : cover.previewUrl) : null

	return isPreview ? (
		<WritePreview form={form} coverPreviewUrl={coverPreviewUrl} onClose={closePreview} />
	) : (
		<div className='write-page'>
			<WriteZenShell>
				<header className='write-zen-header'>
					<Link href='/blog' className='write-zen-brand' title='Back to Archives'>
						<span className='write-zen-brand__avatar'>
							<Image src={DEFAULT_BIRD_AVATAR} alt='' width={48} height={48} />
						</span>
						<span className='write-zen-brand__name'>Lila</span>
					</Link>
					<WriteActions />
				</header>
				<div className='write-layout'>
					<div className='write-layout__editor min-w-0'>
						<WriteEditor />
					</div>
					<aside className='write-meta-rail' aria-label='Metadata'>
						<WriteSidebar />
					</aside>
				</div>
			</WriteZenShell>
		</div>
	)
}
