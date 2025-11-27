type Query = Record<string, string | number | boolean | null | undefined>

export interface RequestOptions {
  headers?: HeadersInit
  query?: Query
  body?: any
  auth?: boolean
  withCredentials?: boolean
  timeout?: number
  signal?: AbortSignal
}

export class HttpError<T = any> extends Error {
  status: number
  url: string
  data?: T
  constructor(status: number, url: string, message: string, data?: T) {
    super(message)
    this.status = status
    this.url = url
    this.data = data
  }
}

export class HttpClient {
  private baseURL: string
  private token?: string | null
  private getToken?: () => string | null
  private onUnauthorized?: () => void

  constructor(opts?: { baseURL?: string; getToken?: () => string | null; onUnauthorized?: () => void }) {
    // 默认使用配置中的 baseURL，如果没有提供则使用硬编码的生产地址
    this.baseURL = (opts?.baseURL ?? 'https://api.dreamreflex.com/api').replace(/\/$/, '')
    this.getToken = opts?.getToken
    this.onUnauthorized = opts?.onUnauthorized
  }

  setToken(token: string | null) {
    this.token = token
    // 注意：token的持久化由auth服务管理，这里不再操作localStorage
  }

  private authToken(): string | null {
    if (this.token != null) return this.token
    if (this.getToken) return this.getToken() ?? null
    try {
      return localStorage.getItem('token')
    } catch {
      return null
    }
  }

  private buildURL(path: string, query?: Query): string {
    const isAbsolute = /^https?:\/\//i.test(path)
    let url = isAbsolute ? path : `${this.baseURL}/${path.replace(/^\//, '')}`
    if (query && Object.keys(query).length) {
      const params = new URLSearchParams()
      for (const [k, v] of Object.entries(query)) {
        if (v === null || v === undefined) continue
        params.append(k, String(v))
      }
      const qs = params.toString()
      if (qs) url += (url.includes('?') ? '&' : '?') + qs
    }
    return url
  }

  private parseResponse = async <T>(resp: Response): Promise<T> => {
    if (resp.status === 204) return undefined as unknown as T
    const ct = resp.headers.get('content-type') || ''
    if (ct.includes('application/json')) return (await resp.json()) as T
    return (await resp.text()) as unknown as T
  }

  async request<T>(method: string, path: string, opts: RequestOptions = {}): Promise<T> {
    const url = this.buildURL(path, opts.query)

    const controller = new AbortController()
    const signals: AbortSignal[] = []
    signals.push(controller.signal)
    if (opts.signal) signals.push(opts.signal)
    const signal = signals.length === 1 ? signals[0] : this.anySignal(signals)
    const timeout = opts.timeout && opts.timeout > 0 ? setTimeout(() => controller.abort(), opts.timeout) : undefined

    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...(opts.headers as Record<string, string>),
    }

    const useAuth = opts.auth !== false
    const token = useAuth ? this.authToken() : null
    if (token) headers.Authorization = `Bearer ${token}`

    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      headers['x-request-id'] = (crypto as any).randomUUID()
    }

    const init: RequestInit = {
      method,
      headers,
      signal,
      credentials: opts.withCredentials ? 'include' : 'same-origin',
    }

    const hasBody = method !== 'GET' && method !== 'HEAD'
    if (hasBody && opts.body !== undefined) {
      if (opts.body instanceof FormData || opts.body instanceof Blob) {
        init.body = opts.body as any
      } else {
        if (!('Content-Type' in headers)) headers['Content-Type'] = 'application/json'
        init.body = JSON.stringify(opts.body)
      }
    }

    try {
      const resp = await fetch(url, init)
      if (!resp.ok) {
        let data: any
        try {
          data = await this.parseResponse<any>(resp)
        } catch {}
        // 后端API错误响应格式为 { detail: string }
        const msg = (data && (data.detail || data.message || data.error || data.msg)) || `${resp.status} ${resp.statusText}`
        if (resp.status === 401 && this.onUnauthorized) this.onUnauthorized()
        throw new HttpError(resp.status, url, msg, data)
      }
      const data = await this.parseResponse<T>(resp)
      return data
    } finally {
      if (timeout) clearTimeout(timeout)
    }
  }

  get<T>(path: string, opts?: RequestOptions) {
    return this.request<T>('GET', path, opts)
  }
  post<T>(path: string, body?: any, opts?: RequestOptions) {
    return this.request<T>('POST', path, { ...opts, body })
  }
  put<T>(path: string, body?: any, opts?: RequestOptions) {
    return this.request<T>('PUT', path, { ...opts, body })
  }
  patch<T>(path: string, body?: any, opts?: RequestOptions) {
    return this.request<T>('PATCH', path, { ...opts, body })
  }
  delete<T>(path: string, opts?: RequestOptions) {
    return this.request<T>('DELETE', path, opts)
  }

  private anySignal(signals: AbortSignal[]): AbortSignal {
    const ctrl = new AbortController()
    const onAbort = () => ctrl.abort()
    for (const s of signals) {
      if (s.aborted) {
        ctrl.abort()
        return ctrl.signal
      }
      s.addEventListener('abort', onAbort)
    }
    return ctrl.signal
  }
}

import config from '@/config'

export const http = new HttpClient({
  baseURL: config.apiBaseURL,
  getToken: () => {
    try {
      return localStorage.getItem('token') || sessionStorage.getItem('token') || null
    } catch {
      return null
    }
  },
  onUnauthorized: () => {
    // 在 Electron 环境中，可以在这里处理未授权的情况
    try {
      localStorage.removeItem('token')
      sessionStorage.removeItem('token')
    } catch {
      // ignore
    }
  }
})

export default http