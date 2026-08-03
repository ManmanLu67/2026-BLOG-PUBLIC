'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { useConfigStore } from '@/app/(home)/stores/config-store'
import { SITE_NAV_ITEMS, resolveActiveNavId, type SiteNavId } from '@/components/site-nav/nav-items'
import { DEFAULT_BIRD_AVATAR } from '@/lib/brand-assets'

type FixedSiteRailProps = {
	className?: string
	onNavigate?: () => void
	forceActive?: SiteNavId
}

export function FixedSiteRail({ className, onNavigate, forceActive }: FixedSiteRailProps) {
	const pathname = usePathname() || '/'
	const active = forceActive ?? resolveActiveNavId(pathname)
	const { siteContent } = useConfigStore()

	const emailValue = (siteContent.socialButtons || []).find(b => b.type === 'email')?.value || ''
	const displayName = siteContent.meta.username || 'Lila'
	const customAvatar = siteContent.avatarUrl?.trim() || ''
	const avatarSrc = customAvatar || DEFAULT_BIRD_AVATAR
	const isDefaultBird = !customAvatar

	const handleEmail = async () => {
		if (!emailValue) {
			toast.error('未配置邮箱')
			return
		}
		try {
			await navigator.clipboard.writeText(emailValue)
			toast.success('邮箱已复制到剪贴板')
		} catch {
			toast.error('复制失败')
		}
		onNavigate?.()
	}

	return (
		<aside className={cn('fixed-rail', className)}>
			<div className='fixed-rail__inner'>
				<div className='site-nav__profile'>
					<div className={cn('site-nav__avatar', isDefaultBird && 'site-nav__avatar--bird')}>
						<Image src={avatarSrc} alt='avatar' width={88} height={88} priority />
					</div>
					<div className='site-nav__name'>{displayName}</div>
					<div className='site-nav__tag'>Digital Gardener</div>
				</div>

				<nav className='site-nav__links' aria-label='站点导航'>
					{SITE_NAV_ITEMS.map(item => {
						const Icon = item.icon
						const isActive = active === item.id
						return (
							<Link
								key={item.id}
								href={item.href}
								onClick={onNavigate}
								className={cn('site-nav__link', isActive && 'is-active')}
								aria-current={isActive ? 'page' : undefined}>
								<Icon size={18} strokeWidth={1.75} />
								<span>{item.label}</span>
							</Link>
						)
					})}
				</nav>

				<button type='button' className='site-nav__home-btn' onClick={handleEmail} disabled={!emailValue}>
					GET IN TOUCH
				</button>
			</div>
		</aside>
	)
}
