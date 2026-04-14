'use client'

import { useState, useRef } from 'react'

interface CodeBlockProps {
  children?: React.ReactNode
  className?: string
}

export default function CodeBlock({ children, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)
  const preRef = useRef<HTMLPreElement>(null)

  const handleCopy = async () => {
    const text = preRef.current?.innerText ?? ''
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // 从 className 提取语言（如 "language-typescript"）
  const lang = className?.replace('language-', '') ?? ''

  return (
    <div className="relative group my-4">
      {lang && (
        <span className="absolute top-3 left-4 text-xs text-gray-500 font-mono select-none z-10">
          {lang}
        </span>
      )}
      <button
        onClick={handleCopy}
        className="absolute top-2.5 right-3 opacity-0 group-hover:opacity-100 transition-opacity text-xs px-2 py-1 rounded bg-gray-700 text-gray-300 hover:bg-gray-600 z-10"
      >
        {copied ? '已复制 ✓' : '复制'}
      </button>
      <pre
        ref={preRef}
        className={`hljs bg-gray-950 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm ${lang ? 'pt-8' : ''}`}
      >
        <code className={className}>{children}</code>
      </pre>
    </div>
  )
}
