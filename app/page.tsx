import Link from 'next/link'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import TagBadge from '@/app/components/TagBadge'
import SearchBar from '@/app/components/SearchBar'
import { calcReadingTime, extractExcerpt } from '@/lib/utils'

type Article = {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  tags: string[]
  published_at: string
  view_count: number | null
}

const PAGE_SIZE = 10

type PageProps = {
  searchParams: Promise<{ q?: string; tag?: string; page?: string }>
}

export default async function Home({ searchParams }: PageProps) {
  const { q, tag, page: pageParam } = await searchParams
  const page = Math.max(1, parseInt(pageParam ?? '1', 10) || 1)
  const start = (page - 1) * PAGE_SIZE
  const end = start + PAGE_SIZE - 1

  const supabase = await createClient()

  // 构建查询（带分页，只显示已发布文章）
  let query = supabase
    .from('articles')
    .select('id, title, slug, excerpt, content, tags, published_at, view_count', { count: 'exact' })
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .range(start, end)

  if (q) {
    query = query.ilike('title', `%${q}%`)
  }
  if (tag) {
    query = query.contains('tags', [tag])
  }

  const [{ data: articles, count: totalCount }, { data: { user } }, { data: allArticles }] = await Promise.all([
    query,
    supabase.auth.getUser(),
    // 查所有已发布文章的标签，用于展示标签云
    supabase.from('articles').select('tags').eq('status', 'published'),
  ])

  const totalPages = Math.ceil((totalCount ?? 0) / PAGE_SIZE)

  // 构建分页链接（保留现有 q 和 tag 参数）
  function buildPageUrl(targetPage: number) {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (tag) params.set('tag', tag)
    if (targetPage > 1) params.set('page', String(targetPage))
    const qs = params.toString()
    return qs ? `/?${qs}` : '/'
  }

  // 收集所有不重复的标签
  const allTags = [...new Set(
    (allArticles ?? []).flatMap((a: { tags: string[] }) => a.tags ?? [])
  )].sort()

  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      {/* 页头 */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">文章</h1>
          <p className="text-gray-500 mt-1 text-sm">所有已发布的文章</p>
        </div>
        {user && (
          <Link
            href="/articles/new"
            className="inline-flex items-center gap-1.5 bg-gray-900 text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            <span>＋</span> 发布文章
          </Link>
        )}
      </div>

      {/* 搜索框 */}
      <div className="mb-6">
        <Suspense>
          <SearchBar initialQuery={q} />
        </Suspense>
      </div>

      {/* 标签云 */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-8">
          {tag && (
            <Link
              href="/"
              className="inline-block text-xs font-medium px-2.5 py-1 rounded-full border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
            >
              × 清除筛选
            </Link>
          )}
          {allTags.map((t) => (
            <TagBadge key={t} tag={t} active={t === tag} />
          ))}
        </div>
      )}

      {/* 搜索/筛选状态提示 */}
      {(q || tag) && (
        <p className="text-sm text-gray-500 mb-4">
          {q && <span>搜索「{q}」</span>}
          {q && tag && <span> · </span>}
          {tag && <span>标签「{tag}」</span>}
          <span> 共 {totalCount ?? 0} 篇</span>
        </p>
      )}

      {/* 文章列表 */}
      {!articles || articles.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-4xl mb-3">📭</p>
          <p>{q || tag ? '没有找到匹配的文章' : '暂无文章'}</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {(articles as Article[]).map((article) => {
            const displayExcerpt = article.excerpt || extractExcerpt(article.content)
            const readingTime = calcReadingTime(article.content)
            return (
              <article key={article.id} className="py-6 group">
                <Link href={`/articles/${article.slug}`} className="block">
                  <h2 className="text-xl font-semibold text-gray-900 group-hover:text-blue-600 transition-colors mb-2">
                    {article.title}
                  </h2>
                  {displayExcerpt && (
                    <p className="text-gray-500 text-sm leading-relaxed mb-3 line-clamp-2">
                      {displayExcerpt}
                    </p>
                  )}
                </Link>
                <div className="flex items-center gap-3 flex-wrap">
                  <time className="text-xs text-gray-400">
                    {new Date(article.published_at).toLocaleDateString('zh-CN', {
                      year: 'numeric', month: 'long', day: 'numeric',
                    })}
                  </time>
                  <span className="text-xs text-gray-300">·</span>
                  <span className="text-xs text-gray-400">约 {readingTime} 分钟阅读</span>
                  {article.view_count != null && (
                    <>
                      <span className="text-xs text-gray-300">·</span>
                      <span className="text-xs text-gray-400">{article.view_count} 次阅读</span>
                    </>
                  )}
                  {article.tags?.length > 0 && (
                    <>
                      <span className="text-xs text-gray-300">·</span>
                      <div className="flex gap-1.5 flex-wrap">
                        {article.tags.map((t) => (
                          <TagBadge key={t} tag={t} active={t === tag} />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* 分页控件 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-10 pt-6 border-t border-gray-100">
          {page > 1 ? (
            <Link
              href={buildPageUrl(page - 1)}
              className="text-sm px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
            >
              ← 上一页
            </Link>
          ) : (
            <span className="text-sm px-4 py-2 rounded-lg border border-gray-100 text-gray-300 cursor-not-allowed">
              ← 上一页
            </span>
          )}
          <span className="text-sm text-gray-500">
            第 {page} 页 / 共 {totalPages} 页
          </span>
          {page < totalPages ? (
            <Link
              href={buildPageUrl(page + 1)}
              className="text-sm px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
            >
              下一页 →
            </Link>
          ) : (
            <span className="text-sm px-4 py-2 rounded-lg border border-gray-100 text-gray-300 cursor-not-allowed">
              下一页 →
            </span>
          )}
        </div>
      )}
    </main>
  )
}
