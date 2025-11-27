import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Card,
  Table,
  Space,
  Tag,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Switch,
  message,
  Segmented,
  Typography,
  Popconfirm,
  Descriptions,
  Divider,
  Alert,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { TablePaginationConfig } from 'antd/es/table/interface'
import {
  PlusOutlined,
  ReloadOutlined,
  MinusCircleOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons'

import api from '@/services/api'
import { useAuth } from '@/services/auth'
import type {
  OAuthClient,
  OAuthClientListParams,
  CreateOAuthClientRequest,
  UpdateOAuthClientRequest,
} from '@/types/api'

type FormValues = {
  name?: string | null
  redirect_uris: string[]
  grant_types: string[]
  scopes: string[]
  is_confidential: boolean
  is_enabled: boolean
  client_secret?: string
}

const DEFAULT_GRANT_TYPES = ['authorization_code', 'refresh_token']
const DEFAULT_SCOPES = ['openid', 'profile', 'email']

function sanitizeStringList(list: string[] | undefined): string[] {
  if (!list || list.length === 0) {
    return []
  }
  return list.map((item) => item.trim()).filter((item) => item.length > 0)
}

interface PaginationState {
  current: number
  pageSize: number
}

export default function OAuthClientManager() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [tableData, setTableData] = useState<OAuthClient[]>([])
  const [total, setTotal] = useState(0)
  const [pagination, setPagination] = useState<PaginationState>({ current: 1, pageSize: 10 })
  const [scope, setScope] = useState<'mine' | 'all'>('mine')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<OAuthClient | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [form] = Form.useForm<FormValues>()
  const [detailClient, setDetailClient] = useState<OAuthClient | null>(null)
  const [creationResult, setCreationResult] = useState<{
    client_id: string
    client_secret?: string | null
    name?: string | null
  } | null>(null)

  const fetchClients = useCallback(
    async (override?: Partial<PaginationState>) => {
      if (!user) return
      const current = override?.current ?? pagination.current
      const pageSize = override?.pageSize ?? pagination.pageSize
      const params: OAuthClientListParams = {
        skip: (current - 1) * pageSize,
        limit: pageSize,
        scope: user.role === 'admin' ? scope : 'mine',
      }
      try {
        setLoading(true)
        const resp = await api.listOAuthClients(params)
        setTableData(resp.items)
        setTotal(resp.total)
      } catch (err: any) {
        message.error(err?.message || '加载 OAuth 客户端列表失败')
      } finally {
        setLoading(false)
      }
    },
    [pagination.current, pagination.pageSize, scope, user],
  )

  useEffect(() => {
    fetchClients()
  }, [fetchClients])

  const handleTableChange = (pager: TablePaginationConfig) => {
    const next = {
      current: pager.current ?? 1,
      pageSize: pager.pageSize ?? 10,
    }
    setPagination(next)
    fetchClients(next)
  }

  const openCreateModal = () => {
    setEditing(null)
    form.resetFields()
    form.setFieldsValue({
      name: '',
      redirect_uris: [''],
      grant_types: DEFAULT_GRANT_TYPES,
      scopes: DEFAULT_SCOPES,
      is_confidential: true,
      is_enabled: true,
    })
    setModalOpen(true)
  }

  const openEditModal = (client: OAuthClient) => {
    setEditing(client)
    form.resetFields()
    form.setFieldsValue({
      name: client.name ?? '',
      redirect_uris: client.redirect_uris.length > 0 ? client.redirect_uris : [''],
      grant_types: client.grant_types.length > 0 ? client.grant_types : DEFAULT_GRANT_TYPES,
      scopes: client.scopes.length > 0 ? client.scopes : DEFAULT_SCOPES,
      is_confidential: client.is_confidential,
      is_enabled: client.is_enabled,
      client_secret: '',
    })
    setModalOpen(true)
  }

  const resetModal = () => {
    setModalOpen(false)
    setSubmitting(false)
    setEditing(null)
    form.resetFields()
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const payloadRedirectUris = sanitizeStringList(values.redirect_uris)
      if (payloadRedirectUris.length === 0) {
        message.error('至少需要配置一个 Redirect URI')
        return
      }
      const payloadGrantTypes = sanitizeStringList(values.grant_types)
      if (payloadGrantTypes.length === 0) {
        message.error('至少选择一个授权模式')
        return
      }
      const payloadScopes = sanitizeStringList(values.scopes)
      const normalizedName = values.name?.trim()

      setSubmitting(true)
      if (editing) {
        const updatePayload: UpdateOAuthClientRequest = {
          name: normalizedName || undefined,
          redirect_uris: payloadRedirectUris,
          grant_types: payloadGrantTypes,
          scopes: payloadScopes,
          is_confidential: values.is_confidential,
          is_enabled: values.is_enabled,
          client_secret: values.client_secret ? values.client_secret.trim() : undefined,
        }
        await api.updateOAuthClient(editing.client_id, updatePayload)
        message.success('客户端更新成功')
      } else {
        const createPayload: CreateOAuthClientRequest = {
          name: normalizedName || undefined,
          redirect_uris: payloadRedirectUris,
          grant_types: payloadGrantTypes,
          scopes: payloadScopes,
          is_confidential: values.is_confidential,
          is_enabled: values.is_enabled,
        }
        const created = await api.createOAuthClient(createPayload)
        setCreationResult({
          client_id: created.client_id,
          client_secret: created.client_secret_plain,
          name: created.name,
        })
        message.success('客户端创建成功')
      }
      resetModal()
      fetchClients()
    } catch (err: any) {
      if (err?.errorFields) {
        return
      }
      message.error(err?.message || '保存失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (client: OAuthClient) => {
    try {
      setLoading(true)
      await api.deleteOAuthClient(client.client_id)
      message.success('删除客户端成功')
      const isLastItem = tableData.length === 1 && pagination.current > 1
      if (isLastItem) {
        const next = { current: pagination.current - 1, pageSize: pagination.pageSize }
        setPagination(next)
        fetchClients(next)
      } else {
        fetchClients()
      }
    } catch (err: any) {
      message.error(err?.message || '删除失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  const columns: ColumnsType<OAuthClient> = useMemo(() => {
    const baseColumns: ColumnsType<OAuthClient> = [
      {
        title: 'Client ID',
        dataIndex: 'client_id',
        key: 'client_id',
        render: (value: string) => <Typography.Text code>{value}</Typography.Text>,
        width: 200,
      },
      {
        title: '客户端名称',
        dataIndex: 'name',
        key: 'name',
        ellipsis: true,
        render: (value: string | null) => value || '-',
      },
      {
        title: '类型',
        dataIndex: 'is_confidential',
        key: 'is_confidential',
        width: 120,
        render: (isConfidential: boolean) => (
          <Tag color={isConfidential ? 'red' : 'green'}>
            {isConfidential ? '机密客户端' : '公共客户端'}
          </Tag>
        ),
      },
      {
        title: '状态',
        dataIndex: 'is_enabled',
        key: 'is_enabled',
        width: 100,
        render: (enabled: boolean) => (
          <Tag color={enabled ? 'green' : 'default'}>{enabled ? '启用' : '禁用'}</Tag>
        ),
      },
      {
        title: '创建时间',
        dataIndex: 'created_at',
        key: 'created_at',
        width: 200,
        render: (value: string) => new Date(value).toLocaleString('zh-CN'),
      },
      {
        title: '操作',
        key: 'actions',
        fixed: 'right',
        width: 200,
        render: (_value, record) => (
          <Space>
            <Button type="link" onClick={() => setDetailClient(record)}>
              详情
            </Button>
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => openEditModal(record)}
            >
              编辑
            </Button>
            <Popconfirm
              title="确认删除该客户端？"
              okText="删除"
              okType="danger"
              onConfirm={() => handleDelete(record)}
            >
              <Button type="link" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          </Space>
        ),
      },
    ]

    if (user?.role === 'admin') {
      baseColumns.splice(2, 0, {
        title: '所属用户',
        dataIndex: 'owner_email',
        key: 'owner_email',
        width: 200,
        render: (_value, record) =>
          record.owner_email ? (
            <Typography.Text>{record.owner_email}</Typography.Text>
          ) : (
            <Typography.Text type="secondary">系统级</Typography.Text>
          ),
      })
    }

    return baseColumns
  }, [user])

  const tablePagination = useMemo(
    () => ({
      current: pagination.current,
      pageSize: pagination.pageSize,
      total,
      showSizeChanger: true,
      showTotal: (tot: number) => `共 ${tot} 项`,
    }),
    [pagination.current, pagination.pageSize, total],
  )

  const isConfidentialWatch = Form.useWatch('is_confidential', form)

  return (
    <Card
      title="OAuth 应用管理"
      extra={
        <Space>
          {user?.role === 'admin' && (
            <Segmented
              value={scope}
              options={[
                { label: '我的应用', value: 'mine' },
                { label: '全部应用', value: 'all' },
              ]}
              onChange={(val) => {
                const target = val as 'mine' | 'all'
                setScope(target)
                setPagination((prev) => ({ ...prev, current: 1 }))
              }}
            />
          )}
          <Button icon={<ReloadOutlined />} onClick={() => fetchClients()}>
            刷新
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
            新建应用
          </Button>
        </Space>
      }
      bodyStyle={{ padding: 0 }}
    >
      <div style={{ padding: '24px 24px 16px 24px' }}>
        <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
          管理您的 OAuth 应用，用于第三方系统集成和 API 访问授权。您可以创建应用、配置重定向地址和权限范围。
        </Typography.Paragraph>
      </div>
      <Table<OAuthClient>
        rowKey="id"
        columns={columns}
        dataSource={tableData}
        loading={loading}
        scroll={{ x: 900 }}
        pagination={tablePagination}
        onChange={handleTableChange}
      />
      <Modal
        title={
          detailClient
            ? `OAuth 客户端详情 - ${detailClient.name || detailClient.client_id}`
            : 'OAuth 客户端详情'
        }
        open={!!detailClient}
        onCancel={() => setDetailClient(null)}
        footer={null}
        width={720}
      >
        {detailClient && (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="Client ID">
                <Typography.Text code>{detailClient.client_id}</Typography.Text>
              </Descriptions.Item>
              <Descriptions.Item label="客户端名称">
                {detailClient.name || <Typography.Text type="secondary">未填写</Typography.Text>}
              </Descriptions.Item>
              {user?.role === 'admin' && (
                <Descriptions.Item label="所属用户">
                  {detailClient.owner_email ? (
                    detailClient.owner_email
                  ) : (
                    <Typography.Text type="secondary">系统级应用</Typography.Text>
                  )}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="客户端类型">
                <Tag color={detailClient.is_confidential ? 'red' : 'green'}>
                  {detailClient.is_confidential ? '机密客户端' : '公共客户端'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="启用状态">
                <Tag color={detailClient.is_enabled ? 'green' : 'default'}>
                  {detailClient.is_enabled ? '启用' : '禁用'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {new Date(detailClient.created_at).toLocaleString('zh-CN')}
              </Descriptions.Item>
              {detailClient.updated_at && (
                <Descriptions.Item label="更新时间">
                  {new Date(detailClient.updated_at).toLocaleString('zh-CN')}
                </Descriptions.Item>
              )}
            </Descriptions>
            <Divider style={{ margin: '12px 0' }} />
            <div>
              <Typography.Title level={5}>Redirect URIs</Typography.Title>
              {detailClient.redirect_uris.length > 0 ? (
                <Space direction="vertical" style={{ width: '100%' }}>
                  {detailClient.redirect_uris.map((uri) => (
                    <Typography.Paragraph key={uri} style={{ marginBottom: 4 }}>
                      <Typography.Text code copyable>
                        {uri}
                      </Typography.Text>
                    </Typography.Paragraph>
                  ))}
                </Space>
              ) : (
                <Typography.Text type="secondary">未配置 Redirect URI</Typography.Text>
              )}
            </div>
            <div>
              <Typography.Title level={5}>授权模式</Typography.Title>
              {detailClient.grant_types.length > 0 ? (
                <Space size={[4, 4]} wrap>
                  {detailClient.grant_types.map((grant) => (
                    <Tag key={grant} color="geekblue">
                      {grant}
                    </Tag>
                  ))}
                </Space>
              ) : (
                <Typography.Text type="secondary">未配置授权模式</Typography.Text>
              )}
            </div>
            <div>
              <Typography.Title level={5}>Scopes</Typography.Title>
              {detailClient.scopes.length > 0 ? (
                <Space size={[4, 4]} wrap>
                  {detailClient.scopes.map((scope) => (
                    <Tag key={scope} color="purple">
                      {scope}
                    </Tag>
                  ))}
                </Space>
              ) : (
                <Typography.Text type="secondary">未配置 scopes</Typography.Text>
              )}
            </div>
          </Space>
        )}
      </Modal>

      <Modal
        title={editing ? '编辑 OAuth 客户端' : '新建 OAuth 客户端'}
        open={modalOpen}
        onCancel={resetModal}
        onOk={handleSubmit}
        confirmLoading={submitting}
        width={720}
        destroyOnClose
      >
        <Form<FormValues>
          form={form}
          layout="vertical"
          initialValues={{
            grant_types: DEFAULT_GRANT_TYPES,
            scopes: DEFAULT_SCOPES,
            is_confidential: true,
            is_enabled: true,
          }}
        >
          <Alert
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
            message="填写应用名称和回调地址即可创建，系统将自动生成 Client ID 与 Client Secret。"
            description="创建成功后请立即复制保存凭证，后续仅能通过重置密钥重新获取。"
          />

          {editing && (
            <Form.Item label="Client ID">
              <Input value={editing.client_id} disabled />
            </Form.Item>
          )}

          <Form.Item label="客户端名称" name="name">
            <Input placeholder="为客户端配置一个易于识别的名称" />
          </Form.Item>

          <Form.List
            name="redirect_uris"
            rules={[
              {
                validator: async (_, value) => {
                  const list = sanitizeStringList(value)
                  if (!list.length) {
                    return Promise.reject(new Error('至少配置一个 Redirect URI'))
                  }
                  return Promise.resolve()
                },
              },
            ]}
          >
            {(fields, { add, remove }) => (
              <Form.Item label="Redirect URIs">
                <Space direction="vertical" style={{ width: '100%' }}>
                  {fields.map(({ key, name, ...restField }) => (
                    <Space key={key} align="baseline" style={{ display: 'flex' }}>
                      <Form.Item
                        {...restField}
                        name={name}
                        style={{ flex: 1 }}
                        rules={[{ required: true, message: '请输入 Redirect URI' }]}
                      >
                        <Input placeholder="https://example.com/oauth/callback" />
                      </Form.Item>
                      {fields.length > 1 && (
                        <Button
                          type="text"
                          icon={<MinusCircleOutlined />}
                          onClick={() => remove(name)}
                        />
                      )}
                    </Space>
                  ))}
                  <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                    新增 Redirect URI
                  </Button>
                </Space>
                <Typography.Text type="secondary">
                  支持配置多个回调地址，需与授权请求中的 redirect_uri 完全一致。
                </Typography.Text>
              </Form.Item>
            )}
          </Form.List>

          <Form.Item
            label="授权模式 (Grant Types)"
            name="grant_types"
            extra="常用组合为 authorization_code + refresh_token，纯后端服务可选择 client_credentials。"
          >
            <Select
              mode="tags"
              options={[
                { value: 'authorization_code', label: 'authorization_code' },
                { value: 'refresh_token', label: 'refresh_token' },
                { value: 'client_credentials', label: 'client_credentials' },
              ]}
              placeholder="选择或输入授权模式"
            />
          </Form.Item>

          <Form.Item
            label="Scopes"
            name="scopes"
            extra="Scopes 用于控制访问权限，可根据业务自定义，例如 api.read、profile.write。"
          >
            <Select
              mode="tags"
              tokenSeparators={[',', ' ']}
              options={[
                { value: 'openid', label: 'openid' },
                { value: 'profile', label: 'profile' },
                { value: 'email', label: 'email' },
                { value: 'offline_access', label: 'offline_access' },
              ]}
              placeholder="选择或输入授权范围"
            />
          </Form.Item>

          <Form.Item
            label="客户端类型"
            name="is_confidential"
            valuePropName="checked"
            tooltip="机密客户端需要提供 Client Secret，公共客户端适合纯前端应用"
          >
            <Switch checkedChildren="机密客户端" unCheckedChildren="公共客户端" />
          </Form.Item>

          <Form.Item label="启用状态" name="is_enabled" valuePropName="checked">
            <Switch checkedChildren="启用" unCheckedChildren="禁用" />
          </Form.Item>

          {editing && (
            <Form.Item
              label="新的 Client Secret"
              name="client_secret"
              tooltip={isConfidentialWatch ? '若填写将覆盖现有密钥' : '公共客户端可选填'}
            >
              <Input.Password placeholder="用于客户端认证的密钥（留空表示不修改）" />
            </Form.Item>
          )}

          {editing?.has_client_secret && !isConfidentialWatch && (
            <Typography.Paragraph type="secondary">
              当前客户端原先配置了密钥，改为公共客户端后将无法再通过密钥校验。
            </Typography.Paragraph>
          )}
        </Form>
      </Modal>

      <Modal
        title="OAuth 客户端凭证"
        open={!!creationResult}
        onCancel={() => setCreationResult(null)}
        footer={[
          <Button key="close" type="primary" onClick={() => setCreationResult(null)}>
            已复制，关闭
          </Button>,
        ]}
      >
        {creationResult && (
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            <Typography.Paragraph>
              应用 <Typography.Text strong>{creationResult.name || creationResult.client_id}</Typography.Text>{' '}
              已创建，请妥善保存以下凭证：
            </Typography.Paragraph>
            <Descriptions size="small" column={1} bordered>
              <Descriptions.Item label="Client ID">
                <Typography.Text code copyable>
                  {creationResult.client_id}
                </Typography.Text>
              </Descriptions.Item>
              <Descriptions.Item label="Client Secret">
                {creationResult.client_secret ? (
                  <Typography.Text code copyable>
                    {creationResult.client_secret}
                  </Typography.Text>
                ) : (
                  <Typography.Text type="secondary">
                    公共客户端无需 Client Secret
                  </Typography.Text>
                )}
              </Descriptions.Item>
            </Descriptions>
            <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
              页面关闭后将无法再次查看 Client Secret，如需重新获取请在列表中编辑应用并重置密钥。
            </Typography.Paragraph>
          </Space>
        )}
      </Modal>
    </Card>
  )
}

