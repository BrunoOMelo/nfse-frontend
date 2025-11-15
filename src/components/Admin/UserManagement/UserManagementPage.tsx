'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import dayjs from 'dayjs'
import {
  ApartmentOutlined,
  EditOutlined,
  LockOutlined,
  PlusOutlined,
  ReloadOutlined,
  TeamOutlined,
  UnlockOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import {
  Button,
  Card,
  Col,
  Drawer,
  Empty,
  Form,
  Input,
  List,
  Modal,
  Row,
  Select,
  Space,
  Spin,
  Switch,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd'
import { baseAdminClient } from '@/services/admin/baseAdminClient'
import { userAdminClient } from '@/services/admin/userAdminClient'
import {
  AdminBaseSummary,
  AdminUser,
  AdminUserBasesPayload,
  AdminUserPayload,
  AdminUserUpdatePayload,
  UserStatus,
} from '@/types/admin'
import { AdminFilterCard } from '@/components/Admin/Common/AdminFilterCard'
import { AdminBaseSelect } from '@/components/Admin/Common/AdminBaseSelect'
import { AdminRoleSelect } from '@/components/Admin/Common/AdminRoleSelect'

const { Title, Text } = Typography

type PaginationState = {
  current: number
  pageSize: number
  total: number
}

type FiltersState = {
  status: 'ALL' | UserStatus
  role: string
  term: string
  baseId?: string
}

type UserFormValues = {
  username?: string
  fullName: string
  email: string
  phone?: string
  roles: string[]
  baseIds?: string[]
  primaryBaseId?: string
  temporaryPassword?: string
}

const defaultFilters: FiltersState = {
  status: 'ALL',
  role: '',
  term: '',
  baseId: undefined,
}

function formatDate(value?: string | null) {
  if (!value) {
    return 'Nunca'
  }
  return dayjs(value).format('DD/MM/YYYY HH:mm')
}

function normalizeRoles(values: string[]) {
  return values
    .map((role) => role.trim().toUpperCase())
    .filter((role, index, array) => role.length > 0 && array.indexOf(role) === index)
}

function resolvePrimaryBase(user?: AdminUser) {
  return user?.bases?.find((base) => base.primary)?.id ?? user?.bases?.[0]?.id ?? null
}

export default function UserManagementPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [pagination, setPagination] = useState<PaginationState>({ current: 1, pageSize: 10, total: 0 })
  const [filters, setFilters] = useState<FiltersState>(defaultFilters)
  const [pendingFilters, setPendingFilters] = useState<FiltersState>(defaultFilters)
  const [tableLoading, setTableLoading] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [bases, setBases] = useState<AdminBaseSummary[]>([])
  const [basesLoading, setBasesLoading] = useState(true)
  const [assignDrawerUser, setAssignDrawerUser] = useState<AdminUser | null>(null)
  const [assignSubmitting, setAssignSubmitting] = useState(false)

  const loadUsers = useCallback(async () => {
    setTableLoading(true)
    try {
      const response = await userAdminClient.list({
        status: filters.status,
        role: filters.role ? filters.role.trim() : undefined,
        term: filters.term ? filters.term.trim() : undefined,
        baseId: filters.baseId,
        page: pagination.current,
        size: pagination.pageSize,
      })
      setUsers(response.content ?? [])
      setPagination((prev) => ({ ...prev, total: response.totalElements ?? 0 }))
    } catch (error) {
      const description = error instanceof Error ? error.message : 'Erro ao carregar usuarios'
      message.error(description)
    } finally {
      setTableLoading(false)
    }
  }, [filters.status, filters.role, filters.term, filters.baseId, pagination.current, pagination.pageSize])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  useEffect(() => {
    const fetchBases = async () => {
      try {
        const response = await baseAdminClient.list({ status: 'ATIVO', size: 200 })
        setBases(response.content ?? [])
      } catch (error) {
        const description = error instanceof Error ? error.message : 'Erro ao carregar bases'
        message.error(description)
      } finally {
        setBasesLoading(false)
      }
    }
    fetchBases()
  }, [])

  const handleTableChange = useCallback((page: number, pageSize?: number) => {
    setPagination((prev) => ({ ...prev, current: page, pageSize: pageSize ?? prev.pageSize }))
  }, [])

  const handleRefresh = useCallback(() => {
    loadUsers()
  }, [loadUsers])

  const handleDraftChange = (field: keyof FiltersState, value: string | undefined) => {
    setPendingFilters((prev) => ({
      ...prev,
      [field]: value ?? '',
    }))
  }

  const handleStatusDraftChange = (value: 'ALL' | UserStatus) => {
    setPendingFilters((prev) => ({ ...prev, status: value }))
  }

  const handleBaseDraftChange = (value?: string) => {
    setPendingFilters((prev) => ({ ...prev, baseId: value || undefined }))
  }

  const handleApplyFilters = () => {
    setFilters(pendingFilters)
    setPagination((prev) => ({ ...prev, current: 1 }))
  }

  const handleResetFilters = () => {
    setPendingFilters(defaultFilters)
    setFilters(defaultFilters)
    setPagination((prev) => ({ ...prev, current: 1 }))
  }

  const openCreateForm = useCallback(() => {
    setEditingUser(null)
    setFormOpen(true)
  }, [])

  const openEditForm = useCallback((user: AdminUser) => {
    setEditingUser(user)
    setFormOpen(true)
  }, [])

  const closeForm = useCallback(() => {
    setFormOpen(false)
    setEditingUser(null)
  }, [])

  const handleSubmitUser = useCallback(async (values: UserFormValues) => {
    setFormSubmitting(true)
    try {
      if (editingUser) {
        const payload: AdminUserUpdatePayload = {
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
          roles: normalizeRoles(values.roles),
        }
        await userAdminClient.update(editingUser.id, payload)
        message.success('Usuario atualizado com sucesso')
      } else {
        if (!values.username) {
          throw new Error('Informe o nome de usuario')
        }
        if (!values.baseIds?.length) {
          throw new Error('Selecione pelo menos uma base')
        }
        const payload: AdminUserPayload = {
          username: values.username.trim().toLowerCase(),
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
          roles: normalizeRoles(values.roles),
          baseIds: values.baseIds,
          primaryBaseId: values.primaryBaseId && values.baseIds.includes(values.primaryBaseId)
            ? values.primaryBaseId
            : values.baseIds[0],
          temporaryPassword: values.temporaryPassword?.trim() || undefined,
        }
        const response = await userAdminClient.create(payload)
        if (response.temporaryPassword) {
          Modal.success({
            title: 'Senha temporaria criada',
            content: (
              <Space direction="vertical" size={4}>
                <Text>Compartilhe a senha apenas com o usuario.</Text>
                <Text code>{response.temporaryPassword}</Text>
              </Space>
            ),
          })
        } else {
          message.success('Usuario criado com sucesso')
        }
      }
      closeForm()
      await loadUsers()
    } catch (error) {
      const description = error instanceof Error ? error.message : 'Falha ao salvar o usuario'
      message.error(description)
    } finally {
      setFormSubmitting(false)
    }
  }, [closeForm, editingUser, loadUsers])

  const handleToggleStatus = useCallback(async (user: AdminUser) => {
    try {
      const nextStatus: UserStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
      await userAdminClient.updateStatus(user.id, nextStatus)
      message.success('Status atualizado')
      await loadUsers()
    } catch (error) {
      const description = error instanceof Error ? error.message : 'Falha ao alterar status'
      message.error(description)
    }
  }, [loadUsers])

  const openAssignDrawer = useCallback((user: AdminUser) => {
    setAssignDrawerUser(user)
  }, [])

  const closeAssignDrawer = useCallback(() => {
    setAssignDrawerUser(null)
  }, [])

  const handleAssignSubmit = useCallback(async (payload: AdminUserBasesPayload) => {
    if (!assignDrawerUser) {
      return
    }
    setAssignSubmitting(true)
    try {
      const response = await userAdminClient.updateBases(assignDrawerUser.id, payload)
      setAssignDrawerUser(response)
      message.success('Bases atualizadas')
      await loadUsers()
    } catch (error) {
      const description = error instanceof Error ? error.message : 'Falha ao atualizar bases'
      message.error(description)
    } finally {
      setAssignSubmitting(false)
    }
  }, [assignDrawerUser, loadUsers])

  const columns: ColumnsType<AdminUser> = useMemo(
    () => [
      {
        title: 'Usuario',
        dataIndex: 'fullName',
        key: 'fullName',
        render: (_: string, record) => (
          <Space direction="vertical" size={0}>
            <Text strong>{record.fullName}</Text>
            <Text type="secondary">{record.email}</Text>
            <Text type="secondary">{record.username}</Text>
          </Space>
        ),
      },
      {
        title: 'Perfis',
        dataIndex: 'roles',
        key: 'roles',
        render: (roles: string[]) => (
          <Space wrap size={4}>
            {(roles ?? []).map((role) => (
              <Tag color="blue" key={role}>
                {role}
              </Tag>
            ))}
          </Space>
        ),
      },
      {
        title: 'Bases',
        dataIndex: 'bases',
        key: 'bases',
        render: (basesList: AdminUser['bases']) => {
          if (!basesList?.length) {
            return <Text type="secondary">Nenhuma base</Text>
          }
          const primary = basesList.find((base) => base.primary)
          return (
            <Space direction="vertical" size={0}>
              <Text>{basesList.length} vinculadas</Text>
              {primary ? <Tag color="green">Principal: {primary.tradeName}</Tag> : null}
            </Space>
          )
        },
      },
      {
        title: 'Ultimo acesso',
        dataIndex: 'lastLoginAt',
        key: 'lastLoginAt',
        render: (value?: string | null) => formatDate(value),
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (_: string, record) => (
          <Space>
            <Tag color={record.status === 'ACTIVE' ? 'green' : 'red'}>{
              record.status === 'ACTIVE' ? 'Ativo' : 'Inativo'
            }</Tag>
            <Switch
              checked={record.status === 'ACTIVE'}
              onChange={() => handleToggleStatus(record)}
              checkedChildren={<UnlockOutlined />}
              unCheckedChildren={<LockOutlined />}
            />
          </Space>
        ),
      },
      {
        title: 'Acoes',
        key: 'actions',
        render: (_: unknown, record) => (
          <Space>
            <Tooltip title="Editar dados">
              <Button icon={<EditOutlined />} onClick={() => openEditForm(record)} />
            </Tooltip>
            <Tooltip title="Gerenciar bases">
              <Button icon={<ApartmentOutlined />} onClick={() => openAssignDrawer(record)} />
            </Tooltip>
          </Space>
        ),
      },
    ],
    [handleToggleStatus, openAssignDrawer, openEditForm],
  )

  return (
    <Card bordered={false} style={{ width: '100%' }}>
      <Row justify="space-between" align="middle" gutter={[16, 16]}>
        <Col>
          <div>
            <Title level={3} style={{ marginBottom: 0 }}>
              Gestao de usuarios
            </Title>
            <Text type="secondary">Controle de perfis e vinculos por empreendimento</Text>
          </div>
        </Col>
        <Col>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
              Atualizar
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreateForm}>
              Novo usuario
            </Button>
          </Space>
        </Col>
      </Row>

      <AdminFilterCard
        fields={[
          <Input
            key="term"
            value={pendingFilters.term}
            placeholder="Nome, email ou username"
            onChange={(event) => handleDraftChange('term', event.target.value)}
            allowClear
            size="large"
          />,
          <AdminRoleSelect
            key="role"
            value={pendingFilters.role || undefined}
            placeholder="Perfil"
            allowClear
            onChange={(value) => handleDraftChange('role', (value as string) ?? '')}
            size="large"
          />,
          <Select
            key="status"
            value={pendingFilters.status}
            options={[
              { label: 'Todos', value: 'ALL' },
              { label: 'Ativos', value: 'ACTIVE' },
              { label: 'Inativos', value: 'INACTIVE' },
            ]}
            onChange={handleStatusDraftChange}
            style={{ width: '100%' }}
            size="large"
          />,
          <AdminBaseSelect
            key="bases"
            value={pendingFilters.baseId}
            onChange={(value) => handleBaseDraftChange((value as string) || undefined)}
            placeholder="Filtrar por base"
            allowClear
            size="large"
            statusFilter="ALL"
          />,
        ]}
        onSearch={handleApplyFilters}
        onReset={handleResetFilters}
      />

      <Table<AdminUser>
        style={{ marginTop: 24 }}
        dataSource={users}
        columns={columns}
        rowKey={(record) => record.id}
        loading={tableLoading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
          showQuickJumper: true,
          onChange: handleTableChange,
        }}
        locale={{ emptyText: tableLoading ? <Spin /> : <Empty description="Nenhum usuario" /> }}
      />

      <UserFormDrawer
        open={formOpen}
        loading={formSubmitting}
        initialValues={editingUser}
        mode={editingUser ? 'edit' : 'create'}
        onClose={closeForm}
        onSubmit={handleSubmitUser}
      />

      <BaseAssignmentDrawer
        open={Boolean(assignDrawerUser)}
        user={assignDrawerUser}
        bases={bases}
        loading={assignSubmitting}
        basesLoading={basesLoading}
        onClose={closeAssignDrawer}
        onSubmit={handleAssignSubmit}
      />
    </Card>
  )
}

