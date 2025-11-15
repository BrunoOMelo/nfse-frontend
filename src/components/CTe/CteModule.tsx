'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import dayjs, { type Dayjs } from 'dayjs'
import {
  Row,
  Col,
  Card,
  Typography,
  Button,
  Tag,
  Table,
  Select,
  DatePicker,
  Input,
  message,
  Tooltip,
  Space,
  Timeline,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  PlusOutlined,
  SearchOutlined,
  DownloadOutlined,
  EyeOutlined,
  EditOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  QuestionCircleOutlined,
  CloudUploadOutlined,
} from '@ant-design/icons'
import CteWizard from './CteWizard'
import CteTutorial from './CteTutorial'
import CteDetailDrawer from './CteDetailDrawer'
import API_ENDPOINTS from '@/lib/api'
import { authorizedFetch } from '@/services/httpClient'
import { AdminFilterCard } from '@/components/Admin/Common/AdminFilterCard'

const { Title, Text } = Typography
const { RangePicker } = DatePicker
const { Option } = Select

type DateRangeValue = [Dayjs | null, Dayjs | null] | null
type CteStatus = 'Emitida' | 'Processando' | 'Erro' | 'Cancelada'

type PaginationState = {
  current: number
  pageSize: number
  total: number
}

type CteData = {
  id: string
  chaveAcesso: string
  numero: string
  serie: string
  dataEmissao: string
  status: CteStatus
  valor: number
  remetente: string
  destinatario: string
  ufOrigem: string
  ufDestino: string
}

function resolveStatusColor(status: CteStatus) {
  switch (status) {
    case 'Emitida':
      return 'green'
    case 'Processando':
      return 'blue'
    case 'Erro':
      return 'red'
    case 'Cancelada':
      return 'default'
    default:
      return 'blue'
  }
}

function resolveStatusTag(status: CteStatus) {
  switch (status) {
    case 'Emitida':
      return <Tag color="success" icon={<CheckCircleOutlined />}>Emitida</Tag>
    case 'Processando':
      return <Tag color="processing" icon={<ClockCircleOutlined />}>Processando</Tag>
    case 'Erro':
      return <Tag color="error" icon={<ExclamationCircleOutlined />}>Com erro</Tag>
    case 'Cancelada':
      return <Tag color="default" icon={<InfoCircleOutlined />}>Cancelada</Tag>
    default:
      return <Tag>Indefinido</Tag>
  }
}

