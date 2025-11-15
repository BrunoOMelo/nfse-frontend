'use client'

import { useEffect, useState } from 'react'
import { Drawer, Spin, Alert, Empty, Space, Button } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import API_ENDPOINTS from '@/lib/api'
import { authorizedFetch } from '@/services/httpClient'
import CteComprehensiveData from './CteComprehensiveData'

interface CteDetailDrawerProps {
  cteId: string | null
  open: boolean
  onClose: () => void
}

interface DetailState {
  data: Record<string, unknown> | null
  isLoading: boolean
  error: string | null
}

const initialState: DetailState = {
  data: null,
  isLoading: false,
  error: null,
}

function buildDetailUrl(id: string): string {
  return API_ENDPOINTS.CTE_DETALHES.replace('{id}', id)
}

export default function CteDetailDrawer({ cteId, open, onClose }: CteDetailDrawerProps) {
  const [{ data, isLoading, error }, setState] = useState<DetailState>(initialState)

  const loadDetails = async (candidateId: string | null) => {
    if (!candidateId) {
      return
    }
    setState({ data: null, isLoading: true, error: null })
    try {
      const response = await authorizedFetch(buildDetailUrl(candidateId))
      if (!response.ok) {
        throw new Error(`Erro ao carregar detalhes: ${response.status}`)
      }
      const payload = (await response.json()) as Record<string, unknown>
      setState({ data: payload, isLoading: false, error: null })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao carregar detalhes'
      setState({ data: null, isLoading: false, error: message })
    }
  }

  useEffect(() => {
    if (open && cteId) {
      loadDetails(cteId)
    } else if (!open) {
      setState(initialState)
    }
  }, [cteId, open])

  return (
    <Drawer
      title="Detalhes do CT-e"
      open={open}
      onClose={onClose}
      width={960}
      destroyOnClose
      styles={{ body: { padding: 0 } }}
    >
      {isLoading && (
        <div style={{ padding: 48, display: 'flex', justifyContent: 'center' }}>
          <Spin size="large" />
        </div>
      )}

      {!isLoading && error && (
        <div style={{ padding: 24 }}>
          <Space direction="vertical" style={{ width: '100%' }}>
            <Alert type="error" message="Falha ao carregar detalhes" description={error} showIcon />
            <Button icon={<ReloadOutlined />} onClick={() => loadDetails(cteId)}>
              Tentar novamente
            </Button>
          </Space>
        </div>
      )}

      {!isLoading && !error && !data && (
        <div style={{ padding: 48 }}>
          <Empty description="Nenhum detalhe disponível" />
        </div>
      )}

      {!isLoading && !error && data && <CteComprehensiveData data={data} />}
    </Drawer>
  )
}