function UserFormDrawer({
  open,
  loading,
  mode,
  initialValues,
  onClose,
  onSubmit,
}: {
  open: boolean
  loading: boolean
  mode: 'create' | 'edit'
  initialValues: AdminUser | null
  onClose: () => void
  onSubmit: (values: UserFormValues) => Promise<void>
}) {
  const [form] = Form.useForm<UserFormValues>()
  const selectedBaseIds = Form.useWatch('baseIds', form) ?? []
  useEffect(() => {
    if (!open) {
      form.resetFields()
      return
    }
    if (initialValues) {
      form.setFieldsValue({
        fullName: initialValues.fullName,
        email: initialValues.email,
        phone: initialValues.phone ?? '',
        roles: initialValues.roles ?? [],
      })
    } else {
      form.resetFields()
    }
  }, [form, initialValues, open])

  useEffect(() => {
    if (mode !== 'create') {
      return
    }
    if (!selectedBaseIds.length) {
      form.setFieldsValue({ primaryBaseId: undefined })
      return
    }
    const currentPrimary = form.getFieldValue('primaryBaseId')
    if (currentPrimary && !selectedBaseIds.includes(currentPrimary)) {
      form.setFieldsValue({ primaryBaseId: selectedBaseIds[0] })
    }
  }, [form, selectedBaseIds, mode])

  const handleFinish = async (values: UserFormValues) => {
    await onSubmit(values)
  }

  return (
    <Drawer
      width={520}
      title={mode === 'create' ? 'Novo usuario' : 'Editar usuario'}
      open={open}
      onClose={onClose}
      destroyOnClose
      extra={
        <Button onClick={onClose} disabled={loading}>
          Fechar
        </Button>
      }
    >
      <Form layout="vertical" form={form} onFinish={handleFinish} preserve={false}>
        {mode === 'create' ? (
          <Form.Item
            label="Nome de usuario"
            name="username"
            rules={[{ required: true, message: 'Informe o nome de usuario' }]}
          >
            <Input placeholder="ex: maria.souza" />
          </Form.Item>
        ) : null}
        <Form.Item
          label="Nome completo"
          name="fullName"
          rules={[{ required: true, message: 'Informe o nome completo' }]}
        >
          <Input />
        </Form.Item>
        <Form.Item label="E-mail corporativo" name="email" rules={[{ required: true, type: 'email' }]}>
          <Input type="email" />
        </Form.Item>
        <Form.Item label="Telefone" name="phone">
          <Input placeholder="Opcional" />
        </Form.Item>
        <Form.Item
          label="Perfis"
          name="roles"
          rules={[{ required: true, message: 'Informe ao menos um perfil' }]}
        >
          <AdminRoleSelect mode="multiple" allowClear placeholder="Selecione os perfis" />
        </Form.Item>
        {mode === 'create' ? (
          <>
            <Form.Item
              label="Bases autorizadas"
              name="baseIds"
              rules={[{ required: true, message: 'Selecione ao menos uma base' }]}
            >
              <AdminBaseSelect mode="multiple" allowClear placeholder="Selecione as bases" size="large" />
            </Form.Item>
            <Form.Item label="Base principal" name="primaryBaseId">
              <AdminBaseSelect
                allowClear
                placeholder="Escolha a principal"
                filterIds={selectedBaseIds}
                size="large"
              />
            </Form.Item>
            <Form.Item label="Senha temporaria" name="temporaryPassword">
              <Input placeholder="Opcional" />
            </Form.Item>
          </>
        ) : null}
        <Space style={{ marginTop: 24 }}>
          <Button onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="primary" htmlType="submit" loading={loading}>
            {mode === 'create' ? 'Criar usuario' : 'Salvar alteracoes'}
          </Button>
        </Space>
      </Form>
    </Drawer>
  )
}

