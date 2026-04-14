import Link from 'next/link'

export default function AboutPage() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors mb-10"
      >
        ← 返回首页
      </Link>

      <div className="flex items-center gap-5 mb-10">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-200 to-gray-400 dark:from-gray-700 dark:to-gray-500 flex items-center justify-center text-3xl select-none">
          ✍️
        </div>
        <div>
          <h1 className="text-2xl font-bold">关于我</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">博主 · 写作者</p>
        </div>
      </div>

      <div className="space-y-6 text-gray-700 dark:text-gray-300 leading-relaxed">
        <p>
          欢迎来到我的博客。这里是我记录思考、分享技术和生活感悟的地方。
        </p>
        <p>
          这个博客使用 <strong>Next.js 15</strong> 和 <strong>Supabase</strong> 构建，
          支持 Markdown 写作、标签分类、全文搜索等功能。
        </p>
        <p>
          如果你对某篇文章有想法，欢迎通过下方联系方式与我交流。
        </p>
      </div>

      <div className="mt-12 pt-8 border-t border-gray-100 dark:border-gray-800">
        <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">联系方式</h2>
        <div className="flex flex-col gap-2 text-sm text-gray-600 dark:text-gray-400">
          <span>📧 your@email.com</span>
          <span>🐙 github.com/yourusername</span>
        </div>
      </div>

      <div className="mt-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-sm px-4 py-2 rounded-lg hover:bg-gray-700 dark:hover:bg-gray-300 transition-colors"
        >
          浏览文章 →
        </Link>
      </div>
    </main>
  )
}
