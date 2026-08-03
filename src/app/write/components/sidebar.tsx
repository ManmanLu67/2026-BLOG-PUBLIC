import { CoverSection } from './sections/cover-section'
import { MetaSection } from './sections/meta-section'
import { ImagesSection } from './sections/images-section'
import { ANIMATION_DELAY, INIT_DELAY } from '@/consts'

/** Type D MetaRail — Cover + Metadata + Images (Stitch soft-square panels). */
export function WriteSidebar() {
	return (
		<div className='write-meta-rail__stack flex w-full flex-col gap-5'>
			<CoverSection delay={INIT_DELAY + ANIMATION_DELAY * 0} />
			<div className='write-meta-panel'>
				<MetaSection delay={INIT_DELAY + ANIMATION_DELAY * 1} />
			</div>
			<div className='write-meta-panel'>
				<ImagesSection delay={INIT_DELAY + ANIMATION_DELAY * 2} />
			</div>
		</div>
	)
}
