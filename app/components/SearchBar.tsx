'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useTransition } from 'react'

interface SearchBarProps {
  initialQuery?: string
}

export default function SearchBar({ initialQuery = '' }: SearchBarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const q = e.target.value
      const params = new URLSearchParams(searchParams.toString())
      if (q) {
        params.set('q', q)
      } else {
        params.delete('q')
      }
      // 搜索时清除标签筛选，避免两个条件叠加让结果为空
      params.delete('tag')
      startTransition(() => {
        router.replace(`/?${params.toString()}`)
      })
    },
    [router, searchParams]
  )

  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm select-none">
        🔍
      </span>
      <input
        type="text"
        defaultValue={initialQuery}
        onChange={handleChange}
        placeholder="搜索文章标题..."
        className={`w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors ${isPending ? 'opacity-60' : ''
          }`}
      />
    </div>
  )
}
