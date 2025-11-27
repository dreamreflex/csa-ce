import { useState, useMemo } from 'react'
import { Card, Typography, List, Tag, Button, Alert, Space } from 'antd'
import { CheckCircleOutlined } from '@ant-design/icons'
import config from '@/config'
import { startOAuthFlow } from '@/services/oauthClient'

const { Title, Paragraph, Text } = Typography

const scopeDescriptions: Record<string, string> = {
  openid: '基础身份信息（sub / subject 标识）',
  profile: '用户资料（名称、头像等）',
  email: '电子邮箱地址',
  offline_access: '离线访问，允许刷新令牌',
}

export default function AuthorizeConsent() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const scopes = useMemo(() => config.oauth.scopes ?? ['openid'], [])

  const handleAuthorize = async () => {
    setError(null)
    setLoading(true)
    try {
      await startOAuthFlow({ scope: scopes, returnTo: '/' })
    } catch (err: any) {
      setError(err?.message || '发起授权流程失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: 24, maxWidth: 720, margin: '0 auto' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div>
          <Title level={3} style={{ marginBottom: 8 }}>
            OAuth 授权示例
          </Title>
          <Paragraph type="secondary" style={{ marginBottom: 0 }}>
            该页面演示如何作为 OAuth 客户端，使用授权码模式 + PKCE 向平台授权并获取访问令牌。
          </Paragraph>
        </div>

        {error ? (
          <Alert type="error" message={error} showIcon closable onClose={() => setError(null)} />
        ) : (
          <Alert
            type="info"
            showIcon
            message="提示"
            description="点击下方按钮后，系统会生成 state 与 PKCE 校验参数，自动跳转到授权确认页。授权成功后会回到当前站点，并自动完成令牌交换。"
          />
        )}

        <Card>
          <Title level={4}>客户端信息</Title>
          <Paragraph>
            <Text strong>Client ID：</Text>
            <Tag color="blue">{config.oauth.clientId}</Tag>
          </Paragraph>
          <Paragraph>
            <Text strong>Redirect URI：</Text>
            <Tag>{config.oauth.redirectUri}</Tag>
          </Paragraph>
          <Paragraph>
            <Text strong>授权范围：</Text>
          </Paragraph>
          <List
            size="small"
            dataSource={scopes}
            renderItem={(scope) => (
              <List.Item>
                <Space>
                  <CheckCircleOutlined style={{ color: '#52c41a' }} />
                  <span style={{ minWidth: 120 }}>{scope}</span>
                  <Text type="secondary">{scopeDescriptions[scope] || '自定义权限'}</Text>
                </Space>
              </List.Item>
            )}
          />
          <Paragraph type="secondary" style={{ marginTop: 16 }}>
            授权流程中会自动缓存 state 与 code_verifier（保存在 sessionStorage），用于回调时的 CSRF 与 PKCE 校验。
          </Paragraph>
          <Button type="primary" block size="large" loading={loading} onClick={handleAuthorize}>
            发起授权流程
          </Button>
        </Card>
      </Space>
    </div>
  )
}


