'use client'

import { toast } from 'sonner'
import type { SiteContent } from '../../stores/config-store'
import type { ArtImageUploads, BackgroundImageUploads, FileItem, MusicTrackUploads, SocialButtonImageUploads } from './types'
import { FaviconAvatarUpload } from './favicon-avatar-upload'
import { SiteMetaForm } from './site-meta-form'
import { ArtImagesSection } from './art-images-section'
import { BackgroundImagesSection } from './background-images-section'
import { MusicTracksSection } from './music-tracks-section'
import { SocialButtonsSection } from './social-buttons-section'
import { BeianForm } from './beian-form'
import {
	hasUsableArtImages,
	hasUsableBackgroundImages,
	hasUsableMusicTracks
} from '@/lib/site-resource-gates'

export type { FileItem, ArtImageUploads, BackgroundImageUploads, MusicTrackUploads, SocialButtonImageUploads } from './types'

interface SiteSettingsProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
	faviconItem: FileItem | null
	setFaviconItem: React.Dispatch<React.SetStateAction<FileItem | null>>
	avatarItem: FileItem | null
	setAvatarItem: React.Dispatch<React.SetStateAction<FileItem | null>>
	artImageUploads: ArtImageUploads
	setArtImageUploads: React.Dispatch<React.SetStateAction<ArtImageUploads>>
	backgroundImageUploads: BackgroundImageUploads
	setBackgroundImageUploads: React.Dispatch<React.SetStateAction<BackgroundImageUploads>>
	musicTrackUploads: MusicTrackUploads
	setMusicTrackUploads: React.Dispatch<React.SetStateAction<MusicTrackUploads>>
	socialButtonImageUploads: SocialButtonImageUploads
	setSocialButtonImageUploads: React.Dispatch<React.SetStateAction<SocialButtonImageUploads>>
}

export function SiteSettings({
	formData,
	setFormData,
	faviconItem,
	setFaviconItem,
	avatarItem,
	setAvatarItem,
	artImageUploads,
	setArtImageUploads,
	backgroundImageUploads,
	setBackgroundImageUploads,
	musicTrackUploads,
	setMusicTrackUploads,
	socialButtonImageUploads,
	setSocialButtonImageUploads
}: SiteSettingsProps) {
	return (
		<div className='space-y-6'>
			<FaviconAvatarUpload
				formData={formData}
				setFormData={setFormData}
				faviconItem={faviconItem}
				setFaviconItem={setFaviconItem}
				avatarItem={avatarItem}
				setAvatarItem={setAvatarItem}
			/>

			<SiteMetaForm formData={formData} setFormData={setFormData} />

			<BeianForm formData={formData} setFormData={setFormData} />

			<SocialButtonsSection
				formData={formData}
				setFormData={setFormData}
				socialButtonImageUploads={socialButtonImageUploads}
				setSocialButtonImageUploads={setSocialButtonImageUploads}
			/>

			<ArtImagesSection formData={formData} setFormData={setFormData} artImageUploads={artImageUploads} setArtImageUploads={setArtImageUploads} />

			<BackgroundImagesSection
				formData={formData}
				setFormData={setFormData}
				backgroundImageUploads={backgroundImageUploads}
				setBackgroundImageUploads={setBackgroundImageUploads}
			/>

			<MusicTracksSection
				formData={formData}
				setFormData={setFormData}
				musicTrackUploads={musicTrackUploads}
				setMusicTrackUploads={setMusicTrackUploads}
			/>

			<div className='flex flex-wrap gap-3'>
				<label className='flex items-center gap-2'>
					<input
						type='checkbox'
						checked={formData.showNutrientLines ?? true}
						onChange={e => setFormData({ ...formData, showNutrientLines: e.target.checked })}
						className='accent-brand h-4 w-4 rounded'
					/>
					<span className='text-sm font-medium'>养分条</span>
				</label>

				<label className='flex items-center gap-2'>
					<input
						type='checkbox'
						checked={formData.enableHomeArtCard ?? false}
						onChange={e => {
							const next = e.target.checked
							if (next && !hasUsableArtImages(formData.artImages)) {
								toast.error('请先配置可用的首页图片')
								return
							}
							setFormData({ ...formData, enableHomeArtCard: next })
						}}
						className='accent-brand h-4 w-4 rounded'
					/>
					<span className='text-sm font-medium'>首页右上角图片卡</span>
				</label>

				<label className='flex items-center gap-2'>
					<input
						type='checkbox'
						checked={formData.enableBackgroundImage ?? false}
						onChange={e => {
							const next = e.target.checked
							if (next && !hasUsableBackgroundImages(formData.backgroundImages)) {
								toast.error('请先配置可用的背景图片')
								return
							}
							setFormData({ ...formData, enableBackgroundImage: next })
						}}
						className='accent-brand h-4 w-4 rounded'
					/>
					<span className='text-sm font-medium'>内页背景图片</span>
				</label>

				<label className='flex items-center gap-2'>
					<input
						type='checkbox'
						checked={formData.enableMusic ?? false}
						onChange={e => {
							const next = e.target.checked
							if (next && !hasUsableMusicTracks(formData.musicTracks)) {
								toast.error('请先配置可用曲目')
								return
							}
							setFormData({ ...formData, enableMusic: next })
						}}
						className='accent-brand h-4 w-4 rounded'
					/>
					<span className='text-sm font-medium'>首页燕鸣音乐</span>
				</label>
			</div>

			<div className='flex flex-wrap gap-3'>
				<label className='flex items-center gap-2'>
					<input
						type='checkbox'
						checked={formData.summaryInContent ?? false}
						onChange={e => setFormData({ ...formData, summaryInContent: e.target.checked })}
						className='accent-brand h-4 w-4 rounded'
					/>
					<span className='text-sm font-medium'>摘要放入内容</span>
				</label>

				<label className='flex items-center gap-2'>
					<input
						type='checkbox'
						checked={formData.hideEditButton ?? false}
						onChange={e => setFormData({ ...formData, hideEditButton: e.target.checked })}
						className='accent-brand h-4 w-4 rounded'
					/>
					<span className='text-sm font-medium'>隐藏编辑按钮（编辑快捷键 ctrl/cmd + ,）</span>
				</label>
			</div>
			<div className='flex flex-wrap gap-3'>
				<label className='flex items-center gap-2'>
					<input
						type='checkbox'
						checked={formData.isCachePem ?? false}
						onChange={e => setFormData({ ...formData, isCachePem: e.target.checked })}
						className='accent-brand h-4 w-4 rounded'
					/>
					<span className='text-sm font-medium'>缓存PEM(已加密，但存在风险)</span>
				</label>
				<label className='flex items-center gap-2'>
					<input
						type='checkbox'
						checked={formData.enableCategories ?? false}
						onChange={e => setFormData({ ...formData, enableCategories: e.target.checked })}
						className='accent-brand h-4 w-4 rounded'
					/>
					<span className='text-sm font-medium'>启用文章分类</span>
				</label>
			</div>
		</div>
	)
}
