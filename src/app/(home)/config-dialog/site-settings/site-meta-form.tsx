'use client'

import type { SiteContent } from '../../stores/config-store'

interface SiteMetaFormProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
}

export function SiteMetaForm({ formData, setFormData }: SiteMetaFormProps) {
	return (
		<>
			<div className='grid grid-cols-2 gap-3'>
				<label className='config-field'>
					<span className='config-field__label'>站点标题</span>
					<input
						type='text'
						value={formData.meta.title}
						onChange={e => setFormData({ ...formData, meta: { ...formData.meta, title: e.target.value } })}
					/>
				</label>

				<label className='config-field'>
					<span className='config-field__label'>用户名</span>
					<input
						type='text'
						value={formData.meta.username || ''}
						onChange={e => setFormData({ ...formData, meta: { ...formData.meta, username: e.target.value } })}
					/>
				</label>
			</div>

			<label className='config-field'>
				<span className='config-field__label'>站点描述</span>
				<textarea
					value={formData.meta.description}
					onChange={e => setFormData({ ...formData, meta: { ...formData.meta, description: e.target.value } })}
					rows={3}
				/>
			</label>
		</>
	)
}
