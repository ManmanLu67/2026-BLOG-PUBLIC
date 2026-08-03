'use client'

import { ColorPicker } from '@/components/color-picker'
import type { SiteContent } from '../stores/config-store'
import {
	DEFAULT_ECOSYSTEM_PALETTE,
	normalizeEcosystemPalette,
	paletteFromSiteContent,
	themeFromPalette,
	type EcosystemPalette
} from '@/lib/ecosystem-palette'

interface ColorConfigProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
}

const PALETTE_FIELDS: {
	key: keyof Omit<EcosystemPalette, 'cardGlassOpacity'>
	label: string
	hint: string
}[] = [
	{ key: 'ink', label: '文字', hint: '标题与主文案 --ink' },
	{ key: 'mutedInk', label: '弱文字', hint: '眉题与次级标签 --muted-ink' },
	{ key: 'mint', label: '薄荷', hint: '软填充与 hover --mint' },
	{ key: 'mintDeep', label: '深薄荷', hint: '主按钮与强调 --mint-deep' },
	{ key: 'mintSoft', label: '薄荷浅色', hint: '轻容器底色 --mint-soft' },
	{ key: 'sun', label: '太阳', hint: '暖色强调 --sun' },
	{ key: 'drop', label: '水滴', hint: '冷色次强调 --drop' }
]

export function ColorConfig({ formData, setFormData }: ColorConfigProps) {
	const palette = paletteFromSiteContent(formData)

	const commitPalette = (nextPartial: Partial<EcosystemPalette>) => {
		const ecosystemPalette = normalizeEcosystemPalette({ ...palette, ...nextPartial })
		setFormData(prev => ({
			...prev,
			ecosystemPalette,
			theme: themeFromPalette(ecosystemPalette),
			backgroundColors: prev.backgroundColors
		}))
	}

	return (
		<div className='config-form space-y-6'>
			<p className='text-secondary text-sm'>编辑首页生态语义色。气泡背景使用站点固定默认色，不在此配置。</p>

			<div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
				{PALETTE_FIELDS.map(field => (
					<label key={field.key} className='config-field'>
						<span className='config-field__label'>{field.label}</span>
						<span className='config-field__hint'>{field.hint}</span>
						<div className='mt-2 flex items-center gap-3'>
							<ColorPicker value={palette[field.key]} onChange={value => commitPalette({ [field.key]: value })} />
							<code className='text-secondary text-xs'>{palette[field.key]}</code>
						</div>
					</label>
				))}
			</div>

			<label className='config-field'>
				<span className='config-field__label'>卡片玻璃透明度</span>
				<span className='config-field__hint'>仅影响兼容主题卡片色，范围 40%–80%</span>
				<div className='mt-3 flex items-center gap-3'>
					<input
						type='range'
						min={40}
						max={80}
						step={1}
						value={Math.round(palette.cardGlassOpacity * 100)}
						onChange={e => commitPalette({ cardGlassOpacity: Number(e.target.value) / 100 })}
						className='accent-[var(--mint-deep)] w-full'
					/>
					<span className='text-secondary w-12 text-right text-sm tabular-nums'>{Math.round(palette.cardGlassOpacity * 100)}%</span>
				</div>
			</label>

			<button type='button' className='config-pebble-btn config-pebble-btn--ghost' onClick={() => commitPalette(DEFAULT_ECOSYSTEM_PALETTE)}>
				恢复默认生态色
			</button>
		</div>
	)
}
