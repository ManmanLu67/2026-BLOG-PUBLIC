'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import { useWriteStore } from '../stores/write-store'
import { usePreviewStore } from '../stores/preview-store'
import { useLoadBlog } from '../hooks/use-load-blog'
import { WriteEditor } from '../components/editor'
import { WriteSidebar } from '../components/sidebar'
import { WriteActions } from '../components/actions'
import { WritePreview } from '../components/preview'
import { WriteZenShell } from '../components/write-zen-shell'
import { DEFAULT_BIRD_AVATAR } from '@/lib/brand-assets'

export default function EditBlogPage() {
	const params = useParams() as { slug?: string }
	const slug = params?.slug || ''

	const { form, cover } = useWriteStore()
	const { isPreview, closePreview } = usePreviewStore()
	const { loading } = useLoadBlog(slug)

	const coverPreviewUrl = cover ? (cover.type === 'url' ? cover.url : cover.previewUrl) : null

	if (loading) {
		return (
			<div className='write-page'>
				<WriteZenShell className='grid place-items-center'>
					<p className='text-secondary text-sm'>加载中...</p>
				</WriteZenShell>
			</div>
		)
	}

	if (!slug) {
		return (
			<div className='write-page'>
				<WriteZenShell className='grid place-items-center'>
					<p className='text-sm text-red-500'>无效的博客 ID</p>
				</WriteZenShell>
			</div>
		)
	}

	return isPreview ? (
		<WritePreview form={form} coverPreviewUrl={coverPreviewUrl} onClose={closePreview} slug={slug} />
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
