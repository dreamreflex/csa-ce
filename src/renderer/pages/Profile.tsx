import { useEffect, useState } from 'react'
import { App as AntApp, Card, Form, Input, Button, Space, Typography, Divider } from 'antd'
import { useAuth } from '@/services/auth'
import * as api from '@/services/api'

const { Title, Text, Paragraph } = Typography

type ProfileFormValues = {
  full_name?: string | null
  phone_number?: string | null
  bio?: string | null
}

type PasswordFormValues = {
  old_password: string
  new_password: string
  confirm_password: string
}

const normalizeValue = (value?: string | null) => {
  if (value === undefined || value === null) return ''
  return value
}

const toNullable = (value?: string | null) => {
  if (value === undefined) return undefined
  const trimmed = value?.trim() ?? ''
  return trimmed.length === 0 ? null : trimmed
}

function Profile() {
  const { user, refreshUser } = useAuth()
  const { message } = AntApp.useApp()
  const [profileForm] = Form.useForm<ProfileFormValues>()
  const [passwordForm] = Form.useForm<PasswordFormValues>()
  const [profileSaving, setProfileSaving] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)

  useEffect(() => {
    if (user) {
      profileForm.setFieldsValue({
        full_name: normalizeValue(user.full_name),
        phone_number: normalizeValue(user.phone_number),
        bio: normalizeValue(user.bio),
      })
    }
  }, [user, profileForm])

  const handleProfileSubmit = async (values: ProfileFormValues) => {
    const payload = {
      full_name: toNullable(values.full_name),
      phone_number: toNullable(values.phone_number),
      bio: toNullable(values.bio),
    }
    try {
      setProfileSaving(true)
      await api.updateCurrentUser(payload)
      await refreshUser()
      message.success('资料已更新')
    } catch (error: any) {
      message.error(error?.message || '更新资料失败')
    } finally {
      setProfileSaving(false)
    }
  }

  const handlePasswordSubmit = async (values: PasswordFormValues) => {
    if (values.new_password !== values.confirm_password) {
      message.error('两次输入的新密码不一致')
      return
    }
    try {
      setPasswordSaving(true)
      await api.changeCurrentUserPassword({
        old_password: values.old_password,
        new_password: values.new_password,
      })
      passwordForm.resetFields()
      message.success('密码修改成功')
    } catch (error: any) {
      message.error(error?.message || '密码修改失败')
    } finally {
      setPasswordSaving(false)
    }
  }

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={4}>基本资料</Title>
            <Paragraph type="secondary" style={{ marginBottom: 0 }}>
              更新姓名、联系方式等信息，这些信息将在系统中显示给管理人员，您也可以留空，这不会对项目造成任何影响。
            </Paragraph>
          </div>
          <Form
            form={profileForm}
            layout="vertical"
            onFinish={handleProfileSubmit}
            initialValues={{
              full_name: '',
              phone_number: '',
              bio: '',
            }}
          >
            <Form.Item name="full_name" label="姓名">
              <Input placeholder="请输入姓名" maxLength={64} />
            </Form.Item>
            <Form.Item name="phone_number" label="联系方式">
              <Input placeholder="请输入联系方式" maxLength={32} />
            </Form.Item>
            <Form.Item name="bio" label="个人简介">
              <Input.TextArea placeholder="简单介绍一下自己" maxLength={256} autoSize={{ minRows: 3, maxRows: 6 }} />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={profileSaving} disabled={profileSaving}>
                保存资料
              </Button>
            </Form.Item>
          </Form>
        </Space>
      </Card>

      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={4}>修改密码</Title>
            <Paragraph type="secondary" style={{ marginBottom: 0 }}>
              建议定期更新密码，确保账号安全。新密码需至少 8 位。
            </Paragraph>
          </div>
          <Form form={passwordForm} layout="vertical" onFinish={handlePasswordSubmit}>
            <Form.Item
              name="old_password"
              label="当前密码"
              rules={[{ required: true, message: '请输入当前密码' }]}
            >
              <Input.Password placeholder="请输入当前密码" autoComplete="current-password" />
            </Form.Item>
            <Form.Item
              name="new_password"
              label="新密码"
              rules={[
                { required: true, message: '请输入新密码' },
                { min: 8, message: '新密码长度至少 8 位' },
              ]}
            >
              <Input.Password placeholder="请输入新密码" autoComplete="new-password" />
            </Form.Item>
            <Form.Item
              name="confirm_password"
              label="确认新密码"
              dependencies={['new_password']}
              rules={[
                { required: true, message: '请再次输入新密码' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('new_password') === value) {
                      return Promise.resolve()
                    }
                    return Promise.reject(new Error('两次输入的新密码不一致'))
                  },
                }),
              ]}
            >
              <Input.Password placeholder="请再次输入新密码" autoComplete="new-password" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" danger loading={passwordSaving} disabled={passwordSaving}>
                修改密码
              </Button>
            </Form.Item>
          </Form>
          <Divider />
          <Text type="secondary">
            如需停用账号或遇到无法自助修改的问题，请联系系统管理员寻求进一步支持。
          </Text>
        </Space>
      </Card>
    </Space>
  )
}

export default Profile

