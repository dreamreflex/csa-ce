import config from '@/config'
import * as api from '@/services/api'

const STORAGE_KEY = 'oauth.pending'

export interface PendingOAuthRequest {
  state: string
  codeVerifier: string
  createdAt: number
  remember?: boolean
  returnTo?: string
}

function textEncoder(input: string): Uint8Array {
  return new TextEncoder().encode(input)
}

function toArrayBuffer(view: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(view.byteLength)
  new Uint8Array(buffer).set(view)
  return buffer
}

function base64UrlEncode(data: ArrayBuffer | Uint8Array): string {
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function randomString(length: number): string {
  const array = new Uint8Array(length)
  crypto.getRandomValues(array)
  return Array.from(array, (dec) => ('0' + dec.toString(16)).slice(-2)).join('')
}

export async function generatePkcePair(): Promise<{ codeVerifier: string; codeChallenge: string }> {
  const verifierBytes = textEncoder(randomString(64))
  const codeVerifier = base64UrlEncode(verifierBytes).slice(0, 128)
  const data = textEncoder(codeVerifier)
  const digest = await crypto.subtle.digest('SHA-256', toArrayBuffer(data))
  const codeChallenge = base64UrlEncode(new Uint8Array(digest))
  return { codeVerifier, codeChallenge }
}

export function generateState(): string {
  const stateBytes = textEncoder(randomString(24))
  return base64UrlEncode(stateBytes)
}

export function storePendingRequest(request: PendingOAuthRequest) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(request))
}

export function readPendingRequest(): PendingOAuthRequest | null {
  const raw = sessionStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as PendingOAuthRequest
  } catch {
    return null
  }
}

export function clearPendingRequest() {
  sessionStorage.removeItem(STORAGE_KEY)
}

export function buildAuthorizeUrl(params: { state: string; codeChallenge: string; scope?: string[]; redirectUri?: string }) {
  const scope = params.scope ?? config.oauth.scopes
  const url = new URL(config.oauth.authorizeEndpoint)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('client_id', config.oauth.clientId)
  url.searchParams.set('redirect_uri', params.redirectUri || config.oauth.redirectUri)
  url.searchParams.set('scope', scope.join(' '))
  url.searchParams.set('state', params.state)
  url.searchParams.set('code_challenge', params.codeChallenge)
  url.searchParams.set('code_challenge_method', 'S256')
  return url.toString()
}

export async function startOAuthFlow(options?: { scope?: string[]; remember?: boolean; returnTo?: string }) {
  const { codeVerifier, codeChallenge } = await generatePkcePair()
  const state = generateState()
  storePendingRequest({
    state,
    codeVerifier,
    createdAt: Date.now(),
    remember: options?.remember,
    returnTo: options?.returnTo,
  })
  // 创建OAuth授权所需的会话Cookie
  await api.createOAuthSession()
  const authorizeUrl = buildAuthorizeUrl({
    state,
    codeChallenge,
    scope: options?.scope ?? config.oauth.scopes,
  })
  window.location.href = authorizeUrl
}


