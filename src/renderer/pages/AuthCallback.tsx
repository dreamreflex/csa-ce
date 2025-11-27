import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Result, Spin, Button, Space, Typography } from 'antd'
import { InfoCircleOutlined } from '@ant-design/icons'
import { useAuth } from '@/services/auth'
import * as api from '@/services/api'
import config from '@/config'
import { readPendingRequest, clearPendingRequest, storePendingRequest } from '@/services/oauthClient'
import type { PendingOAuthRequest } from '@/services/oauthClient'

const { Paragraph, Text } = Typography

type Status = 'processing' | 'success' | 'error'

export default function AuthCallback() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const auth = useAuth()

  const [status, setStatus] = useState<Status>('processing')
  const [message, setMessage] = useState<string>('正在校验授权状态…')
  const [details, setDetails] = useState<string | undefined>()

  const code = searchParams.get('code') || ''
  const state = searchParams.get('state') || ''
  const error = searchParams.get('error')
  const errorDescription = searchParams.get('error_description')

  const pending = useMemo<PendingOAuthRequest | null>(() => readPendingRequest(), [])

  useEffect(() => {
    const handle = async () => {
      if (error) {
        setStatus('error')
        setMessage('授权被拒绝')
        setDetails(errorDescription || '用户拒绝了授权请求')
        clearPendingRequest()
        return
      }

      if (!code || !state) {
        setStatus('error')
        setMessage('缺少授权码或状态参数')
        setDetails('回调地址参数不完整，请重新发起登录流程。')
        clearPendingRequest()
        return
      }

      if (!pending) {
        setStatus('error')
        setMessage('授权会话不存在或已过期')
        setDetails('未找到对应的state，请确认浏览器未禁用 sessionStorage。')
        return
      }

      if (pending.state !== state) {
        setStatus('error')
        setMessage('state 校验失败')
        setDetails('请求被认为存在风险，已终止。')
        clearPendingRequest()
        return
      }

      try {
        setMessage('正在兑换访问令牌…')
        const resp = await api.exchangeOAuthCode({
          code,
          state,
          code_verifier: pending.codeVerifier,
          redirect_uri: config.oauth.redirectUri,
        })

        auth.oauthLogin(resp.app_token, resp.user, pending.remember ?? false)

        setStatus('success')
        setMessage('授权成功，已建立本地会话。')
        setDetails(undefined)

        const redirectTo = pending.returnTo || '/'
        clearPendingRequest()

        setTimeout(() => {
          navigate(redirectTo, { replace: true })
        }, 1200)
      } catch (err: any) {
        setStatus('error')
        setMessage('兑换令牌失败')
        setDetails(err?.message || '请重试或联系管理员。')
        storePendingRequest(pending)
      }
    }

    void handle()

    return () => {
      clearPendingRequest()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (status === 'processing') {
    return (
      <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Space direction="vertical" align="center" size="middle">
          <Spin size="large" />
          <Paragraph>{message}</Paragraph>
        </Space>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <Result
        status="success"
        title="授权成功"
        subTitle={message}
        extra={[
          <Button type="primary" key="home" onClick={() => navigate('/', { replace: true })}>
            返回首页
          </Button>,
        ]}
      />
    )
  }

  return (
    <Result
      status="error"
      title="授权失败"
      subTitle={message}
      extra={[
        <Button key="retry" type="primary" onClick={() => navigate('/', { replace: true })}>
          返回首页
        </Button>,
      ]}
    >
      {details && (
        <Paragraph>
          <Text type="danger">
            <InfoCircleOutlined /> {details}
          </Text>
        </Paragraph>
      )}
    </Result>
  )
}


