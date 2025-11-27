import './App.css'
import { Layout, Menu, Button, Space, Typography } from 'antd'
import { useState } from 'react'
import {
  PieChartOutlined,
  FileTextOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LinkOutlined,
  UserOutlined,
  SolutionOutlined,
} from '@ant-design/icons'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/services/auth'

const { Header, Sider, Content } = Layout
const { Text } = Typography

function App() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { logout: doLogout, user } = useAuth()

  const keyFromPath: Record<string, string> = {
    '/': 'dashboard',
    '/tickets': 'tickets',
    '/oauth/connect': 'oauth-connect',
    '/profile': 'profile',
    '/business-account': 'business-account',
    '/contracts': 'contracts',
    '/projects': 'projects',
  }

  const isProjectDetailPage = location.pathname.startsWith('/projects/')
  const selectedKey = isProjectDetailPage
    ? 'projects'
    : keyFromPath[location.pathname] || 'dashboard'

  const handleClick = (e: { key: string }) => {
    const pathMap: Record<string, string> = {
      dashboard: '/',
      tickets: '/tickets',
      'oauth-connect': '/oauth/connect',
      profile: '/profile',
      'business-account': '/business-account',
      contracts: '/contracts',
      projects: '/projects',
    }
    navigate(pathMap[e.key])
  }

  const logout = () => {
    doLogout()
    navigate('/login')
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        width={240}
        collapsed={collapsed}
        style={{ background: '#fff' }}
        className="app-sider"
      >
        <div className="logo-area">
          {!collapsed ? '云梦镜像客户服务系统' : null}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          onClick={handleClick}
          style={{ flex: 1, borderInlineEnd: 0, overflowY: 'auto', minHeight: 0 }}
          items={[
            { key: 'dashboard', icon: <PieChartOutlined />, label: '仪表盘' },
            { key: 'profile', icon: <UserOutlined />, label: '个人资料' },
            { key: 'projects', icon: <FileTextOutlined />, label: '我的项目' },
            { key: 'business-account', icon: <SolutionOutlined />, label: '业务账号' },
            { key: 'contracts', icon: <FileTextOutlined />, label: '我的合同' },
            { key: 'tickets', icon: <FileTextOutlined />, label: '工单管理' },
            { key: 'oauth-connect', icon: <LinkOutlined />, label: 'OAuth 应用' },
          ]}
        />
        <div className={`sider-toggle ${collapsed ? 'collapsed' : ''}`}>
          <Button
            type="text"
            block
            onClick={() => setCollapsed(!collapsed)}
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            aria-label={collapsed ? '展开导航栏' : '折叠导航栏'}
          >
            {!collapsed ? '折叠导航栏' : null}
          </Button>
        </div>
      </Sider>
      <Layout>
        <Header
          style={{
            background: '#fff',
            borderBottom: '1px solid #f0f0f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            height: 64,
            lineHeight: '64px',
          }}
        >
          <div className="page-title">
            {selectedKey === 'dashboard'
              ? '仪表盘'
              : selectedKey === 'profile'
              ? '个人资料'
              : selectedKey === 'business-account'
              ? '业务账号'
              : selectedKey === 'contracts'
              ? '我的合同'
              : selectedKey === 'tickets'
              ? '工单管理'
              : selectedKey === 'projects'
              ? isProjectDetailPage
                ? '项目详情'
                : '我的项目'
              : selectedKey === 'oauth-connect'
              ? 'OAuth 应用'
              : '仪表盘'}
          </div>
          <Space style={{ flexShrink: 0 }} align="center">
            {user && (
              <Text 
                style={{ 
                  marginRight: 8,
                  lineHeight: 1,
                  display: 'inline-block',
                }}
              >
                {user.full_name || user.email}
              </Text>
            )}
            <Button onClick={logout}>退出</Button>
          </Space>
        </Header>
        <Content
          style={{
            margin: 24,
            padding: 0,
            minHeight: 'calc(100vh - 112px)',
            overflow: 'auto',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}

export default App