export default function CteModule() {
  const [wizardVisible, setWizardVisible] = useState(false)
  const [tutorialVisible, setTutorialVisible] = useState(false)
  const [detailCteId, setDetailCteId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | CteStatus>('all')
  const [dateRange, setDateRange] = useState<DateRangeValue>(null)
  const [cteData, setCteData] = useState<CteData[]>([])
  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
    total: 0,
  })

  const loadCtes = useCallback(async (page = 1, size = 10) => {
    setLoading(true)
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000)
      const response = await authorizedFetch(
        `${API_ENDPOINTS.CTE_LIST}?page=${page - 1}&size=${size}`,
        {
          signal: controller.signal,
        },
      )
      clearTimeout(timeoutId)

      if (!response.ok) {
        throw new Error(`Erro ao carregar CT-es: ${response.status}`)
      }

      const data = await response.json()
      const ctes: CteData[] = (data.content ?? []).map(
        (cte: Record<string, unknown>, index: number) => {
          const statusSefaz = String(cte.statusSefaz ?? 'ERRO').toUpperCase()
          let status: CteStatus = 'Erro'
          if (statusSefaz === 'AUTORIZADO') {
            status = 'Emitida'
          } else if (statusSefaz === 'PROCESSANDO') {
            status = 'Processando'
          } else if (statusSefaz === 'CANCELADO') {
            status = 'Cancelada'
          }

          const emissao = typeof cte.dataEmissaoCte === 'string' ? cte.dataEmissaoCte : null
          const rawId =
            (cte.idCte as string | number | undefined) ??
            (cte.chaveAcessoCte as string | number | undefined) ??
            (cte.numeroCte as string | number | undefined) ??
            `cte-${page}-${size}-${index}`

          return {
            id: String(rawId),
            chaveAcesso: String(cte.chaveAcessoCte ?? ''),
            numero: String(cte.numeroCte ?? ''),
            serie: String(cte.serieCte ?? ''),
            dataEmissao: emissao ? new Date(emissao).toISOString().split('T')[0] : '',
            status,
            valor: Number(cte.valorTotal ?? 0),
            remetente: String(cte.remetente ?? 'Não informado'),
            destinatario: String(cte.destinatario ?? 'Não informado'),
            ufOrigem: String(cte.ufOrigem ?? ''),
            ufDestino: String(cte.ufDestino ?? ''),
          }
        },
      )

      setCteData(ctes)
      setPagination({
        current: page,
        pageSize: size,
        total: Number(data.totalElements ?? ctes.length),
      })
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        message.error('Tempo limite excedido ao carregar CT-es')
      } else {
        console.error(error)
        message.error('Erro ao carregar CT-es. Verifique sua conexão e tente novamente.')
      }
      setCteData([])
      setPagination({ current: 1, pageSize: 10, total: 0 })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCtes()
  }, [loadCtes])

  const filteredData = useMemo(() => {
    const normalized = searchText.trim().toLowerCase()
    return cteData.filter((item) => {
      const matchesSearch = !normalized
        ? true
        : item.numero.toLowerCase().includes(normalized) ||
          item.remetente.toLowerCase().includes(normalized) ||
          item.destinatario.toLowerCase().includes(normalized)
      const matchesStatus = statusFilter === 'all' ? true : item.status === statusFilter

      if (dateRange && dateRange[0] && dateRange[1]) {
        const emission = item.dataEmissao ? dayjs(item.dataEmissao) : null
        const matchesDate = emission
          ? emission.isBetween(dateRange[0], dateRange[1], 'day', '[]')
          : false
        return matchesSearch && matchesStatus && matchesDate
      }

      return matchesSearch && matchesStatus
    })
  }, [cteData, dateRange, searchText, statusFilter])

  const totalEmitidas = useMemo(
    () => filteredData.filter((item) => item.status === 'Emitida').length,
    [filteredData],
  )
  const totalProcessando = useMemo(
    () => filteredData.filter((item) => item.status === 'Processando').length,
    [filteredData],
  )
  const totalErro = useMemo(
    () => filteredData.filter((item) => item.status === 'Erro').length,
    [filteredData],
  )
  const valorTotal = useMemo(
    () => filteredData.reduce((acc, item) => acc + item.valor, 0),
    [filteredData],
  )


  const columns: ColumnsType<CteData> = [
    {
      title: 'CT-e',
      dataIndex: 'numero',
      key: 'numero',
      render: (value: string, record) => (
        <div className="author-info">
          <Title level={5}>CT-e {value || 'N/D'}</Title>
          <p>Série {record.serie || 'N/D'} • {record.chaveAcesso || 'Chave não disponível'}</p>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: CteStatus) => resolveStatusTag(status),
    },
    {
      title: 'Valor',
      dataIndex: 'valor',
      key: 'valor',
      align: 'right',
      render: (valor: number) =>
        new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor),
    },
    {
      title: 'Remetente',
      dataIndex: 'remetente',
      key: 'remetente',
    },
    {
      title: 'Destinatário',
      dataIndex: 'destinatario',
      key: 'destinatario',
    },
    {
      title: 'Rota',
      key: 'route',
      render: (_, record) => `${record.ufOrigem || '--'} → ${record.ufDestino || '--'}`,
    },
    {
      title: 'Emissão',
      dataIndex: 'dataEmissao',
      key: 'dataEmissao',
    },
    {
      title: 'Ações',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Tooltip title="Visualizar detalhes">
            <Button
              type="text"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handleViewDetails(record)}
            />
          </Tooltip>
          <Tooltip title="Baixar XML">
            <Button type="text" icon={<DownloadOutlined />} size="small" />
          </Tooltip>
          <Tooltip title="Editar rascunho">
            <Button type="text" icon={<EditOutlined />} size="small" />
          </Tooltip>
        </Space>
      ),
    },
  ]

  const handleResetFilters = () => {
    setSearchText('')
    setStatusFilter('all')
    setDateRange(null)
    loadCtes(1, pagination.pageSize)
  }

  const handleSearchFilters = () => {
    loadCtes(1, pagination.pageSize)
  }

  const handleTablePageChange = (page: number, pageSize?: number) => {
    const nextSize = pageSize ?? pagination.pageSize
    setPagination({ current: page, pageSize: nextSize, total: pagination.total })
    loadCtes(page, nextSize)
  }

  const handleViewDetails = (record: CteData) => {
    setDetailCteId(record.id)
  }

  const detailDrawerOpen = Boolean(detailCteId)

  return (
    <div className="layout-content">
      <Card bordered={false} className="header-solid ant-card" style={{ marginBottom: 24 }}>
        <div className="project-ant">
          <div>
            <Title level={4}>Conhecimento de Transporte Eletrônico</Title>
            <p>Resumo focado das operações e integrações de CT-e.</p>
          </div>
          <Space>
            <Button icon={<QuestionCircleOutlined />} onClick={() => setTutorialVisible(true)}>
              Tutorial
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setWizardVisible(true)}>
              Emitir CT-e
            </Button>
          </Space>
        </div>
      </Card>

      <Row className="rowgap-vbox" gutter={[24, 0]}>
        <Col xs={24} sm={12} lg={6} className="mb-24">
          <Card bordered={false} className="criclebox">
            <div className="number">
              <Row align="middle" gutter={[24, 0]}>
                <Col xs={18}>
                  <span>CT-es emitidas</span>
                  <Title level={3}>
                    {totalEmitidas}
                    <small className="bnb2"> autorizadas</small>
                  </Title>
                </Col>
                <Col xs={6}>
                  <div className="icon-box">
                    <span>
                      <CheckCircleOutlined />
                    </span>
                  </div>
                </Col>
              </Row>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6} className="mb-24">
          <Card bordered={false} className="criclebox">
            <div className="number">
              <Row align="middle" gutter={[24, 0]}>
                <Col xs={18}>
                  <span>Processando</span>
                  <Title level={3}>
                    {totalProcessando}
                    <small className="bnb2"> em análise</small>
                  </Title>
                </Col>
                <Col xs={6}>
                  <div className="icon-box" style={{ background: '#F4B740' }}>
                    <span>
                      <ClockCircleOutlined />
                    </span>
                  </div>
                </Col>
              </Row>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6} className="mb-24">
          <Card bordered={false} className="criclebox">
            <div className="number">
              <Row align="middle" gutter={[24, 0]}>
                <Col xs={18}>
                  <span>Com erro</span>
                  <Title level={3}>
                    {totalErro}
                    <small className="bnb2"> atenção</small>
                  </Title>
                </Col>
                <Col xs={6}>
                  <div className="icon-box" style={{ background: '#E31A1A' }}>
                    <span>
                      <ExclamationCircleOutlined />
                    </span>
                  </div>
                </Col>
              </Row>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6} className="mb-24">
          <Card bordered={false} className="criclebox">
            <div className="number">
              <Row align="middle" gutter={[24, 0]}>
                <Col xs={18}>
                  <span>Valor total</span>
                  <Title level={3}>
                    {new Intl.NumberFormat('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                    }).format(valorTotal)}
                  </Title>
                </Col>
                <Col xs={6}>
                  <div className="icon-box" style={{ background: '#4318FF' }}>
                    <span>
                      <CloudUploadOutlined />
                    </span>
                  </div>
                </Col>
              </Row>
            </div>
          </Card>
        </Col>
      </Row>

      <Card bordered={false} className="header-solid ant-card" style={{ marginBottom: 16 }}>
        <div className="project-ant" style={{ marginBottom: 12 }}>
          <div>
            <Title level={5}>Filtrar CT-es</Title>
            <p>Combine filtros para localizar emissões específicas.</p>
          </div>
        </div>
        <AdminFilterCard
          fields={[
            <Input
              key="cte-search"
              prefix={<SearchOutlined />}
              placeholder="Número, remetente ou destinatário"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              allowClear
              size="large"
            />,
            <Select
              key="cte-status"
              value={statusFilter}
              onChange={(value) => setStatusFilter(value)}
              style={{ width: '100%' }}
              popupMatchSelectWidth={false}
              size="large"
            >
              <Option value="all">Todos os status</Option>
              <Option value="Emitida">Emitida</Option>
              <Option value="Processando">Processando</Option>
              <Option value="Erro">Erro</Option>
              <Option value="Cancelada">Cancelada</Option>
            </Select>,
            <RangePicker
              key="cte-date"
              value={dateRange}
              onChange={(value) => setDateRange(value)}
              style={{ width: '100%' }}
              placeholder={['Data inicial', 'Data final']}
              size="large"
            />,
          ]}
          onSearch={handleSearchFilters}
          onReset={handleResetFilters}
        />
      </Card>

      <Row gutter={[24, 0]}>
        <Col xs={24} className="mb-24">
          <Card bordered={false} className="header-solid cardbody h-full">
            <div className="project-ant" style={{ marginBottom: 16 }}>
              <div>
                <Text strong>CT-es em acompanhamento</Text>
                <Text type="secondary" style={{ display: 'block' }}>
                  Atualização contínua. Total listado: {filteredData.length} registros.
                </Text>
              </div>
              <Space>
                <Button icon={<CloudUploadOutlined />}>Importar CT-e</Button>
                <Button icon={<DownloadOutlined />}>Exportar</Button>
              </Space>
            </div>
            <Table<CteData>
              columns={columns}
              dataSource={filteredData}
              rowKey={(record) => record.id}
              loading={loading}
              pagination={{
                current: pagination.current,
                pageSize: pagination.pageSize,
                total: pagination.total,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} de ${total} registros`,
                onChange: (page, pageSize) => handleTablePageChange(page, pageSize),
              }}
              scroll={{ x: 960 }}
            />
          </Card>
        </Col>
      </Row>

      <CteWizard visible={wizardVisible} onClose={() => setWizardVisible(false)} />
      <CteTutorial visible={tutorialVisible} onClose={() => setTutorialVisible(false)} />
      <CteDetailDrawer
        cteId={detailCteId}
        open={detailDrawerOpen}
        onClose={() => setDetailCteId(null)}
      />
    </div>
  )
}
