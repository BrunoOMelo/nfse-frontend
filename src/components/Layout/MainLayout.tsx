'use client'

import { useMemo, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Layout,
  Menu,
  Drawer,
  Typography,
  Button,
  Badge,
  Avatar,
  Dropdown,
  Select,
  Input,
  Space,
  message,
  Breadcrumb,
  Tag,
  Tooltip,
  Row,
  Col,
} from 'antd'
import type { MenuProps } from 'antd'
import {
  MenuOutlined,
  BellOutlined,
  LogoutOutlined,
  UserOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import { useTenantSession } from '@/hooks/useTenantSession'

const { Header, Sider, Content } = Layout
const { Text } = Typography
const NAV_ICON_COLOR = '#1677ff'

interface NavigationItem {
  key: string
  label: string
  description: string
  icon: (color: string) => ReactNode
  segment: string
  requiredRole?: string
}

const navigationItems: NavigationItem[] = [
  {
    key: '/',
    label: 'Painel CT-e',
    description: 'Resumo das operacoes e indicadores do modulo CT-e.',
    icon: dashboardIcon,
    segment: 'CT-e',
  },
  {
    key: '/admin/usuarios',
    label: 'Usuarios',
    description: 'Cadastre contas internas e defina perfis.',
    icon: usersIcon,
    segment: 'Administracao',
    requiredRole: 'ROLE_ADMIN',
  },
  {
    key: '/admin/bases',
    label: 'Bases',
    description: 'Analise empreendimentos e vinculos.',
    icon: basesIcon,
    segment: 'Administracao',
    requiredRole: 'ROLE_ADMIN',
  },
]

type NavigationKey = (typeof navigationItems)[number]['key']

type MainLayoutProps = {
  children: ReactNode
}

function dashboardIcon(color: string) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
      <path
        d={`
          M3 4C3 3.44772 3.44772 3 4 3H16C16.5523 3 17 3.44772 17 4V6C17 6.55228 16.5523 7
          16 7H4C3.44772 7 3 6.55228 3 6V4Z
        `}
        fill={color}
      />
      <path
        d={`
          M3 10C3 9.44771 3.44772 9 4 9H10C10.5523 9 11 9.44771 11 10V16C11 16.5523 10.5523
          17 10 17H4C3.44772 17 3 16.5523 3 16V10Z
        `}
        fill={color}
      />
      <path
        d={`
          M14 9C13.4477 9 13 9.44771 13 10V16C13 16.5523 13.4477 17 14 17H16C16.5523 17 17
          16.5523 17 16V10C17 9.44771 16.5523 9 16 9H14Z
        `}
        fill={color}
      />
    </svg>
  )
}

function usersIcon(color: string) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
      <circle cx="7" cy="7" r="3" fill={color} />
      <circle cx="14" cy="6" r="2" fill={color} opacity="0.6" />
      <path
        d="M3 16C3 13.7909 4.79086 12 7 12H9C11.2091 12 13 13.7909 13 16V17H3V16Z"
        fill={color}
      />
      <path
        d="M12 16C12 14.3431 13.3431 13 15 13H16C17.6569 13 19 14.3431 19 16V17H12V16Z"
        fill={color}
        opacity="0.6"
      />
    </svg>
  )
}

function basesIcon(color: string) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="4" width="6" height="12" rx="1" fill={color} />
      <rect x="11" y="7" width="6" height="9" rx="1" fill={color} opacity="0.6" />
      <path d="M2 17H18V18H2V17Z" fill={color} />
      <path d="M5 2H7V4H5V2Z" fill={color} />
      <path d="M13 5H15V7H13V5Z" fill={color} />
    </svg>
  )
}

function resolveSelectedKey(pathname: string, items: NavigationItem[]): NavigationKey {
  if (!pathname) {
    return '/'
  }
  const match = items.find((item) => pathname === item.key || pathname.startsWith(`${item.key}/`))
  return (match?.key ?? items[0]?.key ?? '/') as NavigationKey
}

