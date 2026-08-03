'use client'

import { useState } from 'react'

import { type LogoItem } from './components/logo-upload-dialog'
import { ShareCard, type Share } from './components/share-card'
import { cn } from '@/lib/utils'

interface GridViewProps {
	shares: Share[]
	isEditMode?: boolean
	onUpdate?: (share: Share, oldShare: Share, logoItem?: LogoItem) => void
	onDelete?: (share: Share) => void
}

export default function GridView({ shares, isEditMode = false, onUpdate, onDelete }: GridViewProps) {
	const [searchTerm, setSearchTerm] = useState('')
	const [selectedTag, setSelectedTag] = useState<string>('all')

	const allTags = Array.from(new Set(shares.flatMap(share => share.tags)))

	const filteredShares = shares.filter(share => {
		const matchesSearch = share.name.toLowerCase().includes(searchTerm.toLowerCase()) || share.description.toLowerCase().includes(searchTerm.toLowerCase())
		const matchesTag = selectedTag === 'all' || share.tags.includes(selectedTag)
		return matchesSearch && matchesTag
	})

	return (
		<div className='mx-auto w-full'>
			<div className='hold-toolbar mb-8 space-y-3'>
				<input
					type='text'
					placeholder='搜索资源...'
					value={searchTerm}
					onChange={e => setSearchTerm(e.target.value)}
					className='hold-toolbar__search mx-auto block w-full max-w-md'
				/>

				<div className='flex flex-wrap justify-center gap-2'>
					<button
						type='button'
						onClick={() => setSelectedTag('all')}
						className={cn('hold-toolbar__chip', selectedTag === 'all' && 'is-active')}>
						全部
					</button>
					{allTags.map(tag => (
						<button
							type='button'
							key={tag}
							onClick={() => setSelectedTag(tag)}
							className={cn('hold-toolbar__chip', selectedTag === tag && 'is-active')}>
							{tag}
						</button>
					))}
				</div>
			</div>

			<div className='grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3'>
				{filteredShares.map(share => (
					<ShareCard key={share.url} share={share} isEditMode={isEditMode} onUpdate={onUpdate} onDelete={() => onDelete?.(share)} />
				))}
			</div>

			{filteredShares.length === 0 && (
				<div className='text-secondary mt-12 text-center text-sm'>
					<p>没有找到相关资源</p>
				</div>
			)}
		</div>
	)
}
