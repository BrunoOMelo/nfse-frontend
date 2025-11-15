export interface TenantOption {
  id: string
  nomeFantasia: string
  razaoSocial?: string
}

export interface SessionUser {
  id: string
  name?: string
  email?: string
  username?: string
  status?: string
}

export interface AuthSessionState {
  accessToken: string | null
  refreshToken?: string | null
  user: SessionUser | null
  tenants: TenantOption[]
  activeTenant: TenantOption | null
  roles: string[]
  expiresAt?: number | null
}

export interface AuthSessionContextValue extends AuthSessionState {
  isAuthenticated: boolean
  isLoading: boolean
  setSessionFromToken: (token: string, options?: { persist?: boolean }) => void
  switchTenant: (tenantId: string) => Promise<void>
  signOut: (options?: { redirectToLogin?: boolean }) => void
  setRefreshToken: (refreshToken: string | null) => void
}
