'use client'

import { useMemo } from 'react'
import { useAuthSession } from '@/hooks/useAuthSession'

function normalizeRole(role: string) {
  const value = role.trim().toUpperCase()
  if (!value) {
    return ''
  }
  return value.startsWith('ROLE_') ? value : `ROLE_${value}`
}

export function useTenantSession() {
  const session = useAuthSession()
  const roles = session.roles ?? []

  const normalizedRoles = useMemo(
    () => roles.map((role) => normalizeRole(role)),
    [roles],
  )

  const hasRole = useMemo(
    () =>
      (role: string) => {
        if (!role) {
          return false
        }
        const comparable = normalizeRole(role)
        return normalizedRoles.includes(comparable)
      },
    [normalizedRoles],
  )

  return {
    ...session,
    roles,
    tenantId: session.activeTenant?.id ?? null,
    hasRole,
  }
}
