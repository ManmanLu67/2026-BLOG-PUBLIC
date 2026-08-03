/** Shared site resource gates for config toggles. */

export type UrlResourceLike = { url?: string }

export function hasUsableUrlResources(items: UrlResourceLike[] | undefined) {
	return (items ?? []).some(item => Boolean(item.url?.trim()))
}

export const hasUsableArtImages = hasUsableUrlResources
export const hasUsableBackgroundImages = hasUsableUrlResources
export const hasUsableMusicTracks = hasUsableUrlResources

/**
 * No resources → force off.
 * First resource after empty → default on.
 * Otherwise keep previous enable (user may have turned off).
 */
export function syncEnableOnResourceChange(opts: {
	usable: boolean
	prevUsable: boolean
	prevEnable: boolean | undefined
}) {
	if (!opts.usable) return false
	if (!opts.prevUsable) return true
	return opts.prevEnable ?? true
}
