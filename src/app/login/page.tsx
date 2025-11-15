'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Alert, Button, Card, Form, Input, Typography, message, Tabs, Spin } from 'antd'
import { LockOutlined, LoginOutlined, UserOutlined } from '@ant-design/icons'
import { login } from '@/services/authService'
import { useAuthSession } from '@/hooks/useAuthSession'
import styles from './page.module.css'

const { Title, Text } = Typography
const { TextArea } = Input

type LoginFormValues = {
  username: string
  password: string
}

type AccessRequestValues = {
  name: string
  email: string
  company: string
  message?: string
}

type LoginTab = 'sign-in' | 'request-access'

function normalizeRedirect(target: string | null): string {
  if (!target) {
    return '/'
  }
  try {
    const trimmed = target.trim()
    if (!trimmed) {
      return '/'
    }
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      if (typeof window === 'undefined') {
        return '/'
      }
      const url = new URL(trimmed)
      if (url.origin !== window.location.origin) {
        return '/'
      }
      const path = `${url.pathname}${url.search}${url.hash}`
      return path || '/'
    }
    return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  } catch (error) {
    return '/'
  }
}

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { setSessionFromToken, setRefreshToken, isAuthenticated, isLoading } = useAuthSession()
  const [form] = Form.useForm<LoginFormValues>()
  const [accessForm] = Form.useForm<AccessRequestValues>()
  const [submitting, setSubmitting] = useState(false)
  const [requestingAccess, setRequestingAccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<LoginTab>('sign-in')

  const redirectParam = searchParams?.get('redirect') ?? null
  const redirectTarget = useMemo(() => normalizeRedirect(redirectParam), [redirectParam])

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(redirectTarget)
    }
  }, [isAuthenticated, isLoading, redirectTarget, router])

  if (isAuthenticated && !isLoading) {
    return null
  }

  const handleFinish = async (values: LoginFormValues) => {
    setSubmitting(true)
    setErrorMessage(null)
    try {
      const response = await login(values)
      if (!response.accessToken) {
        throw new Error('Token de acesso não retornado pelo servidor de autenticação')
      }
      setSessionFromToken(response.accessToken)
      setRefreshToken(null)
      message.success('Autenticação concluída com sucesso')
      router.replace(redirectTarget)
    } catch (error) {
      const messageText = error instanceof Error ? error.message : 'Não foi possível autenticar com as credenciais informadas'
      setErrorMessage(messageText)
      message.error(messageText)
    } finally {
      setSubmitting(false)
    }
  }

  const handleAccessRequest = async (values: AccessRequestValues) => {
    setRequestingAccess(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 800))
      message.success('Solicitação registrada. Nossa equipe entrará em contato em breve.')
      accessForm.resetFields()
      setActiveTab('sign-in')
    } catch (error) {
      message.error('Não foi possível registrar sua solicitação agora.')
    } finally {
      setRequestingAccess(false)
    }
  }

  const isLoadingAny = submitting || requestingAccess

  return (
    <div className={styles.wrapper}>
      <section className={styles.hero}>
        <div className={styles.heroGradient} />
        <div className={styles.heroContent}>
          <Title level={1}>Portal Muse CT-e</Title>
          <Typography.Paragraph>
            Centralize seus fluxos de CT-e com dashboards Muse e integrações prontas.
          </Typography.Paragraph>
        </div>
      </section>
      <section className={styles.formSection}>
        <Card className={styles.card} bordered={false}>
          <Spin spinning={isLoadingAny}>
            <div className={styles.cardContent}>
              <div className={styles.brand}>
                <span className={styles.brandMark}>CT</span>
                <Title level={3}>Acesse ou solicite acesso</Title>
                <Text type="secondary">
                  Utilize sua conta corporativa ou abra um chamado diretamente com o time fiscal.
                </Text>
              </div>
              <div className={styles.tabs}>
                <Tabs
                  activeKey={activeTab}
                  onChange={(key) => setActiveTab(key as LoginTab)}
                  destroyInactiveTabPane={false}
                  items={[
                    {
                      key: 'sign-in',
                      label: 'Entrar',
                      children: (
                        <>
                          {errorMessage && (
                            <Alert
                              type="error"
                              showIcon
                              message="Falha na autenticação"
                              description={errorMessage}
                              className={styles.alert}
                            />
                          )}
                          <Form<LoginFormValues>
                            form={form}
                            layout="vertical"
                            onFinish={handleFinish}
                            autoComplete="off"
                            size="large"
                            className={styles.form}
                          >
                            <Form.Item
                              name="username"
                              label="Usuário"
                              rules={[{ required: true, message: 'Informe o usuário' }]}
                            >
                              <Input
                                prefix={<UserOutlined />}
                                placeholder="ex: bruno_melo"
                                autoComplete="username"
                                disabled={submitting}
                              />
                            </Form.Item>
                            <Form.Item
                              name="password"
                              label="Senha"
                              rules={[{ required: true, message: 'Informe a senha' }]}
                            >
                              <Input.Password
                                prefix={<LockOutlined />}
                                placeholder="••••••••"
                                autoComplete="current-password"
                                disabled={submitting}
                              />
                            </Form.Item>
                            <Button
                              type="primary"
                              htmlType="submit"
                              block
                              size="large"
                              loading={submitting}
                              icon={<LoginOutlined />}
                            >
                              Entrar
                            </Button>
                          </Form>
                        </>
                      ),
                    },
                    {
                      key: 'request-access',
                      label: 'Solicitar acesso',
                      children: (
                        <Form<AccessRequestValues>
                          form={accessForm}
                          layout="vertical"
                          onFinish={handleAccessRequest}
                          autoComplete="off"
                          size="large"
                          className={styles.form}
                        >
                          <Form.Item
                            name="name"
                            label="Nome completo"
                            rules={[{ required: true, message: 'Informe seu nome completo' }]}
                          >
                            <Input placeholder="ex: Juliana Andrade" disabled={requestingAccess} />
                          </Form.Item>
                          <Form.Item
                            name="email"
                            label="E-mail corporativo"
                            rules={[
                              { required: true, message: 'Informe seu e-mail' },
                              { type: 'email', message: 'E-mail inválido' },
                            ]}
                          >
                            <Input placeholder="ex: juliana@empresa.com.br" disabled={requestingAccess} />
                          </Form.Item>
                          <Form.Item
                            name="company"
                            label="Empresa"
                            rules={[{ required: true, message: 'Informe o nome da empresa' }]}
                          >
                            <Input placeholder="ex: TranspLog Brasil" disabled={requestingAccess} />
                          </Form.Item>
                          <Form.Item name="message" label="Mensagem adicional">
                            <TextArea
                              rows={3}
                              placeholder="Compartilhe detalhes sobre o uso previsto do CT-e."
                              disabled={requestingAccess}
                            />
                          </Form.Item>
                          <Button type="primary" htmlType="submit" block loading={requestingAccess}>
                            Enviar solicitação
                          </Button>
                        </Form>
                      ),
                    },
                  ]}
                />
              </div>
              <Text className={styles.footerText}>
                Preferências de acesso são sincronizadas com o ERP para garantir governança.
              </Text>
            </div>
          </Spin>
        </Card>
      </section>
    </div>
  )
}
