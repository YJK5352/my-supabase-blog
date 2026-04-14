'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [serverError, setServerError] = useState('')
  const [resendLoading, setResendLoading] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setEmailError(''); setPasswordError(''); setServerError('')
    let hasError = false
    if (!email.includes('@')) { setEmailError('邮箱格式不正确'); hasError = true }
    if (password.length < 6) { setPasswordError('密码至少需要 6 个字符'); hasError = true }
    if (hasError) return

    setLoading(true)
    const supabase = createClient()
    const { data, error } = await supabase.auth.signUp({ email, password })
    setLoading(false)

    if (error) {
      if (error.message.includes('already registered') || error.message.includes('User already registered')) {
        setServerError('该邮箱已被注册，请直接登录。')
      } else {
        setServerError(`注册失败：${error.message}`)
      }
      return
    }

    if (data.user && !data.user.email_confirmed_at && !data.session) {
      router.push('/auth/login?message=注册成功！请先确认邮箱后再登录。')
      return
    }

    router.push('/')
  }

  const handleResendConfirmation = async () => {
    if (!email || !email.includes('@')) { setEmailError('请先填写邮箱地址'); return }
    setResendLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.resend({ type: 'signup', email })
    setResendLoading(false)
    if (error) { setServerError(`重发失败：${error.message}`) }
    else { setResendSuccess(true); setServerError('') }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">创建账号</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">注册后即可发布文章</p>
        </div>

        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm p-6">
          {serverError && (
            <div className="mb-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950 border border-red-100 dark:border-red-900 rounded-lg px-3 py-2.5">
              {serverError}
              {serverError.includes('已被注册') && (
                <div className="mt-2 flex gap-3">
                  <Link href="/auth/login" className="underline font-medium">前往登录</Link>
                  <button type="button" onClick={handleResendConfirmation} disabled={resendLoading}
                    className="underline font-medium disabled:opacity-50">
                    {resendLoading ? '发送中...' : '重发确认邮件'}
                  </button>
                </div>
              )}
            </div>
          )}
          {resendSuccess && (
            <div className="mb-4 text-sm text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950 border border-green-100 dark:border-green-900 rounded-lg px-3 py-2.5">
              确认邮件已重新发送，请检查收件箱。
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">邮箱</label>
              <input id="email" type="text" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm bg-gray-50 dark:bg-gray-800 dark:text-gray-100 focus:bg-white dark:focus:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-400 focus:border-transparent transition-colors" />
              {emailError && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{emailError}</p>}
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">密码</label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="至少 6 个字符"
                className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm bg-gray-50 dark:bg-gray-800 dark:text-gray-100 focus:bg-white dark:focus:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-400 focus:border-transparent transition-colors" />
              {passwordError && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{passwordError}</p>}
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-gray-700 dark:hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors mt-2">
              {loading ? '注册中...' : '注册'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-4">
          已有账号？{' '}
          <Link href="/auth/login" className="text-gray-900 dark:text-gray-100 font-medium hover:underline">登录</Link>
        </p>
      </div>
    </div>
  )
}
