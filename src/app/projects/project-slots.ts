export type ProjectSlot = {
	/** Rest (clustered) position */
	top: string
	left: string
	/** Hover expand position */
	expandTop: string
	expandLeft: string
	w: string
	h: string
	featured?: boolean
}

/**
 * Flower cluster with enough rest spacing so titles/links stay readable.
 * expand* = outward positions for hover bloom.
 */
export const PROJECT_SLOTS: ProjectSlot[] = [
	{ top: '32%', left: '36%', expandTop: '32%', expandLeft: '36%', w: '19rem', h: '19rem', featured: true },
	{ top: '12%', left: '18%', expandTop: '4%', expandLeft: '6%', w: '12.5rem', h: '12.5rem' },
	{ top: '10%', left: '56%', expandTop: '3%', expandLeft: '66%', w: '13rem', h: '12.5rem' },
	{ top: '38%', left: '14%', expandTop: '30%', expandLeft: '1%', w: '12rem', h: '12rem' },
	{ top: '34%', left: '64%', expandTop: '24%', expandLeft: '78%', w: '12.5rem', h: '12.5rem' },
	{ top: '56%', left: '20%', expandTop: '66%', expandLeft: '8%', w: '12rem', h: '12rem' },
	{ top: '54%', left: '58%', expandTop: '64%', expandLeft: '70%', w: '13rem', h: '12.5rem' },
	{ top: '62%', left: '40%', expandTop: '74%', expandLeft: '40%', w: '12rem', h: '11.5rem' }
]

export const PROJECT_SLOTS_TABLET: ProjectSlot[] = [
	{ top: '32%', left: '34%', expandTop: '32%', expandLeft: '34%', w: '16.5rem', h: '16.5rem', featured: true },
	{ top: '12%', left: '16%', expandTop: '5%', expandLeft: '4%', w: '11rem', h: '11rem' },
	{ top: '10%', left: '56%', expandTop: '4%', expandLeft: '66%', w: '11.5rem', h: '11rem' },
	{ top: '40%', left: '12%', expandTop: '32%', expandLeft: '1%', w: '10.5rem', h: '10.5rem' },
	{ top: '36%', left: '66%', expandTop: '26%', expandLeft: '78%', w: '11rem', h: '11rem' },
	{ top: '58%', left: '18%', expandTop: '68%', expandLeft: '6%', w: '10.5rem', h: '10.5rem' },
	{ top: '56%', left: '58%', expandTop: '66%', expandLeft: '70%', w: '11.5rem', h: '11rem' },
	{ top: '64%', left: '40%', expandTop: '76%', expandLeft: '40%', w: '10.5rem', h: '10.5rem' }
]

export function slotForIndex(index: number, tablet = false): ProjectSlot {
	const slots = tablet ? PROJECT_SLOTS_TABLET : PROJECT_SLOTS
	return slots[index % slots.length]
}
