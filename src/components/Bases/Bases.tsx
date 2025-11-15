"use client"

import React, { useEffect, useState } from "react"
import { Card, Table, Button, Space, Tag, Input, Select, Row, Col, Typography, Modal, message, Popconfirm, Tooltip, Divider } from "antd"
import { PlusOutlined, EditOutlined, DeleteOutlined, SettingOutlined, SearchOutlined, FilterOutlined, ReloadOutlined, EyeOutlined, PoweroffOutlined, CheckCircleOutlined } from "@ant-design/icons"
import { Base, TipoBase, TIPO_BASE_LABELS, UF_OPTIONS } from "@/types/base"
import { baseService } from "@/services/baseService"
import BaseForm from "@/components/Bases/BaseForm"
import BaseConfigModal from "@/components/Bases/BaseConfigModal"

const { Title } = Typography
const { Search } = Input
const { Option } = Select

export default function Bases() {
  const controlSize: "middle" = "middle"
  const [bases, setBases] = useState<Base[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<TipoBase | "ALL">("ALL")
  const [filterState, setFilterState] = useState<string>("ALL")
  const [filterActive, setFilterActive] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL")

  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false)
  const [editingBase, setEditingBase] = useState<Base | null>(null)
  const [selectedBaseId, setSelectedBaseId] = useState<string | null>(null)

  useEffect(() => { loadBases() }, [])

  const loadBases = async () => {
    setLoading(true)
    try {
      const data = await baseService.getAllBases()
      setBases(data)
    } catch {
      message.error("Erro ao carregar bases")
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (term?: string) => {
    const t = term ?? searchTerm
    if (!t.trim()) { loadBases(); return }
    setLoading(true)
    try {
      const data = await baseService.searchBases(t)
      setBases(data)
    } catch {
      message.error("Erro ao buscar bases")
    } finally {
      setLoading(false)
    }
  }

  const handleFilter = () => {
    let filtered = [...bases]
    if (filterType !== "ALL") filtered = filtered.filter(b => b.tipoBase === filterType)
    if (filterState !== "ALL") filtered = filtered.filter(b => b.uf === filterState)
    if (filterActive !== "ALL") filtered = filtered.filter(b => filterActive === "ACTIVE" ? b.ativo : !b.ativo)
    setBases(filtered)
  }

  const handleCreate = () => { setEditingBase(null); setIsFormModalOpen(true) }
  const handleEdit = (base: Base) => { setEditingBase(base); setIsFormModalOpen(true) }
  const handleConfig = (baseId: string) => { setSelectedBaseId(baseId); setIsConfigModalOpen(true) }

  const handleDelete = async (id: string) => {
    try { await baseService.deleteBase(id); message.success("Base excluída com sucesso"); loadBases() }
    catch { message.error("Erro ao excluir base") }
  }

  const handleToggleStatus = async (base: Base) => {
    try {
      if (base.ativo) { await baseService.deactivateBase(base.id); message.success("Base desativada com sucesso") }
      else { await baseService.activateBase(base.id); message.success("Base ativada com sucesso") }
      loadBases()
    } catch { message.error("Erro ao alterar status da base") }
  }

  const handleFormSuccess = () => { setIsFormModalOpen(false); setEditingBase(null); loadBases() }

  const columns = [
    {
      title: "Identificação",
      dataIndex: "identificacao",
      key: "identificacao",
      width: 180,
      ellipsis: true,
      render: (text: string, record: Base) => (
        <div>
          <div style={{ fontWeight: "bold" }}>{text}</div>
          <div style={{ fontSize: 12, color: "#666" }}>{record.cnpj}</div>
        </div>
      )
    },
    { title: "Razão Social", dataIndex: "razaoSocial", key: "razaoSocial", width: 220, ellipsis: true },
    {
      title: "Tipo",
      dataIndex: "tipoBase",
      key: "tipoBase",
      width: 140,
      render: (tipo: TipoBase) => <Tag color="blue">{TIPO_BASE_LABELS[tipo]}</Tag>
    },
    {
      title: "Localização",
      key: "location",
      width: 180,
      render: (r: Base) => (
        <div>
          <div>{r.municipio}</div>
          <div style={{ fontSize: 12, color: "#666" }}>{r.uf}</div>
        </div>
      )
    },
    {
      title: "Responsável",
      key: "responsible",
      width: 200,
      ellipsis: true,
      render: (r: Base) => (
        <div>
          <div>{r.responsavelNome} {r.responsavelSobrenome}</div>
          <div style={{ fontSize: 12, color: "#666" }}>{r.responsavelEmail}</div>
        </div>
      )
    },
    {
      title: "Status",
      dataIndex: "ativo",
      key: "ativo",
      width: 120,
      render: (ativo: boolean) => <Tag color={ativo ? "green" : "red"}>{ativo ? "Ativo" : "Inativo"}</Tag>
    },
    {
      title: "Ações",
      key: "actions",
      width: 220,
      render: (_: any, record: Base) => (
        <Space size="small">
          <Tooltip title="Visualizar"><Button type="text" icon={<EyeOutlined />} size="small" /></Tooltip>
          <Tooltip title="Editar"><Button type="text" icon={<EditOutlined />} size="small" onClick={() => handleEdit(record)} /></Tooltip>
          <Tooltip title="Configurações"><Button type="text" icon={<SettingOutlined />} size="small" onClick={() => handleConfig(record.id)} /></Tooltip>
          <Tooltip title={record.ativo ? "Desativar" : "Ativar"}><Button type="text" icon={record.ativo ? <PoweroffOutlined /> : <CheckCircleOutlined />} size="small" onClick={() => handleToggleStatus(record)} /></Tooltip>
          <Popconfirm title="Tem certeza que deseja excluir esta base?" onConfirm={() => handleDelete(record.id)} okText="Sim" cancelText="Não">
            <Tooltip title="Excluir"><Button type="text" danger icon={<DeleteOutlined />} size="small" /></Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <div style={{ marginBottom: 16 }}>
          <Row justify="space-between" align="middle">
            <Col><Title level={2} style={{ margin: 0 }}>Bases</Title></Col>
            <Col><Button type="primary" icon={<PlusOutlined />} size={controlSize} onClick={handleCreate}>Nova Base</Button></Col>
          </Row>
        </div>

        <Divider />

        <Row gutter={16} align="middle" style={{ marginBottom: 16 }}>
          <Col span={8}>
            <Search placeholder="Buscar por identificação, CNPJ, razão social..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onSearch={handleSearch} enterButton={<SearchOutlined />} allowClear size={controlSize} />
          </Col>
          <Col span={4}>
            <Select placeholder="Tipo" value={filterType} onChange={setFilterType} style={{ width: "100%" }} size={controlSize}>
              <Option value="ALL">Todos os tipos</Option>
              {Object.entries(TIPO_BASE_LABELS).map(([value, label]) => (
                <Option key={value} value={value}>{label}</Option>
              ))}
            </Select>
          </Col>
          <Col span={4}>
            <Select placeholder="Estado" value={filterState} onChange={setFilterState} style={{ width: "100%" }} size={controlSize}>
              <Option value="ALL">Todos os estados</Option>
              {UF_OPTIONS.map((uf) => (<Option key={uf.value} value={uf.value}>{uf.label}</Option>))}
            </Select>
          </Col>
          <Col span={4}>
            <Select placeholder="Status" value={filterActive} onChange={setFilterActive} style={{ width: "100%" }} size={controlSize}>
              <Option value="ALL">Todos</Option>
              <Option value="ACTIVE">Ativos</Option>
              <Option value="INACTIVE">Inativos</Option>
            </Select>
          </Col>
          <Col span={4}>
            <Space>
              <Button icon={<FilterOutlined />} onClick={handleFilter} size={controlSize}>Filtrar</Button>
              <Button icon={<ReloadOutlined />} onClick={loadBases} size={controlSize}>Atualizar</Button>
            </Space>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={bases}
          loading={loading}
          rowKey="id"
          scroll={{ x: 1000 }}
          size="middle"
          pagination={{ pageSize: 10, showSizeChanger: true, showQuickJumper: true, showTotal: (t, r) => `${r[0]}-${r[1]} de ${t} bases` }}
        />
      </Card>

      <BaseForm open={isFormModalOpen} onClose={() => { setIsFormModalOpen(false); setEditingBase(null) }} base={editingBase} onSuccess={handleFormSuccess} />
      <BaseConfigModal open={isConfigModalOpen} onClose={() => { setIsConfigModalOpen(false); setSelectedBaseId(null) }} baseId={selectedBaseId} />
    </div>
  )
}

