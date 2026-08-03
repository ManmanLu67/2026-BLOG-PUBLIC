'use client'

import { useState, useRef, useEffect, useCallback, type MouseEvent as ReactMouseEvent } from 'react'
import { motion } from 'motion/react'
import { toast } from 'sonner'
import { ProjectCard, type Project } from './components/project-card'
import CreateDialog from './components/create-dialog'
import { pushProjects } from './services/push-projects'
import { useAuthStore } from '@/hooks/use-auth'
import { useConfigStore } from '@/app/(home)/stores/config-store'
import initialList from './list.json'
import type { ImageItem } from './components/image-upload-dialog'
import { PageWithRail } from '@/components/site-nav/page-with-rail'
import { cn } from '@/lib/utils'
import { slotForIndex } from './project-slots'
import { ProjectsHoverBranch } from './components/projects-hover-branch'

export default function Page() {
	const [projects, setProjects] = useState<Project[]>(initialList as Project[])
	const [originalProjects, setOriginalProjects] = useState<Project[]>(initialList as Project[])
	const [isEditMode, setIsEditMode] = useState(false)
	const [isSaving, setIsSaving] = useState(false)
	const [editingProject, setEditingProject] = useState<Project | null>(null)
	const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
	const [imageItems, setImageItems] = useState<Map<string, ImageItem>>(new Map())
	const [isTablet, setIsTablet] = useState(false)
	const [hoveredUrl, setHoveredUrl] = useState<string | null>(null)
	const [stageSize, setStageSize] = useState({ w: 0, h: 0 })
	const [branchEnds, setBranchEnds] = useState<{ from: { x: number; y: number } | null; to: { x: number; y: number } | null }>({
		from: null,
		to: null
	})
	const keyInputRef = useRef<HTMLInputElement>(null)
	const stageRef = useRef<HTMLDivElement>(null)
	const hoverLeaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

	const { isAuth, setPrivateKey } = useAuthStore()
	const { siteContent } = useConfigStore()
	const hideEditButton = siteContent.hideEditButton ?? false

	const clearHoverLeaveTimer = () => {
		if (hoverLeaveTimer.current) {
			clearTimeout(hoverLeaveTimer.current)
			hoverLeaveTimer.current = null
		}
	}

	const enterProject = useCallback((url: string) => {
		clearHoverLeaveTimer()
		setHoveredUrl(url)
	}, [])

	const leaveProject = useCallback((url: string, e: ReactMouseEvent<HTMLElement>) => {
		const next = e.relatedTarget
		if (next instanceof Element) {
			const still = next.closest(`[data-project-url="${CSS.escape(url)}"]`)
			if (still) return
		}
		clearHoverLeaveTimer()
		hoverLeaveTimer.current = setTimeout(() => {
			setHoveredUrl(prev => (prev === url ? null : prev))
			hoverLeaveTimer.current = null
		}, 40)
	}, [])

	useEffect(() => {
		return () => clearHoverLeaveTimer()
	}, [])

	useEffect(() => {
		const mq = window.matchMedia('(min-width: 768px) and (max-width: 1023px)')
		const sync = () => setIsTablet(mq.matches)
		sync()
		mq.addEventListener('change', sync)
		return () => mq.removeEventListener('change', sync)
	}, [])

	useEffect(() => {
		const stage = stageRef.current
		if (!stage) return
		const measure = () => {
			const rect = stage.getBoundingClientRect()
			setStageSize({ w: rect.width, h: rect.height })
		}
		measure()
		const ro = new ResizeObserver(measure)
		ro.observe(stage)
		return () => ro.disconnect()
	}, [])

	useEffect(() => {
		const stage = stageRef.current
		if (!stage || !hoveredUrl) {
			setBranchEnds({ from: null, to: null })
			return
		}

		const featured = stage.querySelector<HTMLElement>('[data-project-visual][data-featured="true"]')
		const hovered = stage.querySelector<HTMLElement>(`[data-project-visual][data-project-url="${CSS.escape(hoveredUrl)}"]`)
		if (!featured || !hovered || featured === hovered) {
			setBranchEnds({ from: null, to: null })
			return
		}

		const stageRect = stage.getBoundingClientRect()
		const fr = featured.getBoundingClientRect()
		const hr = hovered.getBoundingClientRect()
		setBranchEnds({
			from: { x: fr.left - stageRect.left + fr.width / 2, y: fr.top - stageRect.top + fr.height / 2 },
			to: { x: hr.left - stageRect.left + hr.width / 2, y: hr.top - stageRect.top + hr.height / 2 }
		})
	}, [hoveredUrl, stageSize, projects, isTablet])

	const handleUpdate = (updatedProject: Project, oldProject: Project, imageItem?: ImageItem) => {
		setProjects(prev => prev.map(p => (p.url === oldProject.url ? updatedProject : p)))
		if (imageItem) {
			setImageItems(prev => {
				const newMap = new Map(prev)
				newMap.set(updatedProject.url, imageItem)
				return newMap
			})
		}
	}

	const handleAdd = () => {
		setEditingProject(null)
		setIsCreateDialogOpen(true)
	}

	const handleSaveProject = (updatedProject: Project) => {
		if (editingProject) {
			const updated = projects.map(p => (p.url === editingProject.url ? updatedProject : p))
			setProjects(updated)
		} else {
			setProjects([...projects, updatedProject])
		}
	}

	const handleDelete = (project: Project) => {
		if (confirm(`确定要删除 ${project.name} 吗？`)) {
			setProjects(projects.filter(p => p.url !== project.url))
		}
	}

	const handleChoosePrivateKey = async (file: File) => {
		try {
			const text = await file.text()
			setPrivateKey(text)
			await handleSave()
		} catch (error) {
			console.error('Failed to read private key:', error)
			toast.error('读取密钥文件失败')
		}
	}

	const handleSaveClick = () => {
		if (!isAuth) {
			keyInputRef.current?.click()
		} else {
			handleSave()
		}
	}

	const handleSave = async () => {
		setIsSaving(true)

		try {
			await pushProjects({
				projects,
				imageItems
			})

			setOriginalProjects(projects)
			setImageItems(new Map())
			setIsEditMode(false)
			toast.success('保存成功！')
		} catch (error: any) {
			console.error('Failed to save:', error)
			toast.error(`保存失败: ${error?.message || '未知错误'}`)
		} finally {
			setIsSaving(false)
		}
	}

	const handleCancel = () => {
		setProjects(originalProjects)
		setImageItems(new Map())
		setIsEditMode(false)
	}

	const buttonText = isAuth ? '保存' : '导入密钥'

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (!isEditMode && (e.ctrlKey || e.metaKey) && e.key === ',') {
				e.preventDefault()
				setIsEditMode(true)
			}
		}

		window.addEventListener('keydown', handleKeyDown)
		return () => {
			window.removeEventListener('keydown', handleKeyDown)
		}
	}, [isEditMode])

	return (
		<>
			<input
				ref={keyInputRef}
				type='file'
				accept='.pem'
				className='hidden'
				onChange={async e => {
					const f = e.target.files?.[0]
					if (f) await handleChoosePrivateKey(f)
					if (e.currentTarget) e.currentTarget.value = ''
				}}
			/>

			<PageWithRail title='Projects' forceActive='projects'>
				<div ref={stageRef} className='projects-float projects-float--cluster'>
					<ProjectsHoverBranch from={branchEnds.from} to={branchEnds.to} width={stageSize.w} height={stageSize.h} />
					{projects.map((project, i) => {
						const slot = slotForIndex(i, isTablet)
						const featured = i === 0 || Boolean(slot.featured)
						const active = hoveredUrl === project.url
						const expanded = active && !featured
						const zHit = active ? 27 : featured ? 18 : 10 + i
						const zVisual = active ? 28 : featured ? 19 : 11 + i
						return (
							<div key={project.url} className='projects-float__pair'>
								<div
									data-project-hit
									data-project-url={project.url}
									data-featured={featured ? 'true' : 'false'}
									className={cn('projects-float__hit', featured && 'projects-float__hit--featured', active && 'is-active')}
									style={{
										top: slot.top,
										left: slot.left,
										width: slot.w,
										height: slot.h,
										zIndex: zHit
									}}
									onMouseEnter={() => enterProject(project.url)}
									onMouseLeave={e => leaveProject(project.url, e)}
								/>
								<div
									data-project-visual
									data-project-url={project.url}
									data-featured={featured ? 'true' : 'false'}
									className={cn(
										'projects-float__visual',
										featured && 'projects-float__visual--featured',
										expanded && 'is-expanded',
										active && 'is-active'
									)}
									style={{
										top: expanded ? slot.expandTop : slot.top,
										left: expanded ? slot.expandLeft : slot.left,
										width: slot.w,
										height: slot.h,
										zIndex: zVisual
									}}
									onMouseEnter={() => enterProject(project.url)}
									onMouseLeave={e => leaveProject(project.url, e)}>
									<div className='projects-float__drift' style={{ animationDelay: `${(i % 5) * 0.7}s` }}>
										<div className='projects-float__blob blob-shape-1'>
											<ProjectCard
												project={project}
												isEditMode={isEditMode}
												onUpdate={handleUpdate}
												onDelete={() => handleDelete(project)}
												floating
												featured={featured}
											/>
										</div>
									</div>
								</div>
							</div>
						)
					})}
				</div>
			</PageWithRail>

			<motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} className='fixed top-4 right-6 z-20 flex gap-3 max-sm:hidden'>
				{isEditMode ? (
					<>
						<motion.button
							whileHover={{ scale: 1.05 }}
							whileTap={{ scale: 0.95 }}
							onClick={handleCancel}
							disabled={isSaving}
							className='config-pebble-btn config-pebble-btn--ghost'>
							取消
						</motion.button>
						<motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleAdd} className='config-pebble-btn config-pebble-btn--ghost'>
							添加
						</motion.button>
						<motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleSaveClick} disabled={isSaving} className='config-pebble-btn'>
							{isSaving ? '保存中...' : buttonText}
						</motion.button>
					</>
				) : (
					!hideEditButton && (
						<motion.button
							whileHover={{ scale: 1.05 }}
							whileTap={{ scale: 0.95 }}
							onClick={() => setIsEditMode(true)}
							className='config-pebble-btn config-pebble-btn--ghost'>
							编辑
						</motion.button>
					)
				)}
			</motion.div>

			{isCreateDialogOpen && <CreateDialog project={editingProject} onClose={() => setIsCreateDialogOpen(false)} onSave={handleSaveProject} />}
		</>
	)
}
