'use client'

import Image from 'next/image'
import { motion } from 'motion/react'
import { INIT_DELAY } from '@/consts'
import { useMarkdownRender } from '@/hooks/use-markdown-render'
import { DetailTopChrome } from '@/components/site-nav/detail-top-chrome'
import { useConfigStore } from '@/app/(home)/stores/config-store'
import { DEFAULT_BIRD_AVATAR } from '@/lib/brand-assets'

type BlogPreviewProps = {
	markdown: string
	title: string
	tags: string[]
	date: string
	summary?: string
	cover?: string
	slug?: string
	/** Article detail: top chrome + centered glass article. No site rail / TOC. */
	withShell?: boolean
}

export function BlogPreview({ markdown, title, tags, date, summary, cover, withShell = false }: BlogPreviewProps) {
	const { content, loading } = useMarkdownRender(markdown)
	const { siteContent } = useConfigStore()
	const summaryInContent = siteContent.summaryInContent ?? false
	const authorName = siteContent.meta.username || 'Lila'

	if (loading) {
		return <div className='text-secondary flex h-full items-center justify-center text-sm'>渲染中...</div>
	}

	const articleBody = (
		<>
			<header className='detail-article__header'>
				<div className='detail-article__meta'>
					{tags.slice(0, 1).map(t => (
						<span key={t} className='detail-article__chip'>
							{t}
						</span>
					))}
					{tags.length === 0 && <span className='detail-article__chip'>Digital Garden</span>}
					<span className='text-secondary text-sm'>{date}</span>
				</div>
				<h1>{title}</h1>
				{summary && <p className='text-secondary text-base leading-relaxed'>{summary}</p>}
				<div className='detail-article__author'>
					<div className='detail-article__author-avatar'>
						<Image src={DEFAULT_BIRD_AVATAR} alt='author' width={48} height={48} />
					</div>
					<div>
						<p className='text-sm font-semibold text-[var(--ink)]'>{authorName}</p>
						<p className='text-secondary text-xs tracking-wider uppercase'>Digital Gardener</p>
					</div>
				</div>
			</header>

			{cover ? (
				<div className='relative mb-10 h-56 w-full overflow-hidden rounded-2xl md:h-80'>
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img src={cover} alt='' className='h-full w-full object-cover opacity-90' />
				</div>
			) : null}

			{summary && summaryInContent && !withShell && <div className='text-secondary mb-6 cursor-text text-center text-sm'>“{summary}”</div>}

			<div className='prose prose-lg mt-2 max-w-none cursor-text'>{content}</div>
		</>
	)

	if (withShell) {
		return (
			<div className='detail-page'>
				<DetailTopChrome title={title} />
				<motion.article
					initial={{ opacity: 0, y: 12 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: INIT_DELAY }}
					className='detail-article inner-panel'>
					<div className='detail-article__glow detail-article__glow--tr' />
					<div className='detail-article__glow detail-article__glow--bl' />
					{articleBody}
				</motion.article>
			</div>
		)
	}

	/* Write preview — no site rail; keep simple centered glass article */
	return (
		<div className='mx-auto flex max-w-[900px] justify-center px-6 pt-28 pb-12 max-sm:px-0'>
			<motion.article
				initial={{ opacity: 0, y: 12 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ delay: INIT_DELAY }}
				className='inner-panel bg-article w-full overflow-auto p-8 max-sm:rounded-none max-sm:border-x-0'>
				<div className='text-center text-2xl font-semibold text-[var(--ink)]'>{title}</div>
				<div className='text-secondary mt-4 flex flex-wrap items-center justify-center gap-3 px-8 text-center text-sm'>
					{tags.map(t => (
						<span key={t}>#{t}</span>
					))}
				</div>
				<div className='text-secondary mt-3 text-center text-sm'>{date}</div>
				{summary && summaryInContent && <div className='text-secondary mt-6 cursor-text text-center text-sm'>“{summary}”</div>}
				<div className='prose mt-6 max-w-none cursor-text'>{content}</div>
			</motion.article>
		</div>
	)
}
