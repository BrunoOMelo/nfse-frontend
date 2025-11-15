'use client'

import React, { useState } from 'react'
import {
  Card,
  Form,
  Input,
  Button,
  Switch,
  Select,
  Typography,
  Row,
  Col,
  Divider,
  message,
  Upload,
  Avatar,
} from 'antd'
import {
  UserOutlined,
  SettingOutlined,
  SecurityScanOutlined,
  BellOutlined,
  UploadOutlined,
} from '@ant-design/icons'

const { Title, Text } = Typography
const { Option } = Select
const { TextArea } = Input

const Configuracoes: React.FC = () => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const handleSave = async (values: any) => {
    setLoading(true)
    try {
      // Simular salvamento
      await new Promise(resolve => setTimeout(resolve, 1000))
      message.success('Configurações salvas com sucesso!')
    } catch (error) {
      message.error('Erro ao salvar configurações!')
    } finally {
      setLoading(false)
    }
  }

  const uploadProps = {
    name: 'file',
    action: '/api/upload',
    headers: {
      authorization: 'authorization-text',
    },
    onChange(info: any) {
      if (info.file.status !== 'uploading') {
        console.log(info.file, info.fileList)
      }
      if (info.file.status === 'done') {
        message.success(`${info.file.name} arquivo enviado com sucesso!`)
      } else if (info.file.status === 'error') {
        message.error(`${info.file.name} falha no upload.`)
      }
    },
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Title level={2} className="!mb-2">Configurações</Title>
        <p className="text-gray-600">Gerencie as configurações do sistema e sua conta</p>
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSave}
        initialValues={{
          notifications: true,
          emailNotifications: true,
          smsNotifications: false,
          theme: 'light',
          language: 'pt-BR',
        }}
      >
        <Row gutter={[24, 24]}>
          {/* Perfil do Usuário */}
          <Col xs={24} lg={12}>
            <Card
              title={
                <div className="flex items-center space-x-2">
                  <UserOutlined />
                  <span>Perfil do Usuário</span>
                </div>
              }
              className="dashboard-card"
            >
              <div className="flex items-center space-x-4 mb-6">
                <Avatar size={80} icon={<UserOutlined />} />
                <div>
                  <Upload {...uploadProps}>
                    <Button icon={<UploadOutlined />}>Alterar Foto</Button>
                  </Upload>
                  <div className="text-sm text-gray-500 mt-2">
                    JPG, PNG ou GIF (máx. 2MB)
                  </div>
                </div>
              </div>

              <Form.Item
                name="name"
                label="Nome Completo"
                rules={[{ required: true, message: 'Por favor, insira o nome!' }]}
              >
                <Input placeholder="Seu nome completo" />
              </Form.Item>

              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: 'Por favor, insira o email!' },
                  { type: 'email', message: 'Por favor, insira um email válido!' }
                ]}
              >
                <Input placeholder="seu@email.com" />
              </Form.Item>

              <Form.Item
                name="phone"
                label="Telefone"
                rules={[{ required: true, message: 'Por favor, insira o telefone!' }]}
              >
                <Input placeholder="(11) 99999-9999" />
              </Form.Item>

              <Form.Item
                name="company"
                label="Empresa"
                rules={[{ required: true, message: 'Por favor, insira o nome da empresa!' }]}
              >
                <Input placeholder="Nome da sua empresa" />
              </Form.Item>
            </Card>
          </Col>

          {/* Configurações do Sistema */}
          <Col xs={24} lg={12}>
            <Card
              title={
                <div className="flex items-center space-x-2">
                  <SettingOutlined />
                  <span>Configurações do Sistema</span>
                </div>
              }
              className="dashboard-card"
            >
              <Form.Item
                name="theme"
                label="Tema"
                rules={[{ required: true, message: 'Por favor, selecione o tema!' }]}
              >
                <Select>
                  <Option value="light">Claro</Option>
                  <Option value="dark">Escuro</Option>
                  <Option value="auto">Automático</Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="language"
                label="Idioma"
                rules={[{ required: true, message: 'Por favor, selecione o idioma!' }]}
              >
                <Select>
                  <Option value="pt-BR">Português (Brasil)</Option>
                  <Option value="en-US">English (US)</Option>
                  <Option value="es-ES">Español</Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="timezone"
                label="Fuso Horário"
                rules={[{ required: true, message: 'Por favor, selecione o fuso horário!' }]}
              >
                <Select>
                  <Option value="America/Sao_Paulo">Brasília (GMT-3)</Option>
                  <Option value="America/New_York">Nova York (GMT-5)</Option>
                  <Option value="Europe/London">Londres (GMT+0)</Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="dateFormat"
                label="Formato de Data"
                rules={[{ required: true, message: 'Por favor, selecione o formato!' }]}
              >
                <Select>
                  <Option value="DD/MM/YYYY">DD/MM/AAAA</Option>
                  <Option value="MM/DD/YYYY">MM/DD/AAAA</Option>
                  <Option value="YYYY-MM-DD">AAAA-MM-DD</Option>
                </Select>
              </Form.Item>
            </Card>
          </Col>

          {/* Notificações */}
          <Col xs={24} lg={12}>
            <Card
              title={
                <div className="flex items-center space-x-2">
                  <BellOutlined />
                  <span>Notificações</span>
                </div>
              }
              className="dashboard-card"
            >
              <Form.Item
                name="notifications"
                valuePropName="checked"
                label="Ativar Notificações"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name="emailNotifications"
                valuePropName="checked"
                label="Notificações por Email"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name="smsNotifications"
                valuePropName="checked"
                label="Notificações por SMS"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name="pushNotifications"
                valuePropName="checked"
                label="Notificações Push"
              >
                <Switch />
              </Form.Item>

              <Divider />

              <Text type="secondary">
                Configure como deseja receber notificações sobre o sistema
              </Text>
            </Card>
          </Col>

          {/* Segurança */}
          <Col xs={24} lg={12}>
            <Card
              title={
                <div className="flex items-center space-x-2">
                  <SecurityScanOutlined />
                  <span>Segurança</span>
                </div>
              }
              className="dashboard-card"
            >
              <Form.Item
                name="currentPassword"
                label="Senha Atual"
                rules={[{ required: true, message: 'Por favor, insira a senha atual!' }]}
              >
                <Input.Password placeholder="Sua senha atual" />
              </Form.Item>

              <Form.Item
                name="newPassword"
                label="Nova Senha"
                rules={[
                  { required: true, message: 'Por favor, insira a nova senha!' },
                  { min: 8, message: 'A senha deve ter pelo menos 8 caracteres!' }
                ]}
              >
                <Input.Password placeholder="Nova senha" />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                label="Confirmar Nova Senha"
                dependencies={['newPassword']}
                rules={[
                  { required: true, message: 'Por favor, confirme a nova senha!' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('newPassword') === value) {
                        return Promise.resolve()
                      }
                      return Promise.reject(new Error('As senhas não coincidem!'))
                    },
                  }),
                ]}
              >
                <Input.Password placeholder="Confirme a nova senha" />
              </Form.Item>

              <Divider />

              <Text type="secondary">
                Mantenha sua conta segura com uma senha forte
              </Text>
            </Card>
          </Col>

          {/* Configurações Avançadas */}
          <Col xs={24}>
            <Card
              title="Configurações Avançadas"
              className="dashboard-card"
            >
              <Row gutter={[24, 24]}>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="apiKey"
                    label="Chave da API"
                    help="Chave para integração com serviços externos"
                  >
                    <Input placeholder="Sua chave da API" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="webhookUrl"
                    label="URL do Webhook"
                    help="URL para receber notificações em tempo real"
                  >
                    <Input placeholder="https://exemplo.com/webhook" />
                  </Form.Item>
                </Col>
                <Col xs={24}>
                  <Form.Item
                    name="description"
                    label="Descrição da Empresa"
                    help="Breve descrição sobre sua empresa e serviços"
                  >
                    <TextArea
                      rows={4}
                      placeholder="Descreva sua empresa e os serviços que oferece..."
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>

        {/* Botões de Ação */}
        <div className="flex justify-end space-x-4">
          <Button size="large">
            Cancelar
          </Button>
          <Button type="primary" htmlType="submit" size="large" loading={loading}>
            Salvar Configurações
          </Button>
        </div>
      </Form>
    </div>
  )
}

export default Configuracoes
