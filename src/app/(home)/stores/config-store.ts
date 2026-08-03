import { create } from 'zustand'
import siteContent from '@/config/site-content.json'

export type MusicTrack = { id: string; url: string; title?: string }
export type UrlImage = { id: string; url: string }

type RawSiteContent = typeof siteContent

/** Widen empty JSON arrays so CMS mutations type-check. */
export type SiteContent = Omit<RawSiteContent, 'artImages' | 'backgroundImages' | 'musicTracks'> & {
	artImages: UrlImage[]
	backgroundImages: UrlImage[]
	musicTracks: MusicTrack[]
}

interface ConfigStore {
	siteContent: SiteContent
	regenerateKey: number
	configDialogOpen: boolean
	setSiteContent: (content: SiteContent) => void
	resetSiteContent: () => void
	regenerateBubbles: () => void
	setConfigDialogOpen: (open: boolean) => void
}

export const useConfigStore = create<ConfigStore>(set => ({
	siteContent: { ...(siteContent as SiteContent) },
	regenerateKey: 0,
	configDialogOpen: false,
	setSiteContent: (content: SiteContent) => {
		set({ siteContent: content })
	},
	resetSiteContent: () => {
		set({ siteContent: { ...(siteContent as SiteContent) } })
	},
	regenerateBubbles: () => {
		set(state => ({ regenerateKey: state.regenerateKey + 1 }))
	},
	setConfigDialogOpen: (open: boolean) => {
		set({ configDialogOpen: open })
	}
}))
