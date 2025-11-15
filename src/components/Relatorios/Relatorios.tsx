'use client'

import React, { useState } from 'react'
import {
  Card,
  Row,
  Col,
  Select,
  DatePicker,
  Button,
  Typography,
  Space,
  Table,
  Statistic,
} from 'antd'
import {
  BarChartOutlined,
  LineChartOutlined,
  PieChartOutlined,
  DownloadOutlined,
  PrinterOutlined,
} from '@ant-design/icons'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import type { ColumnsType } from 'antd/es/table'

const { Title } = Typography
const { RangePicker } = DatePicker
const { Option } = Select

const Relatorios: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month')
  const [selectedChart, setSelectedChart] = useState('line')

  // Dados mockados para gráficos
  const monthlyData = [
    { name: 'Jan', notas: 120, valor: 45000, clientes: 25 },
    { name: 'Fev', notas: 150, valor: 52000, clientes: 30 },
    { name: 'Mar', notas: 180, valor: 68000, clientes: 35 },
    { name: 'Abr', notas: 200, valor: 75000, clientes: 40 },
    { name: 'Mai', notas: 220, valor: 82000, clientes: 45 },
    { name: 'Jun', notas: 250, valor: 95000, clientes: 50 },
  ]

  const statusData = [
    { name: 'Emitidas', value: 45, color: '#52c41a' },
    { name: 'Pendentes', value: 25, color: '#faad14' },
    { name: 'Canceladas', value: 15, color: '#ff4d4f' },
    { name: 'Rejeitadas', value: 15, color: '#d9d9d9' },
  ]

  const topClientsData = [
    { name: 'João Silva', valor: 25000, notas: 15 },
    { name: 'Maria Santos LTDA', valor: 45000, notas: 8 },
    { name: 'Ana Costa Consultoria', valor: 35000, notas: 12 },
    { name: 'Pedro Oliveira', valor: 5000, notas: 3 },
    { name: 'Carlos Ferreira', valor: 12000, notas: 6 },
  ]

  const topClientsColumns: ColumnsType<any> = [
    {
      title: 'Cliente',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Valor Total',
      dataIndex: 'valor',
      key: 'valor',
      render: (value: number) => `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      sorter: (a, b) => a.valor - b.valor,
    },
    {
      title: 'Total de Notas',
      dataIndex: 'notas',
      key: 'notas',
      sorter: (a, b) => a.notas - b.notas,
    },
  ]

  const renderChart = () => {
    switch (selectedChart) {
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="notas"
                stroke="#1890ff"
                strokeWidth={2}
                name="Notas Emitidas"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="valor"
                stroke="#52c41a"
                strokeWidth={2}
                name="Faturamento (R$)"
              />
            </LineChart>
          </ResponsiveContainer>
        )
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => [`R$ ${value.toLocaleString('pt-BR')}`, 'Faturamento']} />
              <Bar dataKey="valor" fill="#1890ff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => {
                  const value = typeof percent === 'number' ? percent : 0
                  return `${name} ${(value * 100).toFixed(0)}%`
                }}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        )
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <Title level={2} className="!mb-2">Relatórios</Title>
          <p className="text-gray-600">Análises e relatórios detalhados do sistema</p>
        </div>
        <Space>
          <Button icon={<DownloadOutlined />}>Exportar PDF</Button>
          <Button icon={<PrinterOutlined />}>Imprimir</Button>
        </Space>
      </div>

      {/* Filtros */}
      <Card className="dashboard-card">
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={8} md={6}>
            <Select
              value={selectedPeriod}
              onChange={setSelectedPeriod}
              style={{ width: '100%' }}
            >
              <Option value="week">Última Semana</Option>
              <Option value="month">Último Mês</Option>
              <Option value="quarter">Último Trimestre</Option>
              <Option value="year">Último Ano</Option>
            </Select>
          </Col>
          <Col xs={24} sm={8} md={6}>
            <RangePicker style={{ width: '100%' }} />
          </Col>
          <Col xs={24} sm={8} md={6}>
            <Select
              value={selectedChart}
              onChange={setSelectedChart}
              style={{ width: '100%' }}
            >
              <Option value="line">
                <LineChartOutlined /> Linha
              </Option>
              <Option value="bar">
                <BarChartOutlined /> Barras
              </Option>
              <Option value="pie">
                <PieChartOutlined /> Pizza
              </Option>
            </Select>
          </Col>
          <Col xs={24} sm={24} md={6}>
            <Button type="primary" style={{ width: '100%' }}>
              Gerar Relatório
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Métricas Resumidas */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="dashboard-card">
            <Statistic
              title="Total de Notas"
              value={1128}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="dashboard-card">
            <Statistic
              title="Faturamento Total"
              value={125000}
              precision={2}
              valueStyle={{ color: '#52c41a' }}
              prefix="R$"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="dashboard-card">
            <Statistic
              title="Clientes Ativos"
              value={89}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="dashboard-card">
            <Statistic
              title="Taxa de Sucesso"
              value={94.5}
              precision={1}
              valueStyle={{ color: '#13c2c2' }}
              suffix="%"
            />
          </Card>
        </Col>
      </Row>

      {/* Gráfico Principal */}
      <Card title="Análise de Performance" className="dashboard-card">
        {renderChart()}
      </Card>

      {/* Tabelas de Dados */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Top 5 Clientes" className="dashboard-card">
            <Table
              columns={topClientsColumns}
              dataSource={topClientsData}
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Status das Notas" className="dashboard-card">
            <div className="space-y-4">
              {statusData.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-gray-700">{item.name}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-600 font-medium">{item.value}%</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Relatório Detalhado */}
      <Card title="Relatório Detalhado" className="dashboard-card">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">1,128</div>
              <div className="text-sm text-gray-600">Notas Emitidas</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">R$ 125.000</div>
              <div className="text-sm text-gray-600">Faturamento Total</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">89</div>
              <div className="text-sm text-gray-600">Clientes Ativos</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">94.5%</div>
              <div className="text-sm text-gray-600">Taxa de Sucesso</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default Relatorios
