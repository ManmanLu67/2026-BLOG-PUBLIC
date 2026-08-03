'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'motion/react'
import { toast } from 'sonner'
import { DialogModal } from '@/components/dialog-modal'
import { useAuthStore } from '@/hooks/use-auth'
import { useConfigStore } from '../stores/config-store'
import { pushSiteContent } from '../services/push-site-content'
import type { SiteContent } from '../stores/config-store'
import {
	SiteSettings,
	type FileItem,
	type ArtImageUploads,
	type BackgroundImageUploads,
	type MusicTrackUploads,
	type SocialButtonImageUploads
} from './site-settings'
import { ColorConfig } from './color-config'
import { applyEcosystemPalette, paletteFromSiteContent, withSyncedPalette } from '@/lib/ecosystem-palette'
import { cn } from '@/lib/utils'

interface ConfigDialogProps {
	open: boolean
	onClose: () => void
}

type TabType = 'site' | 'color'

export default function ConfigDialog({ open, onClose }: ConfigDialogProps) {
	const { isAuth, setPrivateKey } = useAuthStore()
	const { siteContent, setSiteContent } = useConfigStore()
	const [formData, setFormData] = useState<SiteContent>(() => withSyncedPalette(siteContent))
	const [originalData, setOriginalData] = useState<SiteContent>(() => withSyncedPalette(siteContent))
	const [isSaving, setIsSaving] = useState(false)
	const [activeTab, setActiveTab] = useState<TabType>('site')
	const keyInputRef = useRef<HTMLInputElement>(null)
	const [faviconItem, setFaviconItem] = useState<FileItem | null>(null)
	const [avatarItem, setAvatarItem] = useState<FileItem | null>(null)
	const [artImageUploads, setArtImageUploads] = useState<ArtImageUploads>({})
	const [backgroundImageUploads, setBackgroundImageUploads] = useState<BackgroundImageUploads>({})
	const [musicTrackUploads, setMusicTrackUploads] = useState<MusicTrackUploads>({})
	const [socialButtonImageUploads, setSocialButtonImageUploads] = useState<SocialButtonImageUploads>({})

	useEffect(() => {
		if (open) {
			const current = withSyncedPalette(siteContent)
			setFormData(current)
			setOriginalData(current)
			setFaviconItem(null)
			setAvatarItem(null)
			setArtImageUploads({})
			setBackgroundImageUploads({})
			setMusicTrackUploads({})
			setSocialButtonImageUploads({})
			setActiveTab('site')
		}
	}, [open, siteContent])

	useEffect(() => {
		return () => {
			if (faviconItem?.type === 'file') {
				URL.revokeObjectURL(faviconItem.previewUrl)
			}
			if (avatarItem?.type === 'file') {
				URL.revokeObjectURL(avatarItem.previewUrl)
			}
			Object.values(artImageUploads).forEach(item => {
				if (item.type === 'file') {
					URL.revokeObjectURL(item.previewUrl)
				}
			})
			Object.values(backgroundImageUploads).forEach(item => {
				if (item.type === 'file') {
					URL.revokeObjectURL(item.previewUrl)
				}
			})
			Object.values(musicTrackUploads).forEach(item => {
				if (item.type === 'file') {
					URL.revokeObjectURL(item.previewUrl)
				}
			})
			Object.values(socialButtonImageUploads).forEach(item => {
				if (item.type === 'file') {
					URL.revokeObjectURL(item.previewUrl)
				}
			})
		}
	}, [faviconItem, avatarItem, artImageUploads, backgroundImageUploads, musicTrackUploads, socialButtonImageUploads])

	const applyContentTheme = (content: SiteContent) => {
		applyEcosystemPalette(paletteFromSiteContent(content), content.theme)
	}

	const revokeUploads = () => {
		if (faviconItem?.type === 'file') {
			URL.revokeObjectURL(faviconItem.previewUrl)
		}
		if (avatarItem?.type === 'file') {
			URL.revokeObjectURL(avatarItem.previewUrl)
		}
		Object.values(artImageUploads).forEach(item => {
			if (item.type === 'file') {
				URL.revokeObjectURL(item.previewUrl)
			}
		})
		Object.values(backgroundImageUploads).forEach(item => {
			if (item.type === 'file') {
				URL.revokeObjectURL(item.previewUrl)
			}
		})
		Object.values(musicTrackUploads).forEach(item => {
			if (item.type === 'file') {
				URL.revokeObjectURL(item.previewUrl)
			}
		})
		Object.values(socialButtonImageUploads).forEach(item => {
			if (item.type === 'file') {
				URL.revokeObjectURL(item.previewUrl)
			}
		})
	}

	const clearUploadState = () => {
		setFaviconItem(null)
		setAvatarItem(null)
		setArtImageUploads({})
		setBackgroundImageUploads({})
		setMusicTrackUploads({})
		setSocialButtonImageUploads({})
	}

	const handleChoosePrivateKey = async (file: File) => {
		try {
			const text = await file.text()
			setPrivateKey(text)
			await handleSave()
		} catch (error) {
			console.error('Failed to read private key:', error)
			toast.error('读取密钥文件失败')
		}
	}

	const handleSaveClick = () => {
		if (!isAuth) {
			keyInputRef.current?.click()
		} else {
			handleSave()
		}
	}

	const handleSave = async () => {
		setIsSaving(true)
		try {
			const synced = withSyncedPalette(formData)
			const originalArtImages = originalData.artImages ?? []
			const currentArtImages = synced.artImages ?? []
			const removedArtImages = originalArtImages.filter(orig => !currentArtImages.some(current => current.id === orig.id))

			const originalBackgroundImages = originalData.backgroundImages ?? []
			const currentBackgroundImages = synced.backgroundImages ?? []
			const removedBackgroundImages = originalBackgroundImages.filter(orig => !currentBackgroundImages.some(current => current.id === orig.id))

			const originalMusicTracks = originalData.musicTracks ?? []
			const currentMusicTracks = synced.musicTracks ?? []
			const removedMusicTracks = originalMusicTracks.filter(orig => !currentMusicTracks.some(current => current.id === orig.id))

			await pushSiteContent(
				synced,
				faviconItem,
				avatarItem,
				artImageUploads,
				removedArtImages,
				backgroundImageUploads,
				removedBackgroundImages,
				musicTrackUploads,
				removedMusicTracks,
				socialButtonImageUploads
			)
			setSiteContent(synced)
			applyContentTheme(synced)
			clearUploadState()
			onClose()
		} catch (error: any) {
			console.error('Failed to save:', error)
			toast.error(`保存失败: ${error?.message || '未知错误'}`)
		} finally {
			setIsSaving(false)
		}
	}

	const handleCancel = () => {
		revokeUploads()
		setSiteContent(originalData)
		if (typeof document !== 'undefined') {
			document.title = originalData.meta.title
			const metaDescription = document.querySelector('meta[name="description"]')
			if (metaDescription) {
				metaDescription.setAttribute('content', originalData.meta.description)
			}
		}
		applyContentTheme(originalData)
		clearUploadState()
		onClose()
	}

	const handlePreview = () => {
		const synced = withSyncedPalette(formData)
		setFormData(synced)
		setSiteContent(synced)

		if (typeof document !== 'undefined') {
			document.title = synced.meta.title
			const metaDescription = document.querySelector('meta[name="description"]')
			if (metaDescription) {
				metaDescription.setAttribute('content', synced.meta.description)
			}
		}
		applyContentTheme(synced)
		onClose()
	}

	const buttonText = isAuth ? '保存' : '导入密钥'

	const tabs: { id: TabType; label: string }[] = [
		{ id: 'site', label: '网站设置' },
		{ id: 'color', label: '色彩配置' }
	]

	return (
		<>
			<input
				ref={keyInputRef}
				type='file'
				accept='.pem'
				className='hidden'
				onChange={async e => {
					const f = e.target.files?.[0]
					if (f) await handleChoosePrivateKey(f)
					if (e.currentTarget) e.currentTarget.value = ''
				}}
			/>

			<DialogModal open={open} onClose={handleCancel} className='config-dialog-shell' overlayClassName='config-dialog-overlay'>
				<div className='config-dialog-shell__header'>
					<div className='hold-segment shrink-0'>
						{tabs.map(tab => (
							<button
								key={tab.id}
								type='button'
								onClick={() => setActiveTab(tab.id)}
								className={cn('hold-segment__btn', activeTab === tab.id && 'is-active')}>
								{tab.label}
							</button>
						))}
					</div>
					<div className='config-dialog-shell__actions'>
						<motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={handlePreview} className='config-pebble-btn config-pebble-btn--ghost'>
							预览
						</motion.button>
						<motion.button
							whileHover={{ scale: 1.03 }}
							whileTap={{ scale: 0.97 }}
							onClick={handleCancel}
							disabled={isSaving}
							className='config-pebble-btn config-pebble-btn--ghost'>
							取消
						</motion.button>
						<motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={handleSaveClick} disabled={isSaving} className='config-pebble-btn'>
							{isSaving ? '保存中...' : buttonText}
						</motion.button>
					</div>
				</div>

				<div className='config-dialog-shell__body'>
					{activeTab === 'site' && (
						<SiteSettings
							formData={formData}
							setFormData={setFormData}
							faviconItem={faviconItem}
							setFaviconItem={setFaviconItem}
							avatarItem={avatarItem}
							setAvatarItem={setAvatarItem}
							artImageUploads={artImageUploads}
							setArtImageUploads={setArtImageUploads}
							backgroundImageUploads={backgroundImageUploads}
							setBackgroundImageUploads={setBackgroundImageUploads}
							musicTrackUploads={musicTrackUploads}
							setMusicTrackUploads={setMusicTrackUploads}
							socialButtonImageUploads={socialButtonImageUploads}
							setSocialButtonImageUploads={setSocialButtonImageUploads}
						/>
					)}
					{activeTab === 'color' && <ColorConfig formData={formData} setFormData={setFormData} />}
				</div>
			</DialogModal>
		</>
	)
}
