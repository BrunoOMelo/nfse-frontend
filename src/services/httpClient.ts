import { authStorage, notifyUnauthorized } from '@/services/authStorage'

export async function authorizedFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Response> {
  const session = authStorage.get()
  const headers = new Headers(init.headers ?? {})

  if (session?.accessToken) {
    headers.set('Authorization', `Bearer ${session.accessToken}`)
  }

  const tenantId = session?.activeTenantId
  if (tenantId) {
    headers.set('X-Empreendimento-Id', tenantId)
  }

  const response = await fetch(input, {
    ...init,
    headers,
  })

  if (response.status === 401 || response.status === 403) {
    notifyUnauthorized()
  }

  return response
}

export async function authorizedJsonRequest<T>(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<T> {
  const response = await authorizedFetch(input, init)
  if (!response.ok) {
    throw new Error(`Falha na requisição: ${response.status}`)
  }
  return response.json() as Promise<T>
}
