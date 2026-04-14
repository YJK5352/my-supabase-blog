/**
 * 计算文章阅读时间（分钟）
 * 按平均 200 字/分钟估算，最少返回 1 分钟
 */
export function calcReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

/**
 * 从 Markdown 内容提取纯文本摘要
 * 去除常见 Markdown 语法后截取前 maxLength 个字符
 */
export function extractExcerpt(content: string, maxLength = 120): string {
  const plain = content
    .replace(/```[\s\S]*?```/g, '')   // 去除代码块
    .replace(/`[^`]*`/g, '')          // 去除行内代码
    .replace(/!\[.*?\]\(.*?\)/g, '')  // 去除图片
    .replace(/\[([^\]]*)\]\(.*?\)/g, '$1') // 链接只保留文字
    .replace(/^#{1,6}\s+/gm, '')      // 去除标题符号
    .replace(/[*_~>|]/g, '')          // 去除强调、引用、表格符号
    .replace(/\n+/g, ' ')             // 换行转空格
    .trim()

  return plain.length > maxLength ? plain.slice(0, maxLength) + '...' : plain
}
