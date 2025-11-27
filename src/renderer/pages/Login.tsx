import { Form, Input, Button, Checkbox, App } from 'antd'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/services/auth'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import './Login.css'
import { useEffect, useState } from 'react'
import * as api from '@/services/api'

export default function Login() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const auth = useAuth()
  const { message } = App.useApp() // 使用 hooks API
  const [mode, setMode] = useState<'account' | 'register'>('account')
  const [emailCountdown, setEmailCountdown] = useState(0)
  const nextUrl = searchParams.get('next')

  const redirectAfterLogin = () => {
    if (nextUrl) {
      window.location.href = nextUrl
      return
    }
    navigate('/')
  }

  const onFinish = async (values: { email: string; password: string; remember?: boolean }) => {
    if (auth.loading) return // 防止重复提交
    
    try {
      await auth.login(values.email, values.password, values.remember)
      if (nextUrl) {
        try {
          await api.createOAuthSession()
        } catch (err) {
          console.error('建立 OAuth 会话失败', err)
          message.warning('登录已成功，但未能建立授权会话，可能需要重新尝试')
        }
      }
      message.success('登录成功')
      redirectAfterLogin()
    } catch (e: any) {
      // 错误处理：显示详细的错误信息
      let errorMsg = '登录失败'
      
      if (e?.message) {
        // 后端返回的错误信息
        errorMsg = e.message
      } else if (e?.status === 401) {
        errorMsg = '邮箱或密码错误，请检查后重试'
      } else if (e?.status === 403) {
        errorMsg = '账号已被禁用，请联系管理员'
      } else if (e?.status === 422) {
        errorMsg = '请求参数错误，请检查邮箱格式'
      } else if (e?.status === 500) {
        errorMsg = '服务器错误，请稍后重试'
      } else if (e?.status === 0 || e?.name === 'TypeError' || e?.message?.includes('fetch')) {
        errorMsg = '网络连接失败，请检查网络或后端服务是否启动'
      }
      
      message.error({
        content: errorMsg,
        duration: 5,
      })
    }
  }

  const onFinishRegister = async (values: { email: string; code: string; password: string; confirm: string }) => {
    if (auth.loading) return // 防止重复提交
    
    try {
      if (values.password !== values.confirm) {
        message.error('两次输入的密码不一致')
        return
      }
      
      // 步骤1: 调用注册接口
      message.loading({ content: '正在注册...', key: 'register' })
      await api.register({
        email: values.email,
        password: values.password,
        verification_code: values.code,
      })
      message.success({ content: '注册成功！正在登录...', key: 'register', duration: 1 })
      
      // 步骤2: 注册成功后自动登录
      await auth.login(values.email, values.password, true) // 注册后默认记住登录状态
      if (nextUrl) {
        try {
          await api.createOAuthSession()
        } catch (err) {
          console.error('建立 OAuth 会话失败', err)
          message.warning('登录已成功，但未能建立授权会话，可能需要重新尝试')
        }
      }
      
      // 步骤3: 登录成功后跳转
      message.success('登录成功')
      redirectAfterLogin()
    } catch (e: any) {
      // 错误处理：显示详细的错误信息
      let errorMsg = '注册失败'
      
      if (e?.message) {
        // 后端返回的错误信息
        errorMsg = e.message
      } else if (e?.status === 400) {
        errorMsg = '验证码无效或已过期，请重新获取'
      } else if (e?.status === 422) {
        errorMsg = '注册信息格式错误，请检查邮箱和密码'
      } else if (e?.status === 500) {
        errorMsg = '服务器错误，请稍后重试'
      } else if (e?.status === 0 || e?.name === 'TypeError' || e?.message?.includes('fetch')) {
        errorMsg = '网络连接失败，请检查网络或后端服务是否启动'
      }
      
      message.error({ 
        content: errorMsg, 
        key: 'register',
        duration: 5,
      })
    }
  }

  useEffect(() => {
    if (emailCountdown > 0) {
      const t = setTimeout(() => setEmailCountdown((c) => Math.max(0, c - 1)), 1000)
      return () => clearTimeout(t)
    }
  }, [emailCountdown])

  const sendMailCode = async (email?: string) => {
    if (emailCountdown > 0) return
    
    // 获取表单中的邮箱值
    const form = document.querySelector<HTMLInputElement>('input[type="email"]')
    const emailValue = email || form?.value
    
    if (!emailValue) {
      message.error('请先输入邮箱地址')
      return
    }
    
    // 简单的邮箱格式验证
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      message.error('请输入有效的邮箱地址')
      return
    }
    
    try {
      await api.sendVerificationCode({ email: emailValue })
      message.success({
        content: '验证码已发送到您的邮箱',
        duration: 5,
      })
      setEmailCountdown(60)
    } catch (e: any) {
      // 错误处理：显示详细的错误信息
      let errorMsg = '发送验证码失败'
      
      if (e?.message) {
        errorMsg = e.message
      } else if (e?.status === 422) {
        errorMsg = '邮箱格式不正确，请检查后重试'
      } else if (e?.status === 429) {
        errorMsg = '发送过于频繁，请稍后再试'
      } else if (e?.status === 500) {
        errorMsg = '邮件服务暂时不可用，请稍后重试'
      } else if (e?.status === 0 || e?.name === 'TypeError' || e?.message?.includes('fetch')) {
        errorMsg = '网络连接失败，请检查网络或后端服务是否启动'
      }
      
      message.error({
        content: errorMsg,
        duration: 5,
      })
    }
  }

  return (
    <div className="login-page">
      <div className="login-brand">
        <span className="brand-name">Dream Reflex</span>
        <span className="brand-badge">客户平台</span>
      </div>

      <div className="login-card">
        <div className="login-left">
          <div className="login-tabs">
            <button type="button" className={`tab ${mode === 'account' ? 'active' : ''}`} onClick={() => setMode('account')}>站点账号登录</button>
            <button type="button" className={`tab ${mode === 'register' ? 'active' : ''}`} onClick={() => setMode('register')}>注册账号</button>
          </div>

          {mode === 'account' ? (
            <Form layout="vertical" onFinish={onFinish} initialValues={{ remember: true }}>
              <Form.Item name="email" label="邮箱" rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '请输入有效邮箱地址' }]}> 
                <Input prefix={<UserOutlined />} placeholder="请输入邮箱" type="email" autoComplete="email" />
              </Form.Item>
              <Form.Item name="password" label="密码" rules={[{ required: true, message: '请输入密码' }]}> 
                <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" autoComplete="current-password" />
              </Form.Item>
              <Form.Item name="remember" valuePropName="checked" style={{ marginBottom: 16 }}>
                <Checkbox>记住我（保持登录状态）</Checkbox>
              </Form.Item>
              <div className="login-actions">
                <Button className="login-btn" type="primary" htmlType="submit" block loading={auth.loading}>登录</Button>
              </div>
            </Form>
          ) : (
            <Form layout="vertical" onFinish={onFinishRegister} initialValues={{}}>
              <Form.Item name="email" label="邮箱" rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '请输入有效邮箱地址' }]}> 
                <Input prefix={<UserOutlined />} placeholder="请输入邮箱" type="email" autoComplete="email" />
              </Form.Item>
              <Form.Item name="code" label="邮箱验证码" rules={[{ required: true, message: '请输入验证码' }, { pattern: /^\d{6}$/, message: '验证码必须是6位数字' }]}> 
                <Input placeholder="请输入6位数字验证码" maxLength={6} suffix={<Button size="small" type="link" onClick={() => sendMailCode()} disabled={emailCountdown > 0}>{emailCountdown > 0 ? `${emailCountdown}s` : '获取验证码'}</Button>} />
              </Form.Item>
              <Form.Item name="password" label="设置密码" rules={[{ required: true, message: '请输入密码' }, { min: 8, message: '密码长度至少为8位' }, { max: 128, message: '密码长度不能超过128位' }]}> 
                <Input.Password prefix={<LockOutlined />} placeholder="请输入密码（8-128位）" autoComplete="new-password" />
              </Form.Item>
              <Form.Item name="confirm" label="确认密码" dependencies={["password"]} rules={[{ required: true, message: '请再次输入密码' }, ({ getFieldValue }) => ({ validator(_, val) { return !val || getFieldValue('password') === val ? Promise.resolve() : Promise.reject(new Error('两次输入的密码不一致')) } })]}> 
                <Input.Password prefix={<LockOutlined />} placeholder="请再次输入密码" autoComplete="new-password" />
              </Form.Item>
              <div className="login-actions">
                <Button className="login-btn" type="primary" htmlType="submit" block loading={auth.loading}>注册并登录</Button>
              </div>
              <div className="login-hints">验证码会发送到您的邮箱，有效期10分钟</div>
            </Form>
          )}
        </div>
        {/* 已移除微信扫码登录右栏 */}
      </div>

      <div className="login-icp">客户服务平台 · Windows 桌面端</div>
    </div>
  )
}