function BaseAssignmentDrawer({
  open,
  user,
  bases,
  basesLoading,
  loading,
  onClose,
  onSubmit,
}: {
  open: boolean
  user: AdminUser | null
  bases: AdminBaseSummary[]
  basesLoading: boolean
  loading: boolean
  onClose: () => void
  onSubmit: (payload: AdminUserBasesPayload) => Promise<void>
}) {
  const [selectedBases, setSelectedBases] = useState<string[]>([])
  const [primaryBase, setPrimaryBase] = useState<string | undefined>(undefined)

  useEffect(() => {
    if (!user) {
      setSelectedBases([])
      setPrimaryBase(undefined)
      return
    }
    const baseIds = user.bases?.map((base) => base.id) ?? []
    setSelectedBases(baseIds)
    setPrimaryBase(resolvePrimaryBase(user) ?? baseIds[0])
  }, [user])

  const handleSave = async () => {
    if (!selectedBases.length) {
      message.warning('Selecione ao menos uma base')
      return
    }
    const payload: AdminUserBasesPayload = {
      baseIds: selectedBases,
      primaryBaseId: primaryBase && selectedBases.includes(primaryBase) ? primaryBase : selectedBases[0],
    }
    await onSubmit(payload)
  }

  const availableBases = bases.filter((base) => selectedBases.includes(base.id))

  return (
    <Drawer
      width={520}
      title={user ? `Bases de ${user.fullName}` : 'Bases'}
      open={open}
      onClose={onClose}
      destroyOnClose
      extra={
        <Button onClick={onClose} disabled={loading}>
          Fechar
        </Button>
      }
    >
      <Space direction="vertical" style={{ width: '100%' }} size={24}>
        <div>
          <Text strong>Selecione as bases autorizadas</Text>
          <AdminBaseSelect
            mode="multiple"
            placeholder="Selecione as bases"
            value={selectedBases}
            onChange={(value) => {
              const ids = Array.isArray(value) ? (value as string[]) : []
              setSelectedBases(ids)
              if (!ids.includes(primaryBase ?? '')) {
                setPrimaryBase(ids[0])
              }
            }}
            size="large"
          />
        </div>
        <div>
          <Text strong>Base principal</Text>
          <AdminBaseSelect
            value={primaryBase}
            onChange={(value) => setPrimaryBase((value as string) ?? undefined)}
            placeholder="Escolha a base principal"
            allowClear
            filterIds={selectedBases}
            size="large"
          />
        </div>
        <div>
          <Text strong>Bases atuais</Text>
          {basesLoading ? (
            <Spin />
          ) : availableBases.length ? (
            <List
              dataSource={availableBases}
              renderItem={(item) => (
                <List.Item>
                  <Space direction="vertical" size={0}>
                    <Text>{item.tradeName ?? item.identification}</Text>
                    <Text type="secondary">{item.cnpj}</Text>
                  </Space>
                </List.Item>
              )}
            />
          ) : (
            <Empty description="Nenhuma base selecionada" />
          )}
        </div>
        <Space>
          <Button onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="primary" onClick={handleSave} loading={loading}>
            Salvar
          </Button>
        </Space>
      </Space>
    </Drawer>
  )
}
