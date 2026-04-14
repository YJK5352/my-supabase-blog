/**
 * 草稿箱页面
 *
 * 在 Supabase 控制台执行以下 SQL 以支持草稿功能：
 *
 * alter table articles add column if not exists status text default 'published';
 *
 * -- 更新 RLS select 策略，允许作者查看自己的草稿：
 * drop policy if exists "articles_select" on articles;
 * create policy "articles_select" on articles for select using (status = 'published' OR auth.uid() = user_id);
 */

import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export const metadata = {
  title: '草稿箱',
}

export default async function DraftsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: drafts } = await supabase
    .from('articles')
    .select('id, title, slug, published_at')
    .eq('user_id', user.id)
    .eq('status', 'draft')
    .order('published_at', { ascending: false })

  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight dark:text-white">草稿箱</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            仅自己可见的未发布文章
          </p>
        </div>
        <Link
          href="/articles/new"
          className="inline-flex items-center gap-1.5 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-sm px-4 py-2 rounded-lg hover:bg-gray-700 dark:hover:bg-gray-300 transition-colors"
        >
          <span>＋</span> 新建文章
        </Link>
      </div>

      {!drafts || drafts.length === 0 ? (
        <div className="text-center py-20 text-gray-400 dark:text-gray-500">
          <p className="text-4xl mb-3">📝</p>
          <p>暂无草稿</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {drafts.map((draft) => (
            <div key={draft.id} className="py-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-gray-900 dark:text-white truncate">
                  {draft.title}
                </h2>
                <time className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 block">
                  {new Date(draft.published_at).toLocaleDateString('zh-CN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </time>
              </div>
              <Link
                href={`/articles/${draft.slug}/edit`}
                className="shrink-0 text-sm px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                编辑
              </Link>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
