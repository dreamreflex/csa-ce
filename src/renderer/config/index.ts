/**
 * 应用配置文件
 * 硬编码生产环境 API 地址为 api.dreamreflex.com
 */

const env = import.meta.env

// Electron 环境检测：file:// 协议表示 Electron 本地环境
const isElectron = typeof window !== 'undefined' && window.location?.protocol === 'file:'
const runtimeOrigin =
  typeof window !== 'undefined' && window.location && !isElectron
    ? window.location.origin
    : ''

// 硬编码的生产环境 API 地址
const PROD_API_BASE_URL = 'https://api.dreamreflex.com/api'
const PROD_OAUTH_ISSUER = 'https://api.dreamreflex.com'

// 开发环境配置
const defaultDevBase = 'http://localhost:8000/api'
const defaultDevIssuer = 'http://localhost:8000'

// 生产环境配置：硬编码为 api.dreamreflex.com
const defaultProdBase = PROD_API_BASE_URL
const defaultProdIssuer = PROD_OAUTH_ISSUER

// API Base URL：开发环境使用 localhost，生产环境硬编码为 api.dreamreflex.com
const apiBaseURL = env.DEV ? defaultDevBase : defaultProdBase

// OAuth Issuer：开发环境使用 localhost，生产环境硬编码为 api.dreamreflex.com
const oauthIssuer = env.DEV ? defaultDevIssuer : defaultProdIssuer

// OAuth Redirect URI
const defaultRedirectUri = isElectron 
  ? 'http://localhost:5173/#/oauth/callback' // 开发环境
  : (runtimeOrigin ? `${runtimeOrigin}/oauth/callback` : '')

const defaultScopes = (env.VITE_OAUTH_SCOPES as string | undefined)?.split(',').map((s) => s.trim()).filter(Boolean) || ['openid', 'profile', 'email', 'offline_access']

export const config = {
  // API基础地址：生产环境硬编码为 https://api.dreamreflex.com/api
  apiBaseURL,

  // 应用环境
  isDev: env.DEV,
  isProd: env.PROD,
  mode: env.MODE,

  oauth: {
    issuer: oauthIssuer.replace(/\/$/, ''),
    clientId: env.VITE_OAUTH_CLIENT_ID || env.VITE_APP_CLIENT_ID || 'dashboard-app',
    authorizeEndpoint: `${oauthIssuer.replace(/\/$/, '')}/oauth/authorize`,
    tokenEndpoint: `${oauthIssuer.replace(/\/$/, '')}/oauth/token`,
    userinfoEndpoint: `${oauthIssuer.replace(/\/$/, '')}/oauth/userinfo`,
    sessionEndpoint: `${oauthIssuer.replace(/\/$/, '')}/oauth/session`,
    redirectUri: env.VITE_OAUTH_REDIRECT_URI || defaultRedirectUri,
    scopes: defaultScopes,
  },
}

export default config

