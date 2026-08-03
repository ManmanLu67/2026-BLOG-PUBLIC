import siteContent from '@/config/site-content.json'

export type EcosystemPalette = {
	ink: string
	mutedInk: string
	mint: string
	mintDeep: string
	mintSoft: string
	sun: string
	drop: string
	cardGlassOpacity: number
}

export type LegacyTheme = (typeof siteContent)['theme']

export const DEFAULT_ECOSYSTEM_PALETTE: EcosystemPalette = {
	ink: '#173f3e',
	mutedInk: '#729792',
	mint: '#a8e3cf',
	mintDeep: '#60c8a9',
	mintSoft: '#c8eee1',
	sun: '#ffae42',
	drop: '#76c7cd',
	cardGlassOpacity: 0.6
}

const DEFAULT_BACKGROUND_COLORS = [...siteContent.backgroundColors]

function clampCardOpacity(value: number) {
	if (!Number.isFinite(value)) return DEFAULT_ECOSYSTEM_PALETTE.cardGlassOpacity
	return Math.min(0.8, Math.max(0.4, value))
}

function opacityToHex(opacity: number) {
	return Math.round(clampCardOpacity(opacity) * 255)
		.toString(16)
		.padStart(2, '0')
}

function parseHexAlpha(color?: string) {
	if (!color) return null
	const match = /^#(?:[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(color.trim())
	if (!match) return null
	const hex = match[0]
	if (hex.length === 7) return 1
	return parseInt(hex.slice(7, 9), 16) / 255
}

export function normalizeEcosystemPalette(palette?: Partial<EcosystemPalette> | null): EcosystemPalette {
	return {
		...DEFAULT_ECOSYSTEM_PALETTE,
		...palette,
		cardGlassOpacity: clampCardOpacity(palette?.cardGlassOpacity ?? DEFAULT_ECOSYSTEM_PALETTE.cardGlassOpacity)
	}
}

export function paletteFromSiteContent(content: {
	ecosystemPalette?: Partial<EcosystemPalette> | null
	theme?: Partial<LegacyTheme> | null
}): EcosystemPalette {
	if (content.ecosystemPalette) {
		return normalizeEcosystemPalette(content.ecosystemPalette)
	}

	const theme = content.theme ?? {}
	return normalizeEcosystemPalette({
		ink: theme.colorPrimary,
		mutedInk: theme.colorSecondary,
		mintDeep: theme.colorBrand,
		sun: theme.colorBrandSecondary,
		drop: theme.colorBrandSecondary,
		cardGlassOpacity: parseHexAlpha(theme.colorCard) ?? DEFAULT_ECOSYSTEM_PALETTE.cardGlassOpacity
	})
}

export function themeFromPalette(palette: EcosystemPalette): LegacyTheme {
	const alpha = opacityToHex(palette.cardGlassOpacity)
	return {
		colorBrand: palette.mintDeep,
		colorBrandSecondary: palette.drop,
		colorPrimary: palette.ink,
		colorSecondary: palette.mutedInk,
		colorBg: palette.mintSoft,
		colorBorder: '#ffffff',
		colorCard: `#ffffff${alpha}`,
		colorArticle: '#ffffffcc'
	}
}

export function applyEcosystemPalette(paletteInput?: Partial<EcosystemPalette> | null, themeInput?: Partial<LegacyTheme> | null) {
	if (typeof document === 'undefined') return

	const palette = normalizeEcosystemPalette(paletteInput)
	const theme = themeInput ? { ...themeFromPalette(palette), ...themeInput } : themeFromPalette(palette)
	const root = document.documentElement

	root.style.setProperty('--ink', palette.ink)
	root.style.setProperty('--muted-ink', palette.mutedInk)
	root.style.setProperty('--mint', palette.mint)
	root.style.setProperty('--mint-deep', palette.mintDeep)
	root.style.setProperty('--mint-soft', palette.mintSoft)
	root.style.setProperty('--sun', palette.sun)
	root.style.setProperty('--drop', palette.drop)

	root.style.setProperty('--color-brand', theme.colorBrand)
	root.style.setProperty('--color-brand-secondary', theme.colorBrandSecondary)
	root.style.setProperty('--color-primary', theme.colorPrimary)
	root.style.setProperty('--color-secondary', theme.colorSecondary)
	root.style.setProperty('--color-bg', theme.colorBg)
	root.style.setProperty('--color-border', theme.colorBorder)
	root.style.setProperty('--color-card', theme.colorCard)
	root.style.setProperty('--color-article', theme.colorArticle)
}

export function withSyncedPalette(content: typeof siteContent, paletteInput?: Partial<EcosystemPalette> | null) {
	const ecosystemPalette = normalizeEcosystemPalette(paletteInput ?? content.ecosystemPalette)
	return {
		...content,
		ecosystemPalette,
		theme: themeFromPalette(ecosystemPalette),
		backgroundColors: content.backgroundColors?.length ? content.backgroundColors : DEFAULT_BACKGROUND_COLORS
	}
}
