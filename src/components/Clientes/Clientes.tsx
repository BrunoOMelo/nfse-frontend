'use client'

import React, { useState } from 'react'
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Typography,
  Modal,
  Form,
  Select,
  message,
  Tag,
} from 'antd'
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'

const { Title } = Typography
const { Option } = Select

interface Cliente {
  key: string
  nome: string
  email: string
  telefone: string
  cpfCnpj: string
  tipo: 'Pessoa Fisica' | 'Pessoa Juridica'
  status: 'Ativo' | 'Inativo'
  dataCadastro: string
  totalNotas: number
  valorTotal: number
}

const Clientes: React.FC = () => {
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingRecord, setEditingRecord] = useState<Cliente | null>(null)
  const [form] = Form.useForm()

  const data: Cliente[] = [
    {
      key: '1',
      nome: 'Joao Silva',
      email: 'joao.silva@email.com',
      telefone: '(11) 99999-9999',
      cpfCnpj: '123.456.789-00',
      tipo: 'Pessoa Fisica',
      status: 'Ativo',
      dataCadastro: '2024-01-15',
      totalNotas: 15,
      valorTotal: 25000,
    },
    {
      key: '2',
      nome: 'Maria Santos LTDA',
      email: 'contato@mariasantos.com.br',
      telefone: '(11) 3333-4444',
      cpfCnpj: '12.345.678/0001-90',
      tipo: 'Pessoa Juridica',
      status: 'Ativo',
      dataCadastro: '2024-01-10',
      totalNotas: 8,
      valorTotal: 45000,
    },
    {
      key: '3',
      nome: 'Pedro Oliveira',
      email: 'pedro.oliveira@email.com',
      telefone: '(11) 88888-7777',
      cpfCnpj: '987.654.321-00',
      tipo: 'Pessoa Fisica',
      status: 'Inativo',
      dataCadastro: '2024-01-05',
      totalNotas: 3,
      valorTotal: 5000,
    },
    {
      key: '4',
      nome: 'Ana Costa Consultoria',
      email: 'ana@anacosta.com.br',
      telefone: '(11) 2222-3333',
      cpfCnpj: '98.765.432/0001-10',
      tipo: 'Pessoa Juridica',
      status: 'Ativo',
      dataCadastro: '2024-01-20',
      totalNotas: 12,
      valorTotal: 35000,
    },
  ]

  const getStatusColor = (status: string) => (status === 'Ativo' ? 'green' : 'red')

  const handleEdit = (record: Cliente) => {
    setEditingRecord(record)
    form.setFieldsValue(record)
    setIsModalVisible(true)
  }

  const handleDelete = (record: Cliente) => {
    Modal.confirm({
      title: 'Confirmar exclusao',
      content: `Tem certeza que deseja excluir o cliente ${record.nome}?`,
      onOk() {
        message.success('Cliente excluido com sucesso!')
      },
    })
  }

  const handleModalOk = () => {
    form.validateFields().then((values) => {
      console.log('Valores do formulario:', values)
      message.success('Cliente salvo com sucesso!')
      setIsModalVisible(false)
      form.resetFields()
      setEditingRecord(null)
    })
  }

  const handleModalCancel = () => {
    setIsModalVisible(false)
    form.resetFields()
    setEditingRecord(null)
  }

  const columns: ColumnsType<Cliente> = [
    { title: 'Nome', dataIndex: 'nome', key: 'nome' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Telefone', dataIndex: 'telefone', key: 'telefone' },
    { title: 'CPF/CNPJ', dataIndex: 'cpfCnpj', key: 'cpfCnpj' },
    {
      title: 'Tipo',
      dataIndex: 'tipo',
      key: 'tipo',
      render: (tipo) => <Tag color="blue">{tipo}</Tag>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <Tag color={getStatusColor(status)}>{status}</Tag>,
    },
    { title: 'Data de Cadastro', dataIndex: 'dataCadastro', key: 'dataCadastro' },
    { title: 'Notas Emitidas', dataIndex: 'totalNotas', key: 'totalNotas' },
    {
      title: 'Valor Total',
      dataIndex: 'valorTotal',
      key: 'valorTotal',
      render: (valor) => `R$ ${valor.toFixed(2)}`,
    },
    {
      title: 'Acoes',
      key: 'acoes',
      render: (_, record) => (
        <Space size="middle">
          <Button icon={<EyeOutlined />} type="link" onClick={() => message.info('Visualizar cliente')}>
            Ver
          </Button>
          <Button icon={<EditOutlined />} type="link" onClick={() => handleEdit(record)}>
            Editar
          </Button>
          <Button icon={<DeleteOutlined />} type="link" danger onClick={() => handleDelete(record)}>
            Excluir
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <Title level={3} style={{ margin: 0 }}>
            Clientes
          </Title>
          <Typography.Text type="secondary">
            Gerencie clientes, acompanhe historico e visualize dados relevantes
          </Typography.Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>
          Novo cliente
        </Button>
      </div>

      <Card className="dashboard-card">
        <div className="flex flex-wrap gap-4 items-center">
          <Input.Search
            placeholder="Buscar por nome ou e-mail"
            allowClear
            enterButton={<SearchOutlined />}
            style={{ width: 360 }}
            size="middle"
          />
          <Select placeholder="Tipo" style={{ width: 150 }} allowClear size="middle">
            <Option value="Pessoa Fisica">Pessoa Fisica</Option>
            <Option value="Pessoa Juridica">Pessoa Juridica</Option>
          </Select>
          <Select placeholder="Status" style={{ width: 150 }} allowClear size="middle">
            <Option value="Ativo">Ativo</Option>
            <Option value="Inativo">Inativo</Option>
          </Select>
          <Button type="primary" icon={<SearchOutlined />} size="middle">
            Filtrar
          </Button>
        </div>
      </Card>

      <Card className="dashboard-card">
        <Table
          columns={columns}
          dataSource={data}
          pagination={{
            total: data.length,
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} de ${total} itens`,
          }}
          scroll={{ x: 1000 }}
        />
      </Card>

      <Modal
        title={editingRecord ? 'Editar Cliente' : 'Novo Cliente'}
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        width={600}
      >
        <Form form={form} layout="vertical" initialValues={{ tipo: 'Pessoa Fisica', status: 'Ativo' }}>
          <Form.Item
            name="nome"
            label="Nome/Razao Social"
            rules={[{ required: true, message: 'Por favor, insira o nome!' }]}
          >
            <Input placeholder="Nome completo ou razao social" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, message: 'Por favor, insira o email!' }, { type: 'email', message: 'Por favor, insira um email valido!' }]}
          >
            <Input placeholder="email@exemplo.com" />
          </Form.Item>

          <Form.Item
            name="telefone"
            label="Telefone"
            rules={[{ required: true, message: 'Por favor, insira o telefone!' }]}
          >
            <Input placeholder="(11) 99999-9999" />
          </Form.Item>

          <Form.Item
            name="cpfCnpj"
            label="CPF/CNPJ"
            rules={[{ required: true, message: 'Por favor, insira o CPF ou CNPJ!' }]}
          >
            <Input placeholder="000.000.000-00 ou 00.000.000/0000-00" />
          </Form.Item>

          <Form.Item
            name="tipo"
            label="Tipo"
            rules={[{ required: true, message: 'Por favor, selecione o tipo!' }]}
          >
            <Select>
              <Option value="Pessoa Fisica">Pessoa Fisica</Option>
              <Option value="Pessoa Juridica">Pessoa Juridica</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: 'Por favor, selecione o status!' }]}
          >
            <Select>
              <Option value="Ativo">Ativo</Option>
              <Option value="Inativo">Inativo</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Clientes
