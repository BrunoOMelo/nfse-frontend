import { API_BASE_URL } from '@/lib/api'
import { authorizedFetch } from '@/services/httpClient'
import {
  AdminUser,
  AdminUserBase,
  AdminUserBasesPayload,
  AdminUserFilters,
  AdminUserPage,
  AdminUserPayload,
  AdminUserUpdatePayload,
  SpringPage,
  UserStatus,
} from '@/types/admin'

const BASE_URL = `${API_BASE_URL}/api/admin/users`

async function toJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw await toApiError(response)
  }
  return (await response.json()) as T
}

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

function buildQuery(params: AdminUserFilters): string {
  const search = new URLSearchParams()
  if (params.status && params.status !== 'ALL') {
    search.set('status', params.status)
  }
  if (params.role) {
    search.set('role', params.role.trim())
  }
  if (params.term) {
    search.set('term', params.term.trim())
  }
  if (params.baseId) {
    search.set('baseId', params.baseId)
  }
  const page = params.page && params.page > 0 ? params.page - 1 : 0
  search.set('page', page.toString())
  const size = params.size && params.size > 0 ? params.size : 10
  search.set('size', size.toString())
  return search.toString()
}

async function request<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await authorizedFetch(input, init)
  return toJson<T>(response)
}

type AdminUserApi = Omit<AdminUser, 'bases'> & {
  empreendimento?: AdminUserBase[] | null
}

type AdminUserPageApi = SpringPage<AdminUserApi>

function mapUser(payload: AdminUserApi): AdminUser {
  const { empreendimento, ...rest } = payload
  return {
    ...rest,
    bases: empreendimento ?? [],
  }
}

function mapUserPage(payload: AdminUserPageApi): AdminUserPage {
  return {
    ...payload,
    content: (payload.content ?? []).map(mapUser),
  }
}

export const userAdminClient = {
  async list(params: AdminUserFilters = {}): Promise<AdminUserPage> {
    const query = buildQuery(params)
    const response = await request<AdminUserPageApi>(`${BASE_URL}?${query}`)
    return mapUserPage(response)
  },

  async getById(id: string): Promise<AdminUser> {
    const response = await request<AdminUserApi>(`${BASE_URL}/${id}`)
    return mapUser(response)
  },

  async create(payload: AdminUserPayload): Promise<AdminUser> {
    const response = await request<AdminUserApi>(BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })
    return mapUser(response)
  },

  async update(id: string, payload: AdminUserUpdatePayload): Promise<AdminUser> {
    const response = await request<AdminUserApi>(`${BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })
    return mapUser(response)
  },

  async updateBases(id: string, payload: AdminUserBasesPayload): Promise<AdminUser> {
    const response = await request<AdminUserApi>(`${BASE_URL}/${id}/bases`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })
    return mapUser(response)
  },

  async updateStatus(id: string, status: UserStatus): Promise<AdminUser> {
    const response = await request<AdminUserApi>(`${BASE_URL}/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    })
    return mapUser(response)
  },

  async listRoles(): Promise<string[]> {
    return request<string[]>(`${BASE_URL}/roles`)
  },
}