function formatInitials(name?: string | null) {
  if (!name) {
    return 'NF'
  }
  const parts = name.trim().split(' ').filter(Boolean)
  if (!parts.length) {
    return 'NF'
  }
  const initials = parts.slice(0, 2).map((fragment) => fragment[0]!.toUpperCase())
  return initials.join('')
}

function SidenavContent({
  selectedKey,
  onNavigate,
  items,
}: {
  selectedKey: NavigationKey
  onNavigate: (key: string) => void
  items: NavigationItem[]
}) {
  const renderIcon = (itemKey: string, icon: (color: string) => ReactNode) => {
    const isActive = selectedKey === itemKey
    const iconColor = isActive ? '#ffffff' : NAV_ICON_COLOR
    return (
      <span
        className="icon"
        style={{ background: isActive ? NAV_ICON_COLOR : undefined }}
      >
        {icon(iconColor)}
      </span>
    )
  }

  return (
    <>
      <Link href="/" className="brand">
        <Image src="/muse/images/logo.png" alt="Vignette Muse" width={32} height={32} />
        <span>Vignette Muse</span>
      </Link>
      <hr />
      <Menu
        theme="light"
        mode="inline"
        selectedKeys={[selectedKey]}
        onClick={({ key }) => onNavigate(String(key))}
      >
        {items.map((item) => (
          <Menu.Item key={item.key} className="menu-item-header">
            {renderIcon(item.key, item.icon)}
            <span className="label">{item.label}</span>
          </Menu.Item>
        ))}
      </Menu>
      <div className="aside-footer">
        <Button type="primary" block>
          Central de ajuda
        </Button>
      </div>
    </>
  )
}

