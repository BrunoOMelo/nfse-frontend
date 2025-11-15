import { AuthSessionState } from '@/types/auth'

const STORAGE_KEY = 'cte.auth.session'
const LEGACY_STORAGE_KEYS = ['nfse.auth.session']

interface StoredSession {
  accessToken: string | null
  refreshToken?: string | null
  activeTenantId?: string | null
  expiresAt?: number | null
}

const isBrowser = () => typeof window !== 'undefined'

function read(): StoredSession | null {
  if (!isBrowser()) {
    return null
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      return JSON.parse(raw) as StoredSession
    }

    for (const legacyKey of LEGACY_STORAGE_KEYS) {
      const legacyRaw = window.localStorage.getItem(legacyKey)
      if (!legacyRaw) {
        continue
      }
      const session = JSON.parse(legacyRaw) as StoredSession
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
      window.localStorage.removeItem(legacyKey)
      return session
    }

    return null
  } catch (error) {
    console.warn('Falha ao ler sessão armazenada', error)
    return null
  }
}

function write(value: StoredSession | null): void {
  if (!isBrowser()) {
    return
  }

  if (!value) {
    window.localStorage.removeItem(STORAGE_KEY)
    LEGACY_STORAGE_KEYS.forEach((key) => window.localStorage.removeItem(key))
    return
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
}

export const authStorage = {
  get: read,
  set(session: StoredSession) {
    write(session)
  },
  update(partial: Partial<StoredSession>) {
    const current = read() ?? { accessToken: null }
    write({ ...current, ...partial })
  },
  clear() {
    write(null)
  },
  snapshotToState(): AuthSessionState {
    const stored = read()
    return {
      accessToken: stored?.accessToken ?? null,
      refreshToken: stored?.refreshToken ?? null,
      user: null,
      tenants: [],
      activeTenant: null,
      roles: [],
      expiresAt: stored?.expiresAt ?? null,
    }
  },
}

export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized'

export function notifyUnauthorized() {
  if (!isBrowser()) {
    return
  }
  window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT))
}
