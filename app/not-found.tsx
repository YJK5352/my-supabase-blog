import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-8xl font-bold text-gray-200 dark:text-gray-800 select-none">404</p>
        <h1 className="text-2xl font-bold mt-4 mb-2">页面不存在</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">
          你访问的页面已被删除或从未存在过。
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/"
            className="px-5 py-2.5 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-lg text-sm font-medium hover:bg-gray-700 dark:hover:bg-gray-300 transition-colors"
          >
            返回首页
          </Link>
          <Link
            href="/about"
            className="px-5 py-2.5 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            关于我
          </Link>
        </div>
      </div>
    </main>
  )
}
