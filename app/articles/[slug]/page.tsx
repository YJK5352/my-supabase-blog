import { notFound } from 'next/navigation'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'
import type { Metadata } from 'next'
import rehypeHighlight from 'rehype-highlight'
import { createClient } from '@/lib/supabase/server'
import ArticleActions from '@/app/components/ArticleActions'
import TagBadge from '@/app/components/TagBadge'
import CodeBlock from '@/app/components/CodeBlock'
import ReadingProgress from '@/app/components/ReadingProgress'
import ViewCounter from '@/app/components/ViewCounter'
import { calcReadingTime, extractExcerpt } from '@/lib/utils'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data: article } = await supabase
    .from('articles')
    .select('title, excerpt, content, tags')
    .eq('slug', slug)
    .single()

  if (!article) return { title: '文章不存在' }

  const description = article.excerpt || extractExcerpt(article.content, 160)

  return {
    title: `${article.title} | My Blog`,
    description,
    openGraph: {
      title: article.title,
      description,
      type: 'article',
    },
  }
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()

  const [{ data: article, error }, { data: { user } }] = await Promise.all([
    supabase.from('articles').select('*').eq('slug', slug).single(),
    supabase.auth.getUser(),
  ])

  if (!article || error) notFound()

  const isAuthor = user?.id === article.user_id
  const readingTime = calcReadingTime(article.content)

  // 相关文章：同标签，排除当前文章，最多 3 篇
  let relatedArticles: { id: string; title: string; slug: string; published_at: string }[] = []
  if (article.tags?.length > 0) {
    const { data } = await supabase
      .from('articles')
      .select('id, title, slug, published_at')
      .contains('tags', article.tags.slice(0, 1))
      .neq('id', article.id)
      .order('published_at', { ascending: false })
      .limit(3)
    relatedArticles = data ?? []
  }

  const mdComponents: Components = {
    code({ className, children, ...props }) {
      const isBlock = className?.startsWith('language-')
      if (isBlock) {
        return <CodeBlock className={className}>{children}</CodeBlock>
      }
      return <code className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 px-1.5 py-0.5 rounded text-[0.875em] font-mono" {...props}>{children}</code>
    },
    pre({ children }) {
      // pre 由 CodeBlock 内部处理，这里直接透传
      return <>{children}</>
    },
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      <ReadingProgress />
      <ViewCounter articleId={article.id} />
      {/* 返回链接 */}
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 transition-colors mb-8"
      >
        ← 返回列表
      </Link>

      {/* 文章头部 */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight leading-tight">{article.title}</h1>
          {isAuthor && <ArticleActions slug={article.slug} articleId={article.id} />}
        </div>

        {/* 元信息：时间 + 阅读时间 */}
        <div className="flex items-center gap-3 mt-3 text-sm text-gray-400">
          <time>
            {new Date(article.published_at).toLocaleDateString('zh-CN', {
              year: 'numeric', month: 'long', day: 'numeric',
            })}
          </time>
          <span>·</span>
          <span>约 {readingTime} 分钟阅读</span>
          {article.view_count != null && (
            <>
              <span>·</span>
              <span>{article.view_count} 次阅读</span>
            </>
          )}
        </div>

        {/* 标签 */}
        {article.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {article.tags.map((tag: string) => (
              <TagBadge key={tag} tag={tag} />
            ))}
          </div>
        )}
      </div>

      <hr className="border-gray-100 mb-8" />

      {/* 文章正文 */}
      <div className="text-gray-800 leading-relaxed
        [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mt-8 [&_h1]:mb-4
        [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-7 [&_h2]:mb-3
        [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-6 [&_h3]:mb-2
        [&_p]:mb-4 [&_p]:leading-7
        [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ul]:space-y-1
        [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_ol]:space-y-1
        [&_code]:bg-gray-100 [&_code]:text-gray-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-[0.875em] [&_code]:font-mono
        [&_pre]:bg-gray-950 [&_pre]:text-gray-100 [&_pre]:p-4 [&_pre]:rounded-lg [&_pre]:overflow-x-auto [&_pre]:mb-4 [&_pre]:text-sm
        [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit
        [&_blockquote]:border-l-4 [&_blockquote]:border-gray-200 [&_blockquote]:pl-4 [&_blockquote]:text-gray-500 [&_blockquote]:italic [&_blockquote]:mb-4
        [&_a]:text-blue-600 [&_a]:underline [&_a]:underline-offset-2 [&_a]:hover:text-blue-800
        [&_strong]:font-semibold [&_em]:italic
        [&_hr]:border-gray-200 [&_hr]:my-6">
        <ReactMarkdown components={mdComponents} rehypePlugins={[rehypeHighlight]}>{article.content}</ReactMarkdown>
      </div>

      {/* 相关文章 */}
      {relatedArticles.length > 0 && (
        <div className="mt-16 pt-8 border-t border-gray-100 dark:border-gray-800">
          <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">相关文章</h2>
          <div className="space-y-3">
            {relatedArticles.map((r) => (
              <Link key={r.id} href={`/articles/${r.slug}`}
                className="flex items-center justify-between group py-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                <span className="text-sm font-medium group-hover:underline">{r.title}</span>
                <span className="text-xs text-gray-400 ml-4 shrink-0">
                  {new Date(r.published_at).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 底部导航 */}
      <div className="mt-12 pt-8 border-t border-gray-100 dark:border-gray-800">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
          ← 返回文章列表
        </Link>
      </div>
    </main>
  )
}
