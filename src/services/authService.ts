import { API_BASE_URL } from '@/lib/api'
import { authStorage } from '@/services/authStorage'

export interface LoginCredentials {
  username: string
  password: string
}

export interface SessionUserBase {
  id: string
  identification: string
  tradeName: string
  active: boolean
  primary: boolean
}

export interface SessionUser {
  id: string
  username: string
  fullName?: string
  email?: string
  phone?: string
  status?: string
  roles: string[]
  bases?: SessionUserBase[]
  tenantId: string | null
}

export interface LoginResponse {
  accessToken: string
  tokenType: string
  expiresAt: string
  sessionId: string
  user: SessionUser
}

export interface SessionResponse {
  sessionId: string
  user: SessionUser
}

async function parseError(response: Response): Promise<Error> {
  try {
    const data = await response.clone().json()
    if (data && typeof data.mensagem === 'string' && data.mensagem.trim()) {
      return new Error(data.mensagem)
    }
  } catch (error) {}
  return new Error(`Falha na requisição (${response.status})`)
}

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw await parseError(response)
  }
  return (await response.json()) as T
}

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  })
  return readJson(response)
}

export async function fetchCurrentSession(): Promise<SessionResponse> {
  const session = authStorage.get()
  const headers: HeadersInit = {}
  if (session?.accessToken) {
    headers.Authorization = `Bearer ${session.accessToken}`
  }
  if (session?.activeTenantId) {
    headers['X-Empreendimento-Id'] = session.activeTenantId
  }
  const response = await fetch(`${API_BASE_URL}/auth/session`, {
    method: 'GET',
    headers,
  })
  return readJson(response)
}
