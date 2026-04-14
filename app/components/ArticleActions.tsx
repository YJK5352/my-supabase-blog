'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

interface ArticleActionsProps {
  slug: string
  articleId: string
}

export default function ArticleActions({ slug, articleId }: ArticleActionsProps) {
  const router = useRouter()
  const [showConfirm, setShowConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    const supabase = createClient()
    await supabase.from('articles').delete().eq('id', articleId)
    router.push('/')
    router.refresh()
  }

  return (
    <>
      <div className="flex gap-3">
        <Link
          href={`/articles/${slug}/edit`}
          className="text-sm px-3 py-1.5 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
        >
          编辑
        </Link>
        <button
          onClick={() => setShowConfirm(true)}
          className="text-sm px-3 py-1.5 border border-red-300 text-red-600 rounded hover:bg-red-50 transition-colors"
        >
          删除
        </button>
      </div>

      {/* 确认弹窗 */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full mx-4">
            <h2 className="text-lg font-semibold mb-2">确认删除</h2>
            <p className="text-gray-600 text-sm mb-6">
              删除后无法恢复，确定要删除这篇文章吗？
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={deleting}
                className="px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? '删除中...' : '确认删除'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
