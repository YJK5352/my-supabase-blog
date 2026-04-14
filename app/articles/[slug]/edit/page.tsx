'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import MarkdownEditor from '@/app/components/MarkdownEditor'

export default function EditArticlePage() {
  const router = useRouter()
  const params = useParams<{ slug: string }>()
  const slug = params.slug

  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [tags, setTags] = useState('')
  const [content, setContent] = useState('')
  const [titleError, setTitleError] = useState('')
  const [contentError, setContentError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)
  const [articleId, setArticleId] = useState('')

  useEffect(() => {
    const load = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/login'); return }

      const { data: article } = await supabase.from('articles').select('*').eq('slug', slug).single()
      if (!article) { router.push('/'); return }
      if (article.user_id !== user.id) { router.push(`/articles/${slug}`); return }

      setArticleId(article.id)
      setTitle(article.title)
      setContent(article.content)
      setExcerpt(article.excerpt ?? '')
      setTags((article.tags ?? []).join(', '))
      setLoading(false)
    }
    load()
  }, [slug, router])

  const handleSubmit = async (e: React.FormEvent, status: 'published' | 'draft' = 'published') => {
    e.preventDefault()
    setTitleError(''); setContentError('')
    let valid = true
    if (!title.trim()) { setTitleError('标题不能为空'); valid = false }
    if (!content.trim()) { setContentError('内容不能为空'); valid = false }
    if (!valid) return

    const parsedTags = tags.split(',').map(t => t.trim()).filter(Boolean)

    setSubmitting(true)
    const supabase = createClient()
    const { error } = await supabase.from('articles').update({
      title,
      content,
      excerpt: excerpt.trim() || null,
      tags: parsedTags,
      status,
    }).eq('id', articleId)
    setSubmitting(false)

    if (error) { setTitleError('保存失败，请重试'); return }
    if (status === 'draft') {
      router.push('/drafts')
    } else {
      router.push(`/articles/${slug}`)
      router.refresh()
    }
  }

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-12 text-gray-400 text-sm">加载中...</div>
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">编辑文章</h1>
        <p className="text-gray-500 text-sm mt-1">修改后点击保存即可更新</p>
      </div>

      <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
        {/* 标题 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="title">
            标题
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
          />
          {titleError && <p className="text-red-500 text-xs mt-1.5">{titleError}</p>}
        </div>

        {/* 摘要 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="excerpt">
            摘要 <span className="text-gray-400 font-normal">（可选）</span>
          </label>
          <input
            id="excerpt"
            type="text"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="留空则自动从内容提取"
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
          />
        </div>

        {/* 标签 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5" htmlFor="tags">
            标签 <span className="text-gray-400 font-normal">（逗号分隔）</span>
          </label>
          <input
            id="tags"
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="技术, Next.js, Supabase"
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors"
          />
        </div>

        {/* 内容 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            内容（Markdown）
          </label>
          <MarkdownEditor value={content} onChange={setContent} error={contentError} />
        </div>

        <div className="flex gap-3 pt-2 flex-wrap">
          <button
            type="submit"
            disabled={submitting}
            onClick={(e) => handleSubmit(e, 'published')}
            className="bg-gray-900 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-700 disabled:opacity-50 transition-colors dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300"
          >
            {submitting ? '保存中...' : '保存修改'}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={(e) => handleSubmit(e as unknown as React.FormEvent, 'draft')}
            className="px-6 py-2.5 rounded-lg text-sm border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            {submitting ? '保存中...' : '保存为草稿'}
          </button>
          <button
            type="button"
            onClick={() => router.push(`/articles/${slug}`)}
            className="px-6 py-2.5 rounded-lg text-sm border border-gray-200 hover:bg-gray-50 transition-colors dark:border-gray-700 dark:hover:bg-gray-800"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  )
}
