import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import TagBadge from '@/app/components/TagBadge'
import { calcReadingTime, extractExcerpt } from '@/lib/utils'

type Article = {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  tags: string[]
  published_at: string
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>
}) {
  const { tag } = await params
  const decodedTag = decodeURIComponent(tag)
  const supabase = await createClient()

  const { data: articles } = await supabase
    .from('articles')
    .select('id, title, slug, excerpt, content, tags, published_at')
    .contains('tags', [decodedTag])
    .order('published_at', { ascending: false })

  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      {/* 返回链接 */}
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 transition-colors mb-8"
      >
        ← 返回首页
      </Link>

      {/* 页头 */}
      <div className="flex items-center gap-3 mb-8">
        <h1 className="text-2xl font-bold">标签：</h1>
        <TagBadge tag={decodedTag} active />
        <span className="text-gray-400 text-sm">{articles?.length ?? 0} 篇文章</span>
      </div>

      {/* 文章列表 */}
      {!articles || articles.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-4xl mb-3">🏷️</p>
          <p>该标签下暂无文章</p>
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
                  {article.tags?.length > 0 && (
                    <>
                      <span className="text-xs text-gray-300">·</span>
                      <div className="flex gap-1.5 flex-wrap">
                        {article.tags.map((t) => (
                          <TagBadge key={t} tag={t} active={t === decodedTag} />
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
    </main>
  )
}
