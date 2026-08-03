'use client'

import EcosystemHome from '@/app/(home)/ecosystem-home'
import WaterDropLike from '@/app/(home)/water-drop-like'
import SunLike from '@/app/(home)/sun-like'
import SwallowPerch from '@/app/(home)/swallow-perch'
import GardenHoe from '@/app/(home)/garden-hoe'
import HomeArtCard from '@/app/(home)/home-art-card'
import ConfigDialog from './config-dialog/index'
import { useConfigStore } from './stores/config-store'
import { useCallback, useEffect, useState } from 'react'
import type { PerchLeaf } from './ecosystem-leaf-utils'

export default function Home() {
	const { configDialogOpen, setConfigDialogOpen } = useConfigStore()
	const [perchLeaves, setPerchLeaves] = useState<PerchLeaf[]>([])
	const [swallowsActive, setSwallowsActive] = useState(false)
	const [overlaysVisible, setOverlaysVisible] = useState(false)

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if ((e.ctrlKey || e.metaKey) && (e.key === 'l' || e.key === ',')) {
				e.preventDefault()
				setConfigDialogOpen(true)
			}
		}
		window.addEventListener('keydown', handleKeyDown)
		return () => window.removeEventListener('keydown', handleKeyDown)
	}, [setConfigDialogOpen])

	const onPerchLeavesChange = useCallback((leaves: PerchLeaf[]) => {
		setPerchLeaves(leaves)
	}, [])

	const onUnfoldDone = useCallback(() => {
		setSwallowsActive(true)
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
		if (reduced) {
			setOverlaysVisible(true)
			return
		}
		window.setTimeout(() => setOverlaysVisible(true), 180)
	}, [])

	return (
		<>
			<EcosystemHome onPerchLeavesChange={onPerchLeavesChange} onUnfoldDone={onUnfoldDone} />
			<SwallowPerch leaves={perchLeaves} active={swallowsActive} />
			<SunLike visible={overlaysVisible} />
			<WaterDropLike visible={overlaysVisible} />
			<GardenHoe visible={overlaysVisible} />
			{overlaysVisible && <HomeArtCard />}
			<ConfigDialog open={configDialogOpen} onClose={() => setConfigDialogOpen(false)} />
		</>
	)
}
