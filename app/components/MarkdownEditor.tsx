'use client'

import { useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  error?: string
}

type ToolbarAction = {
  label: string
  title: string
  action: (text: string, selStart: number, selEnd: number) => { newText: string; newCursor: number }
}

const TOOLBAR: ToolbarAction[] = [
  {
    label: 'B', title: '粗体',
    action: (text, s, e) => {
      const sel = text.slice(s, e) || '粗体文字'
      const newText = text.slice(0, s) + `**${sel}**` + text.slice(e)
      return { newText, newCursor: s + sel.length + 4 }
    },
  },
  {
    label: 'I', title: '斜体',
    action: (text, s, e) => {
      const sel = text.slice(s, e) || '斜体文字'
      const newText = text.slice(0, s) + `*${sel}*` + text.slice(e)
      return { newText, newCursor: s + sel.length + 2 }
    },
  },
  {
    label: 'H1', title: '一级标题',
    action: (text, s) => {
      const lineStart = text.lastIndexOf('\n', s - 1) + 1
      const newText = text.slice(0, lineStart) + '# ' + text.slice(lineStart)
      return { newText, newCursor: s + 2 }
    },
  },
  {
    label: 'H2', title: '二级标题',
    action: (text, s) => {
      const lineStart = text.lastIndexOf('\n', s - 1) + 1
      const newText = text.slice(0, lineStart) + '## ' + text.slice(lineStart)
      return { newText, newCursor: s + 3 }
    },
  },
  {
    label: '—', title: '分割线',
    action: (text, s) => {
      const newText = text.slice(0, s) + '\n\n---\n\n' + text.slice(s)
      return { newText, newCursor: s + 7 }
    },
  },
  {
    label: '🔗', title: '链接',
    action: (text, s, e) => {
      const sel = text.slice(s, e) || '链接文字'
      const newText = text.slice(0, s) + `[${sel}](url)` + text.slice(e)
      return { newText, newCursor: s + sel.length + 3 }
    },
  },
  {
    label: '`', title: '行内代码',
    action: (text, s, e) => {
      const sel = text.slice(s, e) || 'code'
      const newText = text.slice(0, s) + '`' + sel + '`' + text.slice(e)
      return { newText, newCursor: s + sel.length + 2 }
    },
  },
  {
    label: '```', title: '代码块',
    action: (text, s, e) => {
      const sel = text.slice(s, e) || '// 代码'
      const newText = text.slice(0, s) + '```\n' + sel + '\n```' + text.slice(e)
      return { newText, newCursor: s + sel.length + 8 }
    },
  },
  {
    label: '•', title: '无序列表',
    action: (text, s) => {
      const lineStart = text.lastIndexOf('\n', s - 1) + 1
      const newText = text.slice(0, lineStart) + '- ' + text.slice(lineStart)
      return { newText, newCursor: s + 2 }
    },
  },
  {
    label: '1.', title: '有序列表',
    action: (text, s) => {
      const lineStart = text.lastIndexOf('\n', s - 1) + 1
      const newText = text.slice(0, lineStart) + '1. ' + text.slice(lineStart)
      return { newText, newCursor: s + 3 }
    },
  },
  {
    label: '❝', title: '引用',
    action: (text, s) => {
      const lineStart = text.lastIndexOf('\n', s - 1) + 1
      const newText = text.slice(0, lineStart) + '> ' + text.slice(lineStart)
      return { newText, newCursor: s + 2 }
    },
  },
]

export default function MarkdownEditor({ value, onChange, error }: MarkdownEditorProps) {
  const [tab, setTab] = useState<'write' | 'preview'>('write')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const applyAction = (action: ToolbarAction) => {
    const ta = textareaRef.current
    if (!ta) return
    const s = ta.selectionStart
    const e = ta.selectionEnd
    const { newText, newCursor } = action.action(value, s, e)
    onChange(newText)
    // 恢复光标位置
    requestAnimationFrame(() => {
      ta.focus()
      ta.setSelectionRange(newCursor, newCursor)
    })
  }

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-gray-900">
      {/* Tab 切换 */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-2">
        <div className="flex">
          <button
            type="button"
            onClick={() => setTab('write')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${tab === 'write' ? 'bg-white border-b-2 border-gray-900 text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            编写
          </button>
          <button
            type="button"
            onClick={() => setTab('preview')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${tab === 'preview' ? 'bg-white border-b-2 border-gray-900 text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            预览
          </button>
        </div>
      </div>

      {/* 工具栏（仅编写模式显示） */}
      {tab === 'write' && (
        <div className="flex flex-wrap gap-1 px-3 py-2 border-b border-gray-100 bg-gray-50">
          {TOOLBAR.map((item) => (
            <button
              key={item.title}
              type="button"
              title={item.title}
              onClick={() => applyAction(item)}
              className="px-2 py-1 text-xs font-mono font-medium text-gray-600 hover:bg-gray-200 rounded transition-colors min-w-[28px]"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {/* 编写区 */}
      {tab === 'write' && (
        <textarea
          ref={textareaRef}
          rows={16}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={'用 Markdown 写文章内容...\n\n支持 **粗体**、*斜体*、# 标题、- 列表、`代码` 等语法\n也可以使用上方工具栏快速插入格式'}
          className="w-full px-4 py-3 text-sm font-mono resize-y focus:outline-none bg-white"
        />
      )}

      {/* 预览区 */}
      {tab === 'preview' && (
        <div className="min-h-[300px] px-4 py-4 bg-white">
          {value.trim() ? (
            <div className="text-gray-800 leading-relaxed
              [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mb-3 [&_h1]:mt-5
              [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mb-2 [&_h2]:mt-4
              [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mb-2 [&_h3]:mt-3
              [&_p]:mb-3 [&_p]:leading-7
              [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3
              [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3
              [&_li]:mb-1
              [&_code]:bg-gray-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-sm [&_code]:font-mono
              [&_pre]:bg-gray-950 [&_pre]:text-gray-100 [&_pre]:p-4 [&_pre]:rounded-lg [&_pre]:overflow-x-auto [&_pre]:mb-3 [&_pre]:text-sm
              [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit
              [&_blockquote]:border-l-4 [&_blockquote]:border-gray-300 [&_blockquote]:pl-4 [&_blockquote]:text-gray-500 [&_blockquote]:italic [&_blockquote]:mb-3
              [&_a]:text-blue-600 [&_a]:underline
              [&_strong]:font-bold [&_em]:italic
              [&_hr]:border-gray-200 [&_hr]:my-4">
              <ReactMarkdown>{value}</ReactMarkdown>
            </div>
          ) : (
            <p className="text-gray-400 text-sm">还没有内容，切换到「编写」标签开始写作。</p>
          )}
        </div>
      )}

      {error && <p className="text-red-500 text-sm px-4 py-2 bg-red-50 border-t border-red-100">{error}</p>}
    </div>
  )
}
