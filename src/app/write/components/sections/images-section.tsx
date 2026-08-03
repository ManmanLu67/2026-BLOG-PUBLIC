'use client'

import { useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useWriteStore } from '../../stores/write-store'
import Link from 'next/link'

type ImagesSectionProps = {
	delay?: number
}

export function ImagesSection({ delay = 0 }: ImagesSectionProps) {
	const { images, cover, addUrlImage, addFiles, deleteImage } = useWriteStore()
	const [urlInput, setUrlInput] = useState<string>('')
	const fileInputRef = useRef<HTMLInputElement>(null)

	const coverId = cover?.id ?? null

	return (
		<motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay }} className='relative'>
			<div className='flex items-center justify-between'>
				<h2 className='text-secondary text-xs font-semibold tracking-[0.08em] uppercase'>图片管理</h2>
				<Link href='/image-toolbox' target='_blank' className='text-secondary text-xs hover:underline'>
					压缩工具
				</Link>
			</div>

			<div className='mt-3 flex items-center gap-2'>
				<input
					type='text'
					placeholder='https://...'
					className='write-field flex-1'
					value={urlInput}
					onChange={e => setUrlInput(e.target.value)}
				/>
				<button
					type='button'
					className='write-zen-actions__btn shrink-0'
					onClick={() => {
						const v = urlInput.trim()
						if (!v) return
						addUrlImage(v)
						setUrlInput('')
					}}>
					添加
				</button>
			</div>

			<input
				ref={fileInputRef}
				type='file'
				accept='image/*'
				multiple
				className='hidden'
				onChange={e => {
					const files = e.target.files
					if (files && files.length > 0) {
						addFiles(files)
					}
					if (e.currentTarget) e.currentTarget.value = ''
				}}
			/>

			<div className='mt-3 grid grid-cols-3 gap-2'>
				<div
					className='write-cover-slot relative grid aspect-square min-h-0 cursor-pointer place-items-center !rounded-[30%_70%_50%_50%/50%_50%_70%_30%]'
					onClick={() => fileInputRef.current?.click()}
					onDragOver={e => e.preventDefault()}
					onDrop={e => {
						e.preventDefault()
						const files = e.dataTransfer.files
						if (files && files.length) addFiles(files)
					}}>
					<span className='text-2xl leading-none text-[var(--inner-muted)]'>+</span>
				</div>

				{images.map(item => {
					const isUrl = item.type === 'url'
					const src = isUrl ? item.url : item.previewUrl
					const markdown = isUrl ? `![](${item.url})` : `![](local-image:${item.id})`
					const isCover = coverId === item.id

					return (
						<div
							key={item.id}
							className={`group relative aspect-square overflow-hidden rounded-[30%_70%_50%_50%/50%_50%_70%_30%] border border-white/40 bg-white/50 text-xs ${
								isCover ? 'ring-2 ring-[var(--inner-mint-deep)]' : ''
							}`}>
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								src={src}
								alt=''
								className='h-full w-full object-cover transition-transform duration-700 group-hover:scale-110'
								draggable
								onDragStart={e => {
									e.dataTransfer.setData('text/plain', markdown)
									e.dataTransfer.setData('text/markdown', markdown)
								}}
							/>
							{isCover && (
								<div className='absolute top-1 left-1 rounded-full bg-[var(--inner-mint-deep)] px-1.5 py-0.5 text-[10px] text-white shadow'>封面</div>
							)}
							<div className='absolute top-1 right-1 hidden group-hover:flex'>
								<button
									type='button'
									className='rounded-full bg-white/85 px-1.5 py-0.5 shadow hover:bg-white'
									onClick={() => deleteImage(item.id)}>
									删除
								</button>
							</div>
						</div>
					)
				})}
			</div>
		</motion.div>
	)
}
