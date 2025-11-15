export const API_BASE_URL = 'http://localhost:8080'

export const API_ENDPOINTS = {
  CTE_UPLOAD: `${API_BASE_URL}/api/documentos-fiscais/cte/upload`,
  CTE_ISSUE: `${API_BASE_URL}/api/integration/focusnfe/cte`,
  CTE_CANCEL: `${API_BASE_URL}/api/integration/focusnfe/cte/{ref}/cancel`,
  CTE_EVENT: `${API_BASE_URL}/api/integration/focusnfe/cte/{ref}/events/{event}`,
  CTE_LIST: `${API_BASE_URL}/api/documentos-fiscais/cte`,
  CTE_BY_ID: `${API_BASE_URL}/api/documentos-fiscais/cte/{id}`,
  CTE_DETALHES: `${API_BASE_URL}/api/documentos-fiscais/cte/{id}/detalhes`,
}

export default API_ENDPOINTS
