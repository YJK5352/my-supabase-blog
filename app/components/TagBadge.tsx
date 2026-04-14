import Link from 'next/link'

interface TagBadgeProps {
  tag: string
  active?: boolean  // 当前是否处于选中状态
}

// 根据标签文字生成一个稳定的颜色（简单哈希）
function tagColor(tag: string): string {
  const colors = [
    'bg-blue-100 text-blue-700 hover:bg-blue-200',
    'bg-green-100 text-green-700 hover:bg-green-200',
    'bg-purple-100 text-purple-700 hover:bg-purple-200',
    'bg-orange-100 text-orange-700 hover:bg-orange-200',
    'bg-pink-100 text-pink-700 hover:bg-pink-200',
    'bg-teal-100 text-teal-700 hover:bg-teal-200',
    'bg-yellow-100 text-yellow-700 hover:bg-yellow-200',
    'bg-red-100 text-red-700 hover:bg-red-200',
  ]
  const index = [...tag].reduce((acc, c) => acc + c.charCodeAt(0), 0) % colors.length
  return colors[index]
}

export default function TagBadge({ tag, active = false }: TagBadgeProps) {
  const colorClass = active
    ? 'bg-gray-900 text-white hover:bg-gray-700'
    : tagColor(tag)

  return (
    <Link
      href={`/tags/${encodeURIComponent(tag)}`}
      className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full transition-colors ${colorClass}`}
    >
      {tag}
    </Link>
  )
}
