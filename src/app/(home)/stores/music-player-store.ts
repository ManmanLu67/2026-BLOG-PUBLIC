import { create } from 'zustand'

type MusicTrack = { id: string; url: string; title?: string }

type MusicPlayerState = {
	playing: boolean
	trackIndex: number
	audio: HTMLAudioElement | null
	ensureAudio: () => HTMLAudioElement
	setTracksAndPlay: (tracks: MusicTrack[], startIndex?: number) => Promise<void>
	toggle: (tracks: MusicTrack[]) => Promise<void>
	pause: () => void
	stop: () => void
}

function usableTracks(tracks: MusicTrack[]) {
	return tracks.filter(track => Boolean(track.url?.trim()))
}

export const useMusicPlayerStore = create<MusicPlayerState>((set, get) => ({
	playing: false,
	trackIndex: 0,
	audio: null,

	ensureAudio: () => {
		const existing = get().audio
		if (existing) return existing

		const audio = new Audio()
		audio.preload = 'metadata'
		audio.addEventListener('ended', () => {
			const { trackIndex } = get()
			const nextIndex = trackIndex + 1
			const list = (audio as HTMLAudioElement & { __tracks?: MusicTrack[] }).__tracks ?? []
			if (!list.length) {
				set({ playing: false })
				return
			}
			const wrapped = nextIndex % list.length
			const next = list[wrapped]
			if (!next) {
				set({ playing: false })
				return
			}
			audio.src = next.url
			set({ trackIndex: wrapped })
			void audio.play().then(() => set({ playing: true })).catch(() => set({ playing: false }))
		})
		set({ audio })
		return audio
	},

	setTracksAndPlay: async (tracks, startIndex = 0) => {
		const list = usableTracks(tracks)
		if (!list.length) {
			get().stop()
			return
		}
		const audio = get().ensureAudio()
		;(audio as HTMLAudioElement & { __tracks?: MusicTrack[] }).__tracks = list
		const index = Math.max(0, Math.min(startIndex, list.length - 1))
		const track = list[index]
		audio.src = track.url
		set({ trackIndex: index })
		try {
			await audio.play()
			set({ playing: true })
		} catch {
			set({ playing: false })
		}
	},

	toggle: async tracks => {
		const list = usableTracks(tracks)
		if (!list.length) {
			get().stop()
			return
		}
		const audio = get().ensureAudio()
		;(audio as HTMLAudioElement & { __tracks?: MusicTrack[] }).__tracks = list

		if (get().playing && !audio.paused) {
			audio.pause()
			set({ playing: false })
			return
		}

		const current = list[get().trackIndex] ?? list[0]
		if (!audio.src || !list.some(track => audio.src.endsWith(track.url) || audio.src.includes(track.url))) {
			audio.src = current.url
			set({ trackIndex: list.findIndex(track => track.id === current.id) || 0 })
		}

		try {
			await audio.play()
			set({ playing: true })
		} catch {
			set({ playing: false })
		}
	},

	pause: () => {
		const audio = get().audio
		audio?.pause()
		set({ playing: false })
	},

	stop: () => {
		const audio = get().audio
		if (audio) {
			audio.pause()
			audio.removeAttribute('src')
			audio.load()
		}
		set({ playing: false, trackIndex: 0 })
	}
}))
