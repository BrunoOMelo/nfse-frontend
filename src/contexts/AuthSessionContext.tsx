'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { AuthSessionContextValue, AuthSessionState, SessionUser, TenantOption } from '@/types/auth'
import { decodeJwt, JwtClaims } from '@/utils/jwt'
import { authStorage, AUTH_UNAUTHORIZED_EVENT } from '@/services/authStorage'

interface AuthSessionProviderProps {
  children: React.ReactNode
}

const initialState: AuthSessionState = {
  accessToken: null,
  refreshToken: null,
  user: null,
  tenants: [],
  activeTenant: null,
  roles: [],
  expiresAt: null,
}

function isExpired(timestamp: number | null | undefined): boolean {
  if (!timestamp) {
    return false
  }
  return timestamp <= Date.now()
}

const AuthSessionContext = createContext<AuthSessionContextValue | undefined>(undefined)

function resolveTenants(claims: JwtClaims, currentTenantId?: string | null): TenantOption[] {
  const tenants: TenantOption[] = []
  const rawTenants = claims.empreendimentos

  if (Array.isArray(rawTenants)) {
    for (const entry of rawTenants) {
      if (typeof entry === 'string') {
        tenants.push({
          id: entry,
          nomeFantasia: entry,
        })
        continue
      }

      if (entry && typeof entry === 'object') {
        const tenantObject = entry as Record<string, unknown>
        const id =
          (tenantObject.id as string | undefined) ??
          (tenantObject.tenantId as string | undefined) ??
          (tenantObject.tenant_id as string | undefined) ??
          null

        if (!id) {
          continue
        }

        const nome =
          (tenantObject.nomeFantasia as string | undefined) ??
          (tenantObject.nome as string | undefined) ??
          (tenantObject.razaoSocial as string | undefined) ??
          id

        tenants.push({
          id,
          nomeFantasia: nome,
          razaoSocial:
            (tenantObject.razaoSocial as string | undefined) ??
            (tenantObject.nomeFantasia as string | undefined) ??
            (tenantObject.nome as string | undefined),
        })
      }
    }
  }

  if (tenants.length === 0) {
    const single = (claims.id_empreendimento as string | undefined) ?? currentTenantId ?? null
    if (single) {
      tenants.push({
        id: single,
        nomeFantasia:
          (claims.nome_empreendimento as string | undefined) ??
          (claims.tenant_name as string | undefined) ??
          single,
      })
    }
  }

  return tenants
}

function resolveUser(claims: JwtClaims): SessionUser | null {
  const sub = claims.sub as string | undefined
  if (!sub) {
    return null
  }

  const fullName =
    (claims.full_name as string | undefined) ??
    (claims.name as string | undefined) ??
    (claims.preferred_username as string | undefined)
  const username =
    (claims.username as string | undefined) ??
    (claims.preferred_username as string | undefined) ??
    (claims.login as string | undefined)
  const email = (claims.email as string | undefined) ?? (claims.user_email as string | undefined)
  const status = claims.usuario_status as string | undefined

  return {
    id: sub,
    name: fullName ?? username ?? sub,
    email,
    username,
    status,
  }
}

function resolveRoles(claims: JwtClaims): string[] {
  const rawRoles =
    claims.perfis ??
    claims.perfil ??
    claims.roles ??
    claims.authorities ??
    claims.authority

  let entries: string[] = []
  if (Array.isArray(rawRoles)) {
    entries = rawRoles.filter((value): value is string => typeof value === 'string')
  } else if (typeof rawRoles === 'string') {
    entries = rawRoles.split(',').map((value) => value.trim()).filter(Boolean)
  }

  const roles = new Set<string>()
  for (const entry of entries) {
    const normalized = entry.trim().toUpperCase()
    if (!normalized) {
      continue
    }
    roles.add(normalized.startsWith('ROLE_') ? normalized : `ROLE_${normalized}`)
  }
  return Array.from(roles)
}

