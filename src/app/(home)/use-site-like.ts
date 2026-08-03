'use client'

import { useCallback, useState } from 'react'
import useSWR from 'swr'
import { toast } from 'sonner'
import { BLOG_SLUG_KEY } from '@/consts'

const ENDPOINT = process.env.NEXT_PUBLIC_LIKE_API_URL || 'https://blog-liker.yysuni1001.workers.dev/api/like'

export function useSiteLike(slug = 'home') {
	const likeSlug = BLOG_SLUG_KEY + slug
	const [liked, setLiked] = useState(false)

	const fetcher = useCallback(async (url: string): Promise<number | null> => {
		const res = await fetch(url, { method: 'GET', cache: 'no-store' })
		if (!res.ok) return null
		const data = await res.json().catch(() => ({}))
		return typeof data?.count === 'number' ? data.count : null
	}, [])

	const { data: fetchedCount, mutate } = useSWR(
		likeSlug ? `${ENDPOINT}?slug=${encodeURIComponent(likeSlug)}` : null,
		fetcher,
		{ revalidateOnFocus: false, dedupingInterval: 1000 * 10 }
	)

	const handleLike = useCallback(async () => {
		if (!likeSlug || liked) return
		setLiked(true)
		try {
			const url = `${ENDPOINT}?slug=${encodeURIComponent(likeSlug)}`
			const res = await fetch(url, { method: 'POST' })
			const data = await res.json().catch(() => ({}))
			if (data.reason == 'rate_limited') toast('今天已经点过赞啦')
			const value = typeof data?.count === 'number' ? data.count : (fetchedCount ?? 0) + 1
			await mutate(value, { revalidate: false })
		} catch {
			// ignore
		}
	}, [likeSlug, liked, fetchedCount, mutate])

	const count = typeof fetchedCount === 'number' ? fetchedCount : null

	return { count, liked, handleLike }
}
