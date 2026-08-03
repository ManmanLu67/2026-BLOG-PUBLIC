'use client'

import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { hashFileSHA256 } from '@/lib/file-utils'
import { hasUsableMusicTracks, syncEnableOnResourceChange } from '@/lib/site-resource-gates'
import type { SiteContent } from '../../stores/config-store'
import type { MusicTrackUploads } from './types'

interface MusicTracksSectionProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
	musicTrackUploads: MusicTrackUploads
	setMusicTrackUploads: React.Dispatch<React.SetStateAction<MusicTrackUploads>>
}

type MusicTrack = { id: string; url: string; title?: string }

function withMusicSync(prev: SiteContent, musicTracks: MusicTrack[]): SiteContent {
	const prevUsable = hasUsableMusicTracks(prev.musicTracks)
	const usable = hasUsableMusicTracks(musicTracks)
	return {
		...prev,
		musicTracks,
		enableMusic: syncEnableOnResourceChange({
			usable,
			prevUsable,
			prevEnable: prev.enableMusic
		})
	}
}

export function MusicTracksSection({ formData, setFormData, musicTrackUploads, setMusicTrackUploads }: MusicTracksSectionProps) {
	const musicInputRef = useRef<HTMLInputElement>(null)
	const [musicUrlInput, setMusicUrlInput] = useState('')
	const [titleInput, setTitleInput] = useState('')

	const handleMusicFilesSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = Array.from(e.target.files || [])
		if (!files.length) return

		for (const file of files) {
			if (!file.type.startsWith('audio/')) {
				toast.error('请选择音频文件')
				continue
			}

			const hash = await hashFileSHA256(file)
			const ext = file.name.split('.').pop() || 'mp3'
			const id = hash
			const targetPath = `/music/${id}.${ext}`
			const previewUrl = URL.createObjectURL(file)
			const title = file.name.replace(/\.[^.]+$/, '')

			setMusicTrackUploads(prev => ({
				...prev,
				[id]: { type: 'file', file, previewUrl, hash }
			}))

			setFormData(prev => {
				const existing = (prev.musicTracks ?? []) as MusicTrack[]
				const filtered = existing.filter(item => item.id !== id)
				const musicTracks = [...filtered, { id, url: targetPath, title }]
				return withMusicSync(prev, musicTracks)
			})
		}

		setMusicUrlInput('')
		setTitleInput('')
		if (e.currentTarget) e.currentTarget.value = ''
	}

	const handleMusicUrlSubmit = () => {
		if (!musicUrlInput.trim()) {
			toast.error('请输入音频 URL')
			return
		}

		const id = `url-${Date.now()}`
		setFormData(prev => {
			const existing = (prev.musicTracks ?? []) as MusicTrack[]
			const musicTracks = [
				...existing,
				{ id, url: musicUrlInput.trim(), title: titleInput.trim() || undefined }
			]
			return withMusicSync(prev, musicTracks)
		})

		setMusicUrlInput('')
		setTitleInput('')
	}

	const handleRemoveMusicTrack = (id: string) => {
		const uploadItem = musicTrackUploads[id]
		if (uploadItem?.type === 'file') {
			URL.revokeObjectURL(uploadItem.previewUrl)
		}

		setMusicTrackUploads(prev => {
			const next = { ...prev }
			delete next[id]
			return next
		})

		setFormData(prev => {
			const existing = (prev.musicTracks ?? []) as MusicTrack[]
			const musicTracks = existing.filter(item => item.id !== id)
			return withMusicSync(prev, musicTracks)
		})
	}

	const tracks = ((formData.musicTracks ?? []) as MusicTrack[]).filter(item => item.url?.trim())

	return (
		<div>
			<label className='mb-2 block text-sm font-medium'>音乐</label>
			<input ref={musicInputRef} type='file' accept='audio/*' multiple className='hidden' onChange={handleMusicFilesSelect} />
			{tracks.length === 0 && <p className='mb-2 text-xs text-gray-500'>暂未配置曲目，点击下方「+」添加音频。</p>}
			<ul className='space-y-2'>
				{tracks.map(item => (
					<li key={item.id} className='flex items-center justify-between gap-2 rounded-xl border bg-white/60 px-3 py-2 text-xs'>
						<span className='min-w-0 truncate font-medium'>{item.title || item.url}</span>
						<button
							type='button'
							onClick={() => handleRemoveMusicTrack(item.id)}
							className='text-secondary shrink-0 rounded-full bg-white/90 px-2 py-0.5 shadow hover:bg-white'>
							删除
						</button>
					</li>
				))}
			</ul>
			<button
				type='button'
				onClick={() => musicInputRef.current?.click()}
				className='hover:border-brand/60 mt-3 flex h-12 w-full items-center justify-center rounded-xl border border-dashed bg-white/40 text-2xl text-gray-400 hover:bg-white/80'>
				+
			</button>
			<div className='mt-3 flex flex-col gap-2 sm:flex-row'>
				<input
					type='text'
					value={titleInput}
					onChange={e => setTitleInput(e.target.value)}
					placeholder='曲目标题（可选）'
					className='bg-secondary/10 rounded-lg border px-3 py-1.5 text-xs sm:w-36'
				/>
				<input
					type='url'
					value={musicUrlInput}
					onChange={e => setMusicUrlInput(e.target.value)}
					onKeyDown={e => {
						if (e.key === 'Enter') {
							e.preventDefault()
							handleMusicUrlSubmit()
						}
					}}
					placeholder='输入音频 URL'
					className='bg-secondary/10 flex-1 rounded-lg border px-3 py-1.5 text-xs'
				/>
				<button type='button' onClick={handleMusicUrlSubmit} className='bg-card rounded-lg border px-3 py-1.5 text-xs font-medium'>
					添加 URL
				</button>
			</div>
		</div>
	)
}