export function AuthSessionProvider({ children }: AuthSessionProviderProps) {
  const [state, setState] = useState<AuthSessionState>(initialState)
  const [isLoading, setIsLoading] = useState(true)

  const syncFromToken = useCallback(
    (token: string, options?: { persist?: boolean; activeTenantId?: string | null }) => {
      if (!token) {
        return
      }

      const claims = decodeJwt(token)
      if (!claims) {
        return
      }

      const stored = authStorage.get()
      const expiresAt =
        typeof claims.exp === 'number' ? claims.exp * 1000 : stored?.expiresAt ?? null
      if (isExpired(expiresAt)) {
        if (options?.persist ?? true) {
          authStorage.clear()
        }
        setState(initialState)
        return
      }
      const user = resolveUser(claims)
      const tenants = resolveTenants(claims, stored?.activeTenantId ?? options?.activeTenantId)
      const roles = resolveRoles(claims)
      const activeTenantId =
        options?.activeTenantId ??
        stored?.activeTenantId ??
        (claims.id_empreendimento as string | undefined) ??
        tenants[0]?.id ??
        null
      const activeTenant = tenants.find((tenant) => tenant.id === activeTenantId) ?? tenants[0] ?? null

      const nextState: AuthSessionState = {
        accessToken: token,
        refreshToken: stored?.refreshToken ?? null,
        user,
        tenants,
        activeTenant,
        roles,
        expiresAt,
      }

      setState(nextState)

      if (options?.persist ?? true) {
        authStorage.set({
          accessToken: token,
          refreshToken: stored?.refreshToken ?? null,
          activeTenantId: activeTenant?.id ?? null,
          expiresAt,
        })
      }
    },
    [],
  )

  const switchTenant = useCallback(
    async (tenantId: string) => {
      setState((prev) => {
        if (!prev.tenants.length) {
          return prev
        }
        const tenant = prev.tenants.find((item) => item.id === tenantId) ?? prev.activeTenant
        if (!tenant) {
          return prev
        }

        authStorage.update({ activeTenantId: tenant.id })
        return {
          ...prev,
          activeTenant: tenant,
        }
      })
    },
    [],
  )

  const signOut = useCallback((options?: { redirectToLogin?: boolean }) => {
    authStorage.clear()
    setState(initialState)
    if (options?.redirectToLogin && typeof window !== 'undefined') {
      window.location.href = '/login'
    }
  }, [])

  const setSessionFromToken = useCallback(
    (token: string, options?: { persist?: boolean }) => {
      syncFromToken(token, options)
    },
    [syncFromToken],
  )

  const setRefreshToken = useCallback((refreshToken: string | null) => {
    authStorage.update({ refreshToken })
    setState((prev) => ({
      ...prev,
      refreshToken,
    }))
  }, [])

  useEffect(() => {
    const stored = authStorage.get()
    if (stored?.accessToken) {
      const claims = decodeJwt(stored.accessToken)
      if (claims) {
        const user = resolveUser(claims)
        const tenants = resolveTenants(claims, stored.activeTenantId ?? null)
        const activeTenantId =
          stored.activeTenantId ??
          (claims.id_empreendimento as string | undefined) ??
          tenants[0]?.id ??
          null
        const activeTenant = tenants.find((tenant) => tenant.id === activeTenantId) ?? tenants[0] ?? null
        const expiresAt =
          typeof claims.exp === 'number' ? claims.exp * 1000 : stored.expiresAt ?? null
        if (isExpired(expiresAt)) {
          authStorage.clear()
          setState(initialState)
          setIsLoading(false)
          return
        }

        setState({
          accessToken: stored.accessToken,
          refreshToken: stored.refreshToken ?? null,
          user,
        tenants,
        activeTenant,
        roles: resolveRoles(claims),
        expiresAt,
      })
      }
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => {
      signOut()
    }

    if (typeof window !== 'undefined') {
      window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
      }
    }
  }, [signOut])

  const value = useMemo<AuthSessionContextValue>(
    () => ({
      ...state,
      isAuthenticated: Boolean(state.accessToken),
      isLoading,
      setSessionFromToken,
      switchTenant,
      signOut,
      setRefreshToken,
    }),
    [state, isLoading, setSessionFromToken, switchTenant, signOut, setRefreshToken],
  )

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>
}

export function useAuthSessionContext(): AuthSessionContextValue {
  const context = useContext(AuthSessionContext)
  if (!context) {
    throw new Error('useAuthSessionContext deve ser utilizado dentro de AuthSessionProvider')
  }
  return context
}
