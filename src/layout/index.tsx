'use client'
import { PropsWithChildren } from 'react'
import { usePathname } from 'next/navigation'
import { useCenterInit } from '@/hooks/use-center'
import BlurredBubblesBackground from './backgrounds/blurred-bubbles'
import { Toaster } from 'sonner'
import { CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon } from 'lucide-react'
import { useSize, useSizeInit } from '@/hooks/use-size'
import { useConfigStore } from '@/app/(home)/stores/config-store'
import { ScrollTopButton } from '@/components/scroll-top-button'

export default function Layout({ children }: PropsWithChildren) {
	useCenterInit()
	useSizeInit()
	const pathname = usePathname()
	const isHome = pathname === '/'
	const isWrite = pathname === '/write' || pathname.startsWith('/write/')
	const { siteContent, regenerateKey } = useConfigStore()
	const { maxSM, init } = useSize()

	const backgroundImages = (siteContent.backgroundImages ?? []) as Array<{ id: string; url: string }>
	const currentBackgroundImageId = siteContent.currentBackgroundImageId
	const currentBackgroundImage =
		currentBackgroundImageId && currentBackgroundImageId.trim() ? backgroundImages.find(item => item.id === currentBackgroundImageId) : null
	const showBackgroundImage = Boolean(siteContent.enableBackgroundImage) && Boolean(currentBackgroundImage?.url?.trim())

	return (
		<>
			<Toaster
				position='bottom-right'
				richColors
				icons={{
					success: <CircleCheckIcon className='size-4' />,
					info: <InfoIcon className='size-4' />,
					warning: <TriangleAlertIcon className='size-4' />,
					error: <OctagonXIcon className='size-4' />,
					loading: <Loader2Icon className='size-4 animate-spin' />
				}}
				style={
					{
						'--border-radius': '12px'
					} as React.CSSProperties
				}
			/>
			{!isHome && showBackgroundImage && currentBackgroundImage && (
				<div
					className='fixed inset-0 z-0 overflow-hidden'
					style={{
						backgroundImage: `url(${currentBackgroundImage.url})`,
						backgroundSize: 'cover',
						backgroundPosition: 'center',
						backgroundRepeat: 'no-repeat'
					}}
				/>
			)}
			{!isHome && (
				<BlurredBubblesBackground
					colors={siteContent.backgroundColors}
					regenerateKey={regenerateKey}
					className={isWrite ? 'bubbles-bg--write' : undefined}
					{...(isWrite
						? { bottomBandStart: 0.97, maxRadius: 110, minRadius: 50, count: 4 }
						: {})}
				/>
			)}
			{isHome && <div className='fixed inset-0 z-0 bg-white' aria-hidden='true' />}

			<main className='relative z-10 h-full'>{children}</main>

			{maxSM && init && <ScrollTopButton className='bg-brand/20 fixed right-6 bottom-8 z-50 shadow-md' />}
		</>
	)
}
