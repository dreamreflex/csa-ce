import { useEffect, useState } from 'react'
import {
  App as AntApp,
  Alert,
  Button,
  Card,
  Descriptions,
  Form,
  Input,
  Space,
  Tag,
  Typography,
} from 'antd'
import type {
  BusinessAccount,
  BusinessAccountStatus,
  BusinessAccountUpdateRequest,
} from '@/types/api'
import * as api from '@/services/api'

const { Title, Paragraph, Text, Link } = Typography

const statusMap: Record<BusinessAccountStatus, { label: string; color: string }> = {
  pending: { label: '待创建', color: 'orange' },
  active: { label: '已启用', color: 'green' },
  disabled: { label: '已禁用', color: 'red' },
}

type BusinessAccountFormValues = {
  company_name?: string | null
  tax_number?: string | null
  certification_info?: string | null
  communication_address?: string | null
  contact_person_name?: string | null
  contact_phone?: string | null
}

const normalize = (value: string | null | undefined) => value ?? ''

const toNullable = (value?: string | null) => {
  if (value === undefined) return undefined
  const trimmed = value?.trim() ?? ''
  return trimmed.length === 0 ? null : trimmed
}

export default function BusinessAccountPage() {
  const { message } = AntApp.useApp()
  const [loading, setLoading] = useState(false)
  const [applying, setApplying] = useState(false)
  const [saving, setSaving] = useState(false)
  const [account, setAccount] = useState<BusinessAccount | null>(null)

  const [form] = Form.useForm<BusinessAccountFormValues>()

  const loadAccount = async () => {
    setLoading(true)
    try {
      const data = await api.getMyBusinessAccount()
      setAccount(data)
      form.setFieldsValue({
        company_name: normalize(data.company_name),
        tax_number: normalize(data.tax_number),
        certification_info: normalize(data.certification_info),
        communication_address: normalize(data.communication_address),
        contact_person_name: normalize(data.contact_person_name),
        contact_phone: normalize(data.contact_phone),
      })
    } catch (error: any) {
      if (error?.status === 404) {
        setAccount(null)
      } else {
        const msg =
          error?.message ||
          (error?.status === 401
            ? '登录已过期，请重新登录'
            : '加载业务账号信息失败')
        message.error(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAccount()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleApply = async () => {
    setApplying(true)
    try {
      const data = await api.applyBusinessAccount({})
      setAccount(data)
      form.setFieldsValue({
        company_name: normalize(data.company_name),
        tax_number: normalize(data.tax_number),
        certification_info: normalize(data.certification_info),
        communication_address: normalize(data.communication_address),
        contact_person_name: normalize(data.contact_person_name),
        contact_phone: normalize(data.contact_phone),
      })
      message.success('业务账号申请已提交，请等待管理员处理')
    } catch (error: any) {
      let errorMsg = '业务账号申请失败'
      if (error?.message) {
        errorMsg = error.message
      } else if (error?.status === 400) {
        errorMsg = '当前状态不允许重复申请'
      } else if (error?.status === 401) {
        errorMsg = '登录已过期，请重新登录'
      }
      message.error(errorMsg)
    } finally {
      setApplying(false)
    }
  }

  const handleSave = async (values: BusinessAccountFormValues) => {
    const payload: BusinessAccountUpdateRequest = {
      company_name: toNullable(values.company_name),
      tax_number: toNullable(values.tax_number),
      certification_info: toNullable(values.certification_info),
      communication_address: toNullable(values.communication_address),
      contact_person_name: toNullable(values.contact_person_name),
      contact_phone: toNullable(values.contact_phone),
    }
    setSaving(true)
    try {
      const data = await api.updateMyBusinessAccount(payload)
      setAccount(data)
      form.setFieldsValue({
        company_name: normalize(data.company_name),
        tax_number: normalize(data.tax_number),
        certification_info: normalize(data.certification_info),
        communication_address: normalize(data.communication_address),
        contact_person_name: normalize(data.contact_person_name),
        contact_phone: normalize(data.contact_phone),
      })
      message.success('业务资料已更新')
    } catch (error: any) {
      let errorMsg = '更新业务资料失败'
      if (error?.message) {
        errorMsg = error.message
      } else if (error?.status === 400) {
        errorMsg = '请至少修改一个字段后再提交'
      } else if (error?.status === 401) {
        errorMsg = '登录已过期，请重新登录'
      } else if (error?.status === 404) {
        errorMsg = '业务账号不存在或尚未创建'
      }
      message.error(errorMsg)
    } finally {
      setSaving(false)
    }
  }

  if (!account) {
    return (
      <Card loading={loading}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={4}>业务账号</Title>
            <Paragraph type="secondary" style={{ marginBottom: 0 }}>
              业务账号用于承载公司抬头、税号等对公资料，由管理员为您分配专属邮箱和识别码。
              {' '}
              <Link href="https://doc.dreamreflex.com/客户文档/帮助中心#3-业务账号" target="_blank" rel="noopener noreferrer">
               什么是业务账号
              </Link>
            </Paragraph>
          </div>
          <Alert
            type="info"
            message="当前还没有业务账号"
            description="您可以提交申请创建业务账号，管理员审核通过后会为您分配专属邮箱。"
            showIcon
          />
          <Button type="primary" onClick={handleApply} loading={applying}>
            申请创建业务账号
          </Button>
        </Space>
      </Card>
    )
  }

  const statusConfig = statusMap[account.status]

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={4}>业务账号概况</Title>
            <Paragraph type="secondary" style={{ marginBottom: 0 }}>
              管理您的对公业务账号信息，管理员将通过此账号为您开具发票、进行业务通知等操作。
              {' '}
              <Link href="https://doc.dreamreflex.com/account" target="_blank" rel="noopener noreferrer">
                什么是业务账号
              </Link>
            </Paragraph>
          </div>
          <Descriptions column={1} bordered>
            <Descriptions.Item label="状态">
              <Tag color={statusConfig?.color}>{statusConfig?.label}</Tag>
              {account.status === 'pending' && (
                <Text type="secondary" style={{ marginLeft: 8 }}>
                  已提交申请，等待管理员分配专属邮箱和识别码。
                </Text>
              )}
              {account.status === 'disabled' && (
                <Text type="secondary" style={{ marginLeft: 8 }}>
                  该业务账号已被管理员禁用，如需恢复请联系管理员。
                </Text>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="专属邮箱">
              {account.assigned_email ? (
                <Text>{account.assigned_email}</Text>
              ) : (
                <Text type="secondary">尚未分配</Text>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="用户识别码">
              {account.user_code ? (
                <Text code>{account.user_code}</Text>
              ) : (
                <Text type="secondary">尚未设置</Text>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="所属账号邮箱">
              <Text>{account.owner_email}</Text>
            </Descriptions.Item>
          </Descriptions>
        </Space>
      </Card>

      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={4}>业务资料</Title>
            <Paragraph type="secondary" style={{ marginBottom: 0 }}>
              以下字段可由您与管理员共同维护，用于开票抬头、税务信息以及邮寄地址等。
              <Link href="https://doc.dreamreflex.com/客户文档/帮助中心#3-业务账号" target="_blank" rel="noopener noreferrer">
                什么是业务资料
              </Link>
            </Paragraph>
          </div>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSave}
            initialValues={{
              company_name: '',
              tax_number: '',
              certification_info: '',
              communication_address: '',
              contact_person_name: '',
              contact_phone: '',
            }}
          >
            <Form.Item name="company_name" label="公司抬头">
              <Input placeholder="请输入公司抬头（可选）" maxLength={128} />
            </Form.Item>
            <Form.Item name="tax_number" label="税号">
              <Input placeholder="请输入税号（可选）" maxLength={64} />
            </Form.Item>
            <Form.Item name="certification_info" label="认证信息">
              <Input.TextArea
                placeholder="请输入认证信息，如一般纳税人资格（可选）"
                maxLength={512}
                autoSize={{ minRows: 3, maxRows: 6 }}
              />
            </Form.Item>
            <Form.Item name="communication_address" label="通信地址">
              <Input.TextArea
                placeholder="请输入对账单、票据等的邮寄地址（可选）"
                maxLength={256}
                autoSize={{ minRows: 2, maxRows: 4 }}
              />
            </Form.Item>
            <Form.Item name="contact_person_name" label="联系人（委托人）姓名">
              <Input placeholder="请输入联系人（可选）" maxLength={64} />
            </Form.Item>
            <Form.Item name="contact_phone" label="联系方式">
              <Input placeholder="请输入联系人电话或邮箱（可选）" maxLength={32} />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={saving} disabled={loading}>
                保存业务资料
              </Button>
            </Form.Item>
          </Form>
        </Space>
      </Card>
    </Space>
  )
}
