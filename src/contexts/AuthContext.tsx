/*
 * 用户认证上下文 — 管理登录/注册/退出
 *
 * 通俗解释：就像一个"门卫"，记住当前是谁在用这个 App。
 * 登录后记住用户信息，退出时清除。
 * 整个应用的任何页面都能访问这个门卫的状态。
 */

import { createContext, useContext, useEffect, useState } from 'react'
import { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

// 定义这个上下文里存什么数据
interface AuthState {
  user: User | null          // 当前登录用户的信息（null = 没登录）
  session: Session | null    // 登录凭证（包含 token、过期时间等）
  loading: boolean           // 是否正在检查登录状态（页面加载时有一段检查时间）
  signUp: (email: string, password: string, nickname: string) => Promise<{ error?: string }>
  signIn: (email: string, password: string) => Promise<{ error?: string }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | undefined>(undefined)

// 认证提供者组件 — 包裹整个应用，让所有页面都能访问用户状态
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true) // 初始为 true，检查完变 false

  // 应用启动时：检查是否有已保存的登录状态
  useEffect(() => {
    // 获取当前的登录会话（如果用户之前登录过且未过期）
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false) // 检查完毕
    })

    // 监听登录状态变化（登录、退出、token 刷新等）
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  // ====== 注册 ======
  const signUp = async (email: string, password: string, nickname: string) => {
    try {
      // 第1步：在 Supabase 创建用户账号
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { nickname } // 把昵称存在用户的 metadata 里，触发器会自动同步到 profiles 表
        }
      })
      if (error) return { error: error.message }
      if (!data.user) return { error: '注册失败，请重试' }

      // 第2步：手动往 profiles 表插入一条昵称记录
      // （触发器可能还没执行完，所以手动补一次）
      await supabase.from('profiles').upsert({
        id: data.user.id,
        nickname: nickname,
        updated_at: new Date().toISOString()
      })

      return {} // 成功
    } catch (err: any) {
      return { error: err.message || '注册失败' }
    }
  }

  // ====== 登录 ======
  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        // 翻译常见错误为通俗中文
        if (error.message.includes('Invalid login credentials')) {
          return { error: '邮箱或密码错误' }
        }
        return { error: error.message }
      }
      return {} // 成功
    } catch (err: any) {
      return { error: err.message || '登录失败' }
    }
  }

  // ====== 退出 ======
  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setSession(null)
  }

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

// 自定义 Hook — 让各个页面方便获取用户状态
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth 必须在 AuthProvider 内部使用')
  return ctx
}
