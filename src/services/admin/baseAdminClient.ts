import { API_BASE_URL } from '@/lib/api'
import { authorizedFetch } from '@/services/httpClient'
import {
  AdminBaseFilters,
  AdminBasePage,
  AdminBaseSummary,
  AdminBaseUserSummary,
} from '@/types/admin'

const BASE_URL = `${API_BASE_URL}/api/admin/bases`

async function toApiError(response: Response): Promise<Error> {
  try {
    const payload = await response.clone().json()
    if (payload && typeof payload.mensagem === 'string' && payload.mensagem.trim()) {
      return new Error(payload.mensagem)
    }
  } catch {
    /* no-op */
  }
  return new Error(`Falha na requisição (${response.status})`)
}

async function toJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw await toApiError(response)
  }
  return (await response.json()) as T
}

function buildQuery(filters: AdminBaseFilters): string {
  const params = new URLSearchParams()
  if (filters.term) {
    params.set('term', filters.term.trim())
  }
  if (filters.status && filters.status !== 'ALL') {
    params.set('status', filters.status)
  }
  if (filters.uf) {
    params.set('uf', filters.uf)
  }
  if (filters.tipo) {
    params.set('tipo', filters.tipo)
  }
  const page = filters.page && filters.page > 0 ? filters.page - 1 : 0
  params.set('page', page.toString())
  const size = filters.size && filters.size > 0 ? filters.size : 10
  params.set('size', size.toString())
  return params.toString()
}

async function request<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await authorizedFetch(input, init)
  return toJson<T>(response)
}

export const baseAdminClient = {
  async list(filters: AdminBaseFilters = {}): Promise<AdminBasePage> {
    const query = buildQuery(filters)
    return request<AdminBasePage>(`${BASE_URL}?${query}`)
  },

  async getById(id: string): Promise<AdminBaseSummary> {
    return request<AdminBaseSummary>(`${BASE_URL}/${id}`)
  },

  async listUsers(baseId: string): Promise<AdminBaseUserSummary[]> {
    return request<AdminBaseUserSummary[]>(`${BASE_URL}/${baseId}/users`)
  },
}
