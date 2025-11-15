'use client'

import { Button, Result, Spin } from 'antd'
import BaseManagementPage from '@/components/Admin/BaseManagement/BaseManagementPage'
import MainLayout from '@/components/Layout/MainLayout'
import { useTenantSession } from '@/hooks/useTenantSession'

export default function AdminBasesPage() {
  const { hasRole, isLoading } = useTenantSession()
  const isAllowed = hasRole('ROLE_ADMIN')

  if (isLoading) {
    return (
      <MainLayout>
        <div style={{ display: 'flex', justifyContent: 'center', padding: 64 }}>
          <Spin />
        </div>
      </MainLayout>
    )
  }

  if (!isAllowed) {
    return (
      <MainLayout>
        <Result
          status="403"
          title="Acesso restrito"
          subTitle="Permissao administrativa necessaria para acessar esta pagina."
          extra={
            <Button type="primary" href="/">
              Voltar para o inicio
            </Button>
          }
        />
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <BaseManagementPage />
    </MainLayout>
  )
}
