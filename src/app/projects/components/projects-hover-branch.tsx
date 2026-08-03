'use client'

type ProjectsHoverBranchProps = {
	from: { x: number; y: number } | null
	to: { x: number; y: number } | null
	width: number
	height: number
}

function branchPath(from: { x: number; y: number }, to: { x: number; y: number }) {
	const mx = (from.x + to.x) / 2
	const my = (from.y + to.y) / 2
	const dx = to.x - from.x
	const dy = to.y - from.y
	const len = Math.max(1, Math.hypot(dx, dy))
	const ox = (-dy / len) * Math.min(56, len * 0.22)
	const oy = (dx / len) * Math.min(56, len * 0.22)
	return `M ${from.x} ${from.y} Q ${mx + ox} ${my + oy} ${to.x} ${to.y}`
}

export function ProjectsHoverBranch({ from, to, width, height }: ProjectsHoverBranchProps) {
	if (!from || !to || width <= 0 || height <= 0) return null

	return (
		<svg className='projects-hover-branch' width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden>
			<path d={branchPath(from, to)} className='projects-hover-branch__path' />
		</svg>
	)
}
