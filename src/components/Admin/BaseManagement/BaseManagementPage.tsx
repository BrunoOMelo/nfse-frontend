'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { ApartmentOutlined, ReloadOutlined, TeamOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import {
  Button,
  Card,
  Col,
  Drawer,
  Empty,
  Input,
  List,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd'
import { baseAdminClient } from '@/services/admin/baseAdminClient'
import {
  AdminBaseSummary,
  AdminBaseUserSummary,
} from '@/types/admin'
import { TipoBase, TIPO_BASE_LABELS, UF_OPTIONS } from '@/types/base'
import { AdminFilterCard } from '@/components/Admin/Common/AdminFilterCard'

const { Title, Text } = Typography

type PaginationState = {
  current: number
  pageSize: number
  total: number
}

type BaseFilters = {
  term: string
  status: 'ALL' | 'ATIVO' | 'INATIVO'
  uf?: string
  tipo?: string
}

const defaultBaseFilters: BaseFilters = {
  term: '',
  status: 'ALL',
  uf: undefined,
  tipo: undefined,
}

export default function BaseManagementPage() {
  const [bases, setBases] = useState<AdminBaseSummary[]>([])
  const [pagination, setPagination] = useState<PaginationState>({ current: 1, pageSize: 10, total: 0 })
  const [filters, setFilters] = useState<BaseFilters>(defaultBaseFilters)
  const [filtersDraft, setFiltersDraft] = useState<BaseFilters>(defaultBaseFilters)
  const [loading, setLoading] = useState(false)
  const [usersDrawerOpen, setUsersDrawerOpen] = useState(false)
  const [selectedBase, setSelectedBase] = useState<AdminBaseSummary | null>(null)
  const [baseUsers, setBaseUsers] = useState<AdminBaseUserSummary[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)

  const loadBases = useCallback(async () => {
    setLoading(true)
    try {
      const response = await baseAdminClient.list({
        term: filters.term || undefined,
        status: filters.status === 'ALL' ? undefined : filters.status,
        uf: filters.uf,
        tipo: filters.tipo,
        page: pagination.current,
        size: pagination.pageSize,
      })
      setBases(response.content ?? [])
      setPagination((prev) => ({ ...prev, total: response.totalElements ?? 0 }))
    } catch (error) {
      const description = error instanceof Error ? error.message : 'Erro ao carregar bases'
      message.error(description)
    } finally {
      setLoading(false)
    }
  }, [filters.term, filters.status, filters.uf, filters.tipo, pagination.current, pagination.pageSize])

  useEffect(() => {
    loadBases()
  }, [loadBases])

  const handleTableChange = (page: number, pageSize?: number) => {
    setPagination((prev) => ({ ...prev, current: page, pageSize: pageSize ?? prev.pageSize }))
  }

  const handleSearchChange = (value: string) => {
    setFiltersDraft((prev) => ({ ...prev, term: value }))
  }

  const handleStatusDraftChange = (value: 'ALL' | 'ATIVO' | 'INATIVO') => {
    setFiltersDraft((prev) => ({ ...prev, status: value }))
  }

  const handleUfDraftChange = (value?: string) => {
    setFiltersDraft((prev) => ({ ...prev, uf: value || undefined }))
  }

  const handleTipoDraftChange = (value?: string) => {
    setFiltersDraft((prev) => ({ ...prev, tipo: value || undefined }))
  }

  const handleApplyFilters = () => {
    setFilters(filtersDraft)
    setPagination((prev) => ({ ...prev, current: 1 }))
  }

  const handleResetFilters = () => {
    setFiltersDraft(defaultBaseFilters)
    setFilters(defaultBaseFilters)
    setPagination((prev) => ({ ...prev, current: 1 }))
  }

  const openUsersDrawer = async (base: AdminBaseSummary) => {
    setSelectedBase(base)
    setUsersDrawerOpen(true)
    setLoadingUsers(true)
    try {
      const users = await baseAdminClient.listUsers(base.id)
      setBaseUsers(users)
    } catch (error) {
      const description = error instanceof Error ? error.message : 'Erro ao carregar usuarios'
      message.error(description)
      setBaseUsers([])
    } finally {
      setLoadingUsers(false)
    }
  }

  const closeUsersDrawer = () => {
    setUsersDrawerOpen(false)
    setSelectedBase(null)
    setBaseUsers([])
  }

  const tipoOptions = useMemo(
    () =>
      Object.entries(TIPO_BASE_LABELS).map(([value, label]) => ({
        label,
        value,
      })),
    [],
  )

  const columns: ColumnsType<AdminBaseSummary> = useMemo(
    () => [
      {
        title: 'Base',
        dataIndex: 'tradeName',
        key: 'tradeName',
        render: (_: string, record) => (
          <Space direction="vertical" size={0}>
            <Text strong>{record.tradeName ?? record.identification}</Text>
            <Text type="secondary">{record.cnpj}</Text>
          </Space>
        ),
      },
      {
        title: 'Localizacao',
        dataIndex: 'city',
        key: 'city',
        render: (_: string, record) => (
          <Space direction="vertical" size={0}>
            <Text>{record.city ?? '-'}</Text>
            <Text type="secondary">{record.state ?? '-'}</Text>
          </Space>
        ),
      },
      {
        title: 'Tipo',
        dataIndex: 'type',
        key: 'type',
        render: (value: string) => TIPO_BASE_LABELS[value as TipoBase] ?? value,
      },
      {
        title: 'Usuarios ativos',
        dataIndex: 'activeUsers',
        key: 'activeUsers',
        render: (value: number) => <Tag color="blue">{value}</Tag>,
      },
      {
        title: 'Atualizacao',
        dataIndex: 'updatedAt',
        key: 'updatedAt',
        render: (value?: string) => (value ? dayjs(value).format('DD/MM/YYYY') : '-'),
      },
      {
        title: 'Status',
        dataIndex: 'active',
        key: 'active',
        render: (active: boolean) => (
          <Tag color={active ? 'green' : 'red'}>{active ? 'Ativa' : 'Inativa'}</Tag>
        ),
      },
      {
        title: 'Acao',
        key: 'actions',
        render: (_: unknown, record) => (
          <Button icon={<TeamOutlined />} onClick={() => openUsersDrawer(record)}>
            Usuarios
          </Button>
        ),
      },
    ],
    [],
  )

  return (
    <Card bordered={false} style={{ width: '100%' }}>
      <Row justify="space-between" align="middle" gutter={[16, 16]}>
        <Col>
          <div>
            <Title level={3} style={{ marginBottom: 0 }}>
              Gestao de bases
            </Title>
            <Text type="secondary">Visao consolidada dos empreendimentos monitorados</Text>
          </div>
        </Col>
        <Col>
          <Button icon={<ReloadOutlined />} onClick={loadBases}>
            Atualizar
          </Button>
        </Col>
      </Row>

      <AdminFilterCard
        fields={[
          <Input
            key="term"
            value={filtersDraft.term}
            placeholder="Identificacao, CNPJ ou responsavel"
            onChange={(event) => handleSearchChange(event.target.value)}
            allowClear
            size="large"
          />,
          <Select
            key="status"
            value={filtersDraft.status}
            options={[
              { label: 'Todas', value: 'ALL' },
              { label: 'Ativas', value: 'ATIVO' },
              { label: 'Inativas', value: 'INATIVO' },
            ]}
            onChange={handleStatusDraftChange}
            style={{ width: '100%' }}
            size="large"
          />,
          <Select
            key="tipo"
            allowClear
            placeholder="Tipo"
            options={tipoOptions}
            value={filtersDraft.tipo}
            onChange={handleTipoDraftChange}
            style={{ width: '100%' }}
            size="large"
          />,
          <Select
            key="uf"
            allowClear
            placeholder="Estado"
            options={UF_OPTIONS}
            value={filtersDraft.uf}
            onChange={handleUfDraftChange}
            style={{ width: '100%' }}
            size="large"
          />,
        ]}
        onSearch={handleApplyFilters}
        onReset={handleResetFilters}
      />

      <Table<AdminBaseSummary>
        style={{ marginTop: 24 }}
        dataSource={bases}
        columns={columns}
        rowKey={(record) => record.id}
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
          showQuickJumper: true,
          onChange: handleTableChange,
        }}
        locale={{ emptyText: loading ? <Empty description="Carregando" /> : <Empty description="Nenhuma base" /> }}
      />

      <Drawer
        width={520}
        title={selectedBase ? `Usuarios de ${selectedBase.tradeName ?? selectedBase.identification}` : 'Usuarios vinculados'}
        open={usersDrawerOpen}
        onClose={closeUsersDrawer}
        destroyOnClose
      >
        {loadingUsers ? (
          <Space style={{ width: '100%', justifyContent: 'center' }}>
            <ReloadOutlined spin />
          </Space>
        ) : baseUsers.length === 0 ? (
          <Empty description="Nenhum usuario vinculado" />
        ) : (
          <List
            dataSource={baseUsers}
            renderItem={(user) => (
              <List.Item>
                <Space direction="vertical" size={0} style={{ width: '100%' }}>
                  <Space align="center" wrap>
                    <Text strong>{user.fullName ?? user.username}</Text>
                    <Tag color={user.status === 'ACTIVE' ? 'green' : 'red'}>
                      {user.status === 'ACTIVE' ? 'Ativo' : 'Inativo'}
                    </Tag>
                    {user.primary ? <Tag color="blue">Principal</Tag> : null}
                  </Space>
                  <Text type="secondary">{user.email ?? 'Sem email'}</Text>
                  <Space wrap>
                    {(user.roles ?? []).map((role) => (
                      <Tag key={role} color="purple">
                        {role}
                      </Tag>
                    ))}
                  </Space>
                </Space>
              </List.Item>
            )}
          />
        )}
      </Drawer>
    </Card>
  )
}