export default function MainLayout({ children }: MainLayoutProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { user, tenants, activeTenant, switchTenant, isLoading, signOut, hasRole } = useTenantSession()

  const allowedNavigationItems = useMemo(() => {
    const filtered = navigationItems.filter(
      (item) => !item.requiredRole || hasRole(item.requiredRole),
    )
    return filtered.length ? filtered : navigationItems
  }, [hasRole])

  const selectedKey = resolveSelectedKey(pathname, allowedNavigationItems)
  const activeNavigation = useMemo(
    () => allowedNavigationItems.find((item) => item.key === selectedKey) ?? allowedNavigationItems[0],
    [allowedNavigationItems, selectedKey],
  )

  const breadcrumbItems = useMemo(
    () => {
      const items = [
        {
          title: <Link href="/">InÃƒÆ’Ã‚Â­cio</Link>,
        },
      ]

      if (selectedKey !== '/') {
        items.push({
          title: activeNavigation.label,
        })
      }

      return items
    },
    [activeNavigation.label, selectedKey],
  )

  const tenantOptions = useMemo(
    () =>
      tenants.map((tenant) => ({
        label: tenant.nomeFantasia,
        value: tenant.id,
      })),
    [tenants],
  )

  const userName = user?.name?.trim() || 'UsuÃƒÆ’Ã‚Â¡rio CT-e'
  const userEmail = user?.email ?? 'conta corporativa'
  const userInitials = formatInitials(userName)

  const notificationsMenu: MenuProps = {
    className: 'header-notifications-dropdown',
    items: [
      {
        key: 'cte-sync',
        label: (
          <Space direction="vertical" size={0}>
            <Text strong>SincronizaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o concluÃƒÆ’Ã‚Â­da</Text>
            <Text type="secondary">IntegraÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Â£o CT-e finalizada hÃƒÆ’Ã‚Â¡ 2 horas.</Text>
          </Space>
        ),
      },
      {
        key: 'cte-pending',
        label: (
          <Space direction="vertical" size={0}>
            <Text strong>Processando envio</Text>
            <Text type="secondary">Novo lote aguardando retorno da SEFAZ.</Text>
          </Space>
        ),
      },
    ],
  }

  const userMenu: MenuProps = {
    items: [
      {
        key: 'profile',
        icon: <UserOutlined />,
        label: 'Perfil',
      },
      {
        type: 'divider',
      },
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: 'Sair',
      },
    ],
    onClick: ({ key }) => {
      if (key === 'logout') {
        signOut({ redirectToLogin: true })
      }
    },
  }

  const handleNavigate = (key: string) => {
    setDrawerOpen(false)
    router.push(key)
  }

  const handleTenantChange = async (tenantId: string) => {
    try {
      await switchTenant(tenantId)
      message.success('Empreendimento selecionado atualizado')
    } catch (error) {
      console.error(error)
      message.error('NÃƒÆ’Ã‚Â£o foi possÃƒÆ’Ã‚Â­vel trocar o empreendimento')
    }
  }

  return (
    <Layout className="layout-dashboard">
      <Drawer
        placement="left"
        closable={false}
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        width={250}
        className="drawer-sidebar"
      >
        <Layout className="layout-dashboard">
          <Sider
            trigger={null}
            width={250}
            theme="light"
            className="sider-primary ant-layout-sider-primary"
            style={{ background: '#ffffff' }}
          >
            <SidenavContent
              selectedKey={selectedKey}
              onNavigate={handleNavigate}
              items={allowedNavigationItems}
            />
          </Sider>
        </Layout>
      </Drawer>

      <Sider
        breakpoint="lg"
        collapsedWidth={0}
        trigger={null}
        width={250}
        theme="light"
        className="sider-primary ant-layout-sider-primary"
        style={{ background: '#ffffff' }}
      >
        <SidenavContent
          selectedKey={selectedKey}
          onNavigate={handleNavigate}
          items={allowedNavigationItems}
        />
      </Sider>

      <Layout>
        <Header>
          <Row align="middle" gutter={[16, 16]}>
            <Col xs={24} lg={14}>
              <Space direction="vertical" size={4} className="header-page-info">
                <Breadcrumb items={breadcrumbItems} />
                <div className="ant-page-header-heading">
                  <div className="page-heading-title">
                    <span className="ant-page-header-heading-title">{activeNavigation.label}</span>
                    {activeNavigation.segment ? (
                      <Tag color="blue" className="page-scope-tag">
                        {activeNavigation.segment}
                      </Tag>
                    ) : null}
                  </div>
                  <Text type="secondary">{activeNavigation.description}</Text>
                </div>
              </Space>
            </Col>
            <Col xs={24} lg={10}>
              <div className="header-control">
                <span className="header-search">
                  <Input
                    prefix={<SearchOutlined />}
                    placeholder="Busque por CT-e, destinatÃƒÆ’Ã‚Â¡rio ou chave"
                    allowClear
                  />
                </span>
                {tenantOptions.length > 0 ? (
                  <Select
                    className="tenant-select"
                    popupMatchSelectWidth={false}
                    options={tenantOptions}
                    value={activeTenant?.id}
                    onChange={handleTenantChange}
                    loading={isLoading}
                    placeholder="Selecione o empreendimento"
                  />
                ) : (
                  <Button type="link" disabled>
                    Nenhum empreendimento
                  </Button>
                )}
                <Dropdown menu={notificationsMenu} trigger={['click']}>
                  <span className="header-action">
                    <Tooltip title="NotificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes de CT-e">
                      <Badge count={2} size="small">
                        <Button type="text" icon={<BellOutlined />} aria-label="NotificaÃƒÆ’Ã‚Â§ÃƒÆ’Ã‚Âµes" />
                      </Badge>
                    </Tooltip>
                  </span>
                </Dropdown>
                <Dropdown menu={userMenu} trigger={['click']}>
                  <Button type="text" className="user-dropdown-trigger" aria-label="Conta do usuÃƒÆ’Ã‚Â¡rio">
                    <Space size={8} align="center">
                      <Avatar size="large">{userInitials}</Avatar>
                      <span className="user-summary">
                        <Text strong>{userName}</Text>
                        <Text type="secondary">{userEmail}</Text>
                      </span>
                    </Space>
                  </Button>
                </Dropdown>
                <Tooltip title="Abrir menu lateral">
                  <Button
                    type="text"
                    icon={<MenuOutlined />}
                    className="sidebar-toggler"
                    onClick={() => setDrawerOpen(true)}
                    aria-label="Abrir menu lateral"
                  />
                </Tooltip>
              </div>
            </Col>
          </Row>
        </Header>
        <Content className="content-ant">{children}</Content>
      </Layout>
    </Layout>
  )
}
