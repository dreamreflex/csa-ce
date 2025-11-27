import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import http from '@/services/http'
import * as api from '@/services/api'
import type { User } from '@/types/api'

type AuthContextValue = {
  token: string | null
  user: User | null
  loading: boolean
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>
  oauthLogin: (token: string, user: User, remember?: boolean) => void
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readToken(): string | null {
  try {
    // 优先从localStorage读取（记住我）
    const localToken = localStorage.getItem('token')
    if (localToken) return localToken
    
    // 其次从sessionStorage读取（不记住我）
    const sessionToken = sessionStorage.getItem('token')
    if (sessionToken) return sessionToken
    
    return null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => readToken())
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(false)

  // 同步token到http客户端
  useEffect(() => {
    http.setToken(token)
  }, [token])

  // 初始化时获取用户信息（仅在页面刷新时）
  const [initialized, setInitialized] = useState(false)
  useEffect(() => {
    if (initialized) return
    
    const initUser = async () => {
      if (token && !user) {
        try {
          const userData = await api.getCurrentUser()
          setUser(userData)
        } catch (error) {
          // Token无效，清除登录状态
          console.error('初始化用户信息失败:', error)
          setToken(null)
          setUser(null)
        }
      }
      setInitialized(true)
    }
    initUser()
  }, [token, user, initialized]) // 依赖完整列表

  const refreshUser = useCallback(async () => {
    if (!token) return
    try {
      const userData = await api.getCurrentUser()
      setUser(userData)
    } catch (error) {
      console.error('刷新用户信息失败:', error)
      throw error
    }
  }, [token])

  const clearStoredToken = useCallback(() => {
    http.setToken(null)
    setToken(null)
    try {
      localStorage.removeItem('token')
      sessionStorage.removeItem('token')
    } catch {
      // ignore
    }
  }, [])

  const applyToken = useCallback((newToken: string, remember: boolean) => {
    http.setToken(newToken)
    setToken(newToken)
    try {
      if (remember) {
        localStorage.setItem('token', newToken)
        sessionStorage.removeItem('token')
      } else {
        sessionStorage.setItem('token', newToken)
        localStorage.removeItem('token')
      }
    } catch {
      // ignore storage issues
    }
  }, [])

  const login = useCallback(async (email: string, password: string, rememberMe: boolean = false) => {
    setLoading(true)
    try {
      // 1. 先调用登录接口获取token
      const resp = await api.login({ email, password })
      
      // 2. 根据"记住我"选项决定是否持久化token
      applyToken(resp.access_token, rememberMe)
      
      // 3. 使用新token获取用户信息
      const userData = await api.getCurrentUser()
      
      // 4. 最后更新状态（这会触发组件重新渲染）
      setUser(userData)
    } catch (error) {
      // 登录失败，清理状态
      setUser(null)
      clearStoredToken()
      throw error
    } finally {
      setLoading(false)
    }
  }, [applyToken, clearStoredToken])

  const oauthLogin = useCallback(
    (appToken: string, userData: User, remember = false) => {
      applyToken(appToken, remember)
      setUser(userData)
    },
    [applyToken],
  )

  const logout = useCallback(() => {
    clearStoredToken()
    setUser(null)
  }, [clearStoredToken])

  const value = useMemo<AuthContextValue>(
    () => ({ token, user, loading, login, oauthLogin, logout, refreshUser }),
    [token, user, loading, login, oauthLogin, logout, refreshUser],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}