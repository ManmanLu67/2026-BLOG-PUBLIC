import type { LucideIcon } from 'lucide-react'
import { Home, Archive, FolderKanban, Info, Share2 } from 'lucide-react'

export type SiteNavId = 'homepage' | 'archives' | 'projects' | 'about' | 'share'

export type SiteNavItem = {
	id: SiteNavId
	label: string
	href: string
	icon: LucideIcon
	match: (pathname: string) => boolean
}

/** Shared link data for FixedSiteRail (all inner pages with site rail). */
export const SITE_NAV_ITEMS: SiteNavItem[] = [
	{
		id: 'homepage',
		label: 'HOMEPAGE',
		href: '/',
		icon: Home,
		match: p => p === '/'
	},
	{
		id: 'archives',
		label: 'ARCHIVES',
		href: '/blog',
		icon: Archive,
		match: p => p === '/blog' || p.startsWith('/blog/')
	},
	{
		id: 'projects',
		label: 'PROJECTS',
		href: '/projects',
		icon: FolderKanban,
		match: p => p.startsWith('/projects')
	},
	{
		id: 'about',
		label: 'ABOUT',
		href: '/about',
		icon: Info,
		match: p => p.startsWith('/about')
	},
	{
		id: 'share',
		label: 'SHARE',
		href: '/share',
		icon: Share2,
		match: p => p.startsWith('/share')
	}
]

export function resolveActiveNavId(pathname: string): SiteNavId | undefined {
	const hit = SITE_NAV_ITEMS.find(item => item.match(pathname))
	return hit?.id
}
