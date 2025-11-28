import { Card, Typography, Space, Grid, Alert } from 'antd'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/services/auth'

const { Title, Paragraph, Text } = Typography

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const screens = Grid.useBreakpoint()
  const isMobile = !screens.md

  return (
    <div style={{ width: '100%', maxWidth: '100%', overflow: 'hidden' }}>
      <Space direction="vertical" style={{ width: '100%' }} size={isMobile ? 12 : 16}>
        {/* 欢迎信息 */}
        <Card>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <Title level={2} style={{ margin: 0 }}>
                欢迎使用云梦镜像客户服务系统
              </Title>
              <Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
                您好，{user?.email}
              </Paragraph>
            </div>

            <Alert
              message="系统说明"
              description={
                <Space direction="vertical" size="small">
                  <Text>欢迎来到云梦镜像客户工单系统（Customer Service Application - CSA），您可以</Text>
                  <ul style={{ marginBottom: 0, paddingLeft: 20 }}>
                    {user?.role === 'admin' ? (
                      <>
                        <li>查看所有用户提交的工单</li>
                        <li>回复和处理工单</li>
                        <li>管理工单状态</li>
                      </>
                    ) : (
                      <>
                        <li>创建新工单/问题/求助</li>
                        <li>查看您的项目</li>
                        <li>管理业务账号</li>
                        <li>查看合同信息</li>
                      </>
                    )}
                  </ul>
                </Space>
              }
              type="info"
              showIcon
            />
          </Space>
        </Card>

        {/* 快速操作 */}
        <Card title="快速操作">
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            {user?.role === 'admin' ? (
              <>
                <Card 
                  size="small" 
                  hoverable 
                  onClick={() => navigate('/tickets')}
                  style={{ cursor: 'pointer' }}
                >
                  <Space direction="vertical" size="small">
                    <Text strong>查看待回复工单</Text>
                    <Text type="secondary">处理用户提交的工单</Text>
                  </Space>
                </Card>
                <Card 
                  size="small" 
                  hoverable 
                  onClick={() => navigate('/tickets')}
                  style={{ cursor: 'pointer' }}
                >
                  <Space direction="vertical" size="small">
                    <Text strong>工单统计</Text>
                    <Text type="secondary">查看所有工单</Text>
                  </Space>
                </Card>
              </>
            ) : (
              <>
                <Card 
                  size="small" 
                  hoverable 
                  onClick={() => navigate('/tickets?action=create')}
                  style={{ cursor: 'pointer' }}
                >
                  <Space direction="vertical" size="small">
                    <Text strong>创建新工单/问题/求助</Text>
                    <Text type="secondary">提交财务、技术或业务问题</Text>
                  </Space>
                </Card>
                <Card 
                  size="small" 
                  hoverable 
                  onClick={() => navigate('/tickets')}
                  style={{ cursor: 'pointer' }}
                >
                  <Space direction="vertical" size="small">
                    <Text strong>查看我的工单</Text>
                    <Text type="secondary">查看工单状态和回复</Text>
                  </Space>
                </Card>
              </>
            )}
          </Space>
        </Card>

        {/* 用户信息 */}
        <Card title="账号信息">
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <div>
              <Text type="secondary">邮箱：</Text>
              <Text>{user?.email}</Text>
            </div>
            <div>
              <Text type="secondary">角色：</Text>
              <Text>{user?.role === 'admin' ? '管理员' : '普通用户'}</Text>
            </div>
            <div>
              <Text type="secondary">状态：</Text>
              <Text type={user?.is_active ? 'success' : 'danger'}>
                {user?.is_active ? '已激活' : '未激活'}
              </Text>
            </div>
            <div>
              <Text type="secondary">注册时间：</Text>
              <Text>{user?.created_at ? new Date(user.created_at).toLocaleString('zh-CN') : '-'}</Text>
            </div>
          </Space>
        </Card>
      </Space>
    </div>
  )
}