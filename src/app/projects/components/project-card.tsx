'use client'

import { useState } from 'react'
import { motion } from 'motion/react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { useSize } from '@/hooks/use-size'
import ImageUploadDialog, { type ImageItem } from './image-upload-dialog'

export interface Project {
	name: string
	year: number
	description: string
	image: string
	url: string
	tags: string[]
	github?: string
	npm?: string
}

interface ProjectCardProps {
	project: Project
	isEditMode?: boolean
	onUpdate?: (project: Project, oldProject: Project, imageItem?: ImageItem) => void
	onDelete?: () => void
	/** Compact centered layout for floating portfolio nodes */
	floating?: boolean
	featured?: boolean
}

export function ProjectCard({ project, isEditMode = false, onUpdate, onDelete, floating = false, featured = false }: ProjectCardProps) {
	const [isEditing, setIsEditing] = useState(false)
	const { maxSM } = useSize()
	const [localProject, setLocalProject] = useState(project)
	const [showImageDialog, setShowImageDialog] = useState(false)
	const [imageItem, setImageItem] = useState<ImageItem | null>(null)

	const handleFieldChange = (field: keyof Project, value: any) => {
		const updated = { ...localProject, [field]: value }
		setLocalProject(updated)
		onUpdate?.(updated, project, imageItem || undefined)
	}

	const handleImageSubmit = (image: ImageItem) => {
		setImageItem(image)
		const imageUrl = image.type === 'url' ? image.url : image.previewUrl
		const updated = { ...localProject, image: imageUrl }
		setLocalProject(updated)
		onUpdate?.(updated, project, image)
	}

	const handleTagsChange = (tagsStr: string) => {
		const tags = tagsStr
			.split(',')
			.map(t => t.trim())
			.filter(t => t)
		handleFieldChange('tags', tags)
	}

	const handleCancel = () => {
		setLocalProject(project)
		setIsEditing(false)
		setImageItem(null)
	}

	const canEdit = isEditMode && isEditing
	const visibleTags = floating ? localProject.tags.slice(0, 3) : localProject.tags

	return (
		<motion.div
			initial={{ opacity: 0, scale: 0.9 }}
			{...(maxSM ? { animate: { opacity: 1, scale: 1 } } : { whileInView: { opacity: 1, scale: 1 } })}
			className={cn(
				'relative flex flex-col gap-3',
				floating ? 'h-full w-full items-center justify-center p-1 text-center' : 'inner-panel gap-4 p-4'
			)}>
			{isEditMode && (
				<div className={cn('absolute z-10 flex gap-2', floating ? 'top-0 right-0' : 'top-3 right-3')}>
					{isEditing ? (
						<>
							<button onClick={handleCancel} className='rounded-lg px-2 py-1.5 text-xs text-[var(--muted-ink)] transition-colors hover:text-[var(--ink)]'>
								取消
							</button>
							<button onClick={() => setIsEditing(false)} className='rounded-lg px-2 py-1.5 text-xs text-[var(--mint-deep)] transition-colors'>
								完成
							</button>
						</>
					) : (
						<>
							<button onClick={() => setIsEditing(true)} className='rounded-lg px-2 py-1.5 text-xs text-[var(--mint-deep)] transition-colors'>
								编辑
							</button>
							<button onClick={onDelete} className='rounded-lg px-2 py-1.5 text-xs text-red-400 transition-colors hover:text-red-600'>
								删除
							</button>
						</>
					)}
				</div>
			)}

			<div className={cn('flex gap-4', floating ? 'flex-col items-center' : 'items-start')}>
				<div className='group relative'>
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						src={localProject.image}
						alt={localProject.name}
						className={cn(
							'shrink-0 object-cover',
							floating
								? featured
									? 'h-20 w-20 rounded-[28%]'
									: 'h-14 w-14 rounded-[28%]'
								: 'h-16 w-16 rounded-xl',
							canEdit && 'cursor-pointer'
						)}
						onClick={() => canEdit && setShowImageDialog(true)}
					/>
					{canEdit && (
						<div
							className={cn(
								'pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100',
								floating ? 'rounded-[28%]' : 'rounded-xl'
							)}>
							<span className='text-xs text-white'>更换</span>
						</div>
					)}
				</div>
				<div className={cn('flex-1', floating && 'w-full')}>
					<div className={cn('flex items-center gap-2', floating && 'flex-col')}>
						<h3
							contentEditable={canEdit}
							suppressContentEditableWarning
							onBlur={e => handleFieldChange('name', e.currentTarget.textContent || '')}
							className={cn(
								'font-semibold text-[var(--ink)]',
								floating ? (featured ? 'text-xl' : 'text-base') : 'text-lg',
								canEdit && 'cursor-text focus:outline-none'
							)}>
							{localProject.name}
						</h3>
						{canEdit ? (
							<input
								type='number'
								value={localProject.year}
								onChange={e => handleFieldChange('year', parseInt(e.target.value) || 0)}
								className='text-secondary border-secondary/20 w-18 rounded border px-2 py-1 text-sm focus:outline-none'
							/>
						) : (
							<span className='text-secondary text-sm'>{localProject.year}</span>
						)}
					</div>
					<div className={cn('mt-2 flex flex-wrap gap-2', floating && 'justify-center')}>
						{canEdit ? (
							<input
								type='text'
								value={localProject.tags.join(', ')}
								onChange={e => handleTagsChange(e.target.value)}
								placeholder='标签，用逗号分隔'
								className='bg-secondary/10 border-secondary/20 w-full rounded-lg border px-2 py-1 text-xs focus:outline-none'
							/>
						) : (
							visibleTags.map(tag => (
								<span key={tag} className='write-tag'>
									{tag}
								</span>
							))
						)}
					</div>
				</div>
			</div>

			<p
				contentEditable={canEdit}
				suppressContentEditableWarning
				onBlur={e => handleFieldChange('description', e.currentTarget.textContent || '')}
				className={cn(
					'text-secondary leading-relaxed',
					floating ? 'line-clamp-3 text-xs' : 'text-sm',
					featured && floating && 'line-clamp-4 text-sm',
					canEdit && 'cursor-text focus:outline-none'
				)}>
				{localProject.description}
			</p>

			<div className={cn('flex flex-wrap gap-2', floating && 'justify-center')}>
				{canEdit ? (
					<>
						<input
							type='url'
							value={localProject.url}
							onChange={e => handleFieldChange('url', e.target.value)}
							placeholder='网站 URL'
							className='bg-secondary/10 border-secondary/20 flex-1 rounded-lg border px-3 py-1.5 text-sm focus:outline-none'
						/>
						<input
							type='url'
							value={localProject.github || ''}
							onChange={e => handleFieldChange('github', e.target.value || undefined)}
							placeholder='GitHub URL（可选）'
							className='bg-secondary/10 border-secondary/20 flex-1 rounded-lg border px-3 py-1.5 text-sm focus:outline-none'
						/>
						<input
							type='url'
							value={localProject.npm || ''}
							onChange={e => handleFieldChange('npm', e.target.value || undefined)}
							placeholder='NPM URL（可选）'
							className='bg-secondary/10 border-secondary/20 flex-1 rounded-lg border px-3 py-1.5 text-sm focus:outline-none'
						/>
					</>
				) : (
					<>
						<Link
							href={localProject.url}
							target='_blank'
							rel='noopener noreferrer'
							className='projects-link projects-link--primary'>
							Open
						</Link>
						{localProject.github && (
							<Link href={localProject.github} target='_blank' rel='noopener noreferrer' className='projects-link'>
								GitHub
							</Link>
						)}
						{localProject.npm && (
							<Link href={localProject.npm} target='_blank' rel='noopener noreferrer' className='projects-link'>
								NPM
							</Link>
						)}
					</>
				)}
			</div>

			{canEdit && showImageDialog && (
				<ImageUploadDialog currentImage={localProject.image} onClose={() => setShowImageDialog(false)} onSubmit={handleImageSubmit} />
			)}
		</motion.div>
	)
}
