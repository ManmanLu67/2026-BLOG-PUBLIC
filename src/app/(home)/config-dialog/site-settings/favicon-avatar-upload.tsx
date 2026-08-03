'use client'

import { useRef } from 'react'
import { toast } from 'sonner'
import { hashFileSHA256 } from '@/lib/file-utils'
import type { SiteContent } from '../../stores/config-store'
import type { FileItem } from './types'

interface FaviconAvatarUploadProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
	faviconItem: FileItem | null
	setFaviconItem: React.Dispatch<React.SetStateAction<FileItem | null>>
	avatarItem: FileItem | null
	setAvatarItem: React.Dispatch<React.SetStateAction<FileItem | null>>
}

export function FaviconAvatarUpload({
	formData,
	setFormData,
	faviconItem,
	setFaviconItem,
	avatarItem,
	setAvatarItem
}: FaviconAvatarUploadProps) {
	const faviconInputRef = useRef<HTMLInputElement>(null)
	const avatarInputRef = useRef<HTMLInputElement>(null)

	const handleFaviconFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file) return

		if (!file.type.startsWith('image/')) {
			toast.error('请选择图片文件')
			return
		}

		const hash = await hashFileSHA256(file)
		const previewUrl = URL.createObjectURL(file)
		setFaviconItem({ type: 'file', file, previewUrl, hash })
		if (e.currentTarget) e.currentTarget.value = ''
	}

	const handleAvatarFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file) return

		if (!file.type.startsWith('image/')) {
			toast.error('请选择图片文件')
			return
		}

		const hash = await hashFileSHA256(file)
		const previewUrl = URL.createObjectURL(file)
		setAvatarItem({ type: 'file', file, previewUrl, hash })
		setFormData(prev => ({ ...prev, avatarUrl: '/images/avatar.png' }))
		if (e.currentTarget) e.currentTarget.value = ''
	}

	const clearAvatar = () => {
		if (avatarItem?.type === 'file') {
			URL.revokeObjectURL(avatarItem.previewUrl)
		}
		setAvatarItem(null)
		setFormData(prev => ({ ...prev, avatarUrl: '' }))
	}

	const avatarPreview = avatarItem?.type === 'file' ? avatarItem.previewUrl : formData.avatarUrl || ''

	return (
		<div className='grid grid-cols-2 gap-4'>
			<div>
				<label className='mb-2 block text-sm font-medium'>Favicon</label>
				<input ref={faviconInputRef} type='file' accept='image/*' className='hidden' onChange={handleFaviconFileSelect} />
				<div className='group relative h-20 w-20 cursor-pointer overflow-hidden rounded-lg border bg-white/60'>
					{faviconItem?.type === 'file' ? (
						<img src={faviconItem.previewUrl} alt='favicon preview' className='h-full w-full object-cover' />
					) : (
						<img src='/favicon.png' alt='current favicon' className='h-full w-full object-cover' />
					)}
					<div className='pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg bg-black/40 opacity-0 transition-opacity group-hover:opacity-100'>
						<span className='text-xs text-white'>{faviconItem ? '更换' : '上传'}</span>
					</div>

					<div className='absolute inset-0' onClick={() => faviconInputRef.current?.click()} />
				</div>
			</div>

			<div>
				<label className='mb-2 block text-sm font-medium'>Avatar</label>
				<input ref={avatarInputRef} type='file' accept='image/*' className='hidden' onChange={handleAvatarFileSelect} />
				<div className='flex items-center gap-3'>
					<div className='group relative h-20 w-20 cursor-pointer overflow-hidden rounded-full border bg-white/60'>
						{avatarPreview ? (
							<img src={avatarPreview} alt='avatar preview' className='h-full w-full object-cover' />
						) : (
							<div className='text-secondary grid h-full w-full place-items-center text-xs'>空白</div>
						)}
						<div className='pointer-events-none absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100'>
							<span className='text-xs text-white'>{avatarPreview ? '更换' : '上传'}</span>
						</div>
						<div className='absolute inset-0' onClick={() => avatarInputRef.current?.click()} />
					</div>
					{avatarPreview && (
						<button type='button' className='config-pebble-btn config-pebble-btn--ghost !px-3 !py-1.5 !text-xs' onClick={clearAvatar}>
							清除
						</button>
					)}
				</div>
				<p className='config-field__hint mt-1'>默认空白；有图时显示在中心叶问候文案上方</p>
			</div>
		</div>
	)
}
