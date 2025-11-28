import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  Popconfirm,
  Card,
  Typography,
  Grid,
  Drawer,
  App,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, CheckOutlined } from '@ant-design/icons'
import type { Ticket, TicketType, TicketStatus, CreateTicketRequest, UpdateTicketRequest } from '@/types/api'
import * as api from '@/services/api'
import { useAuth } from '@/services/auth'
import dayjs from 'dayjs'

const { TextArea } = Input
const { Title, Paragraph, Text } = Typography

// 工单类型配置
const ticketTypeOptions = [
  { value: 'financial' as TicketType, label: '财务问题', color: 'green' },
  { value: 'technical' as TicketType, label: '技术问题', color: 'blue' },
  { value: 'business' as TicketType, label: '业务问题', color: 'orange' },
]

// 工单状态配置
const ticketStatusMap: Record<TicketStatus, { label: string; color: string }> = {
  pending: { label: '待回复', color: 'orange' },
  replied: { label: '已回复', color: 'green' },
}

const getTicketTypeLabel = (type: TicketType) => {
  return ticketTypeOptions.find((opt) => opt.value === type)?.label || type
}

const getTicketTypeColor = (type: TicketType) => {
  return ticketTypeOptions.find((opt) => opt.value === type)?.color || 'default'
}

export default function Tickets() {
  const { user } = useAuth()
  const { message } = App.useApp() // 使用 hooks API
  const [searchParams, setSearchParams] = useSearchParams()
  const screens = Grid.useBreakpoint()
  const isMobile = !screens.md
  const isAdmin = user?.role === 'admin'

  const [tickets, setTickets] = useState<Ticket[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [statusFilter, setStatusFilter] = useState<TicketStatus | undefined>()

  // 检查 URL 参数，如果 action=create 则自动打开创建弹窗
  const shouldOpenCreate = searchParams.get('action') === 'create'
  const [createModalOpen, setCreateModalOpen] = useState(shouldOpenCreate)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [replyModalOpen, setReplyModalOpen] = useState(false)
  const [currentTicket, setCurrentTicket] = useState<Ticket | null>(null)

  const [createForm] = Form.useForm()
  const [editForm] = Form.useForm()
  const [replyForm] = Form.useForm()

  // 加载工单列表
  const loadTickets = async () => {
    setLoading(true)
    try {
      const data = await api.getTickets({
        skip: (page - 1) * pageSize,
        limit: pageSize,
        status_filter: statusFilter,
      })
      setTickets(data.items)
      setTotal(data.total)
    } catch (error: any) {
      let errorMsg = '加载工单列表失败'
      if (error?.message) {
        errorMsg = error.message
      } else if (error?.status === 401) {
        errorMsg = '登录已过期，请重新登录'
      } else if (error?.status === 403) {
        errorMsg = '没有权限访问工单列表'
      } else if (error?.status === 0 || error?.name === 'TypeError') {
        errorMsg = '网络连接失败，请检查网络或后端服务是否启动'
      }
      message.error({ content: errorMsg, duration: 5 })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTickets()
  }, [page, pageSize, statusFilter])

  // 处理从 URL 参数触发的创建工单
  useEffect(() => {
    if (shouldOpenCreate && !isAdmin) {
      setCreateModalOpen(true)
      // 清除 URL 参数，避免刷新时重复打开
      setSearchParams({}, { replace: true })
    }
  }, [shouldOpenCreate, isAdmin, setSearchParams])

  // 创建工单
  const handleCreate = async (values: CreateTicketRequest) => {
    try {
      await api.createTicket(values)
      message.success('工单创建成功')
      setCreateModalOpen(false)
      createForm.resetFields()
      loadTickets()
    } catch (error: any) {
      let errorMsg = '创建工单失败'
      if (error?.message) {
        errorMsg = error.message
      } else if (error?.status === 401) {
        errorMsg = '登录已过期，请重新登录'
      } else if (error?.status === 422) {
        errorMsg = '工单信息格式错误，请检查后重试'
      } else if (error?.status === 0 || error?.name === 'TypeError') {
        errorMsg = '网络连接失败，请检查网络或后端服务是否启动'
      }
      message.error({ content: errorMsg, duration: 5 })
    }
  }

  // 更新工单
  const handleEdit = async (values: UpdateTicketRequest) => {
    if (!currentTicket) return
    try {
      await api.updateTicket(currentTicket.id, values)
      message.success('工单更新成功')
      setEditModalOpen(false)
      editForm.resetFields()
      setCurrentTicket(null)
      loadTickets()
    } catch (error: any) {
      let errorMsg = '更新工单失败'
      if (error?.message) {
        errorMsg = error.message
      } else if (error?.status === 400) {
        errorMsg = '工单已被回复，不能再更新'
      } else if (error?.status === 401) {
        errorMsg = '登录已过期，请重新登录'
      } else if (error?.status === 403) {
        errorMsg = '没有权限更新此工单'
      } else if (error?.status === 404) {
        errorMsg = '工单不存在'
      } else if (error?.status === 0 || error?.name === 'TypeError') {
        errorMsg = '网络连接失败，请检查网络或后端服务是否启动'
      }
      message.error({ content: errorMsg, duration: 5 })
    }
  }

  // 回复工单（管理员）
  const handleReply = async (values: { feedback: string }) => {
    if (!currentTicket) return
    try {
      await api.replyTicket(currentTicket.id, values)
      message.success('工单回复成功')
      setReplyModalOpen(false)
      replyForm.resetFields()
      setCurrentTicket(null)
      loadTickets()
    } catch (error: any) {
      let errorMsg = '回复工单失败'
      if (error?.message) {
        errorMsg = error.message
      } else if (error?.status === 400) {
        errorMsg = '工单已被回复'
      } else if (error?.status === 401) {
        errorMsg = '登录已过期，请重新登录'
      } else if (error?.status === 403) {
        errorMsg = '没有管理员权限'
      } else if (error?.status === 404) {
        errorMsg = '工单不存在'
      } else if (error?.status === 0 || error?.name === 'TypeError') {
        errorMsg = '网络连接失败，请检查网络或后端服务是否启动'
      }
      message.error({ content: errorMsg, duration: 5 })
    }
  }

  // 删除工单
  const handleDelete = async (ticketId: string) => {
    try {
      await api.deleteTicket(ticketId)
      message.success('工单删除成功')
      loadTickets()
    } catch (error: any) {
      let errorMsg = '删除工单失败'
      if (error?.message) {
        errorMsg = error.message
      } else if (error?.status === 401) {
        errorMsg = '登录已过期，请重新登录'
      } else if (error?.status === 403) {
        errorMsg = '没有权限删除此工单'
      } else if (error?.status === 404) {
        errorMsg = '工单不存在'
      } else if (error?.status === 0 || error?.name === 'TypeError') {
        errorMsg = '网络连接失败，请检查网络或后端服务是否启动'
      }
      message.error({ content: errorMsg, duration: 5 })
    }
  }

  // 打开编辑弹窗
  const openEditModal = (ticket: Ticket) => {
    setCurrentTicket(ticket)
    editForm.setFieldsValue({
      title: ticket.title,
      content: ticket.content,
    })
    setEditModalOpen(true)
  }

  // 打开回复弹窗
  const openReplyModal = (ticket: Ticket) => {
    setCurrentTicket(ticket)
    replyForm.resetFields()
    setReplyModalOpen(true)
  }

  // 查看详情
  const viewDetail = (ticket: Ticket) => {
    setCurrentTicket(ticket)
    setDetailModalOpen(true)
  }

  // 表格列定义
  const columns: any[] = [
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      width: isMobile ? 120 : 200,
    },
    {
      title: '类型',
      dataIndex: 'ticket_type',
      key: 'ticket_type',
      width: 100,
      render: (type: TicketType) => (
        <Tag color={getTicketTypeColor(type)}>{getTicketTypeLabel(type)}</Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: TicketStatus) => (
        <Tag color={ticketStatusMap[status].color}>{ticketStatusMap[status].label}</Tag>
      ),
    },
    ...(isAdmin
      ? [
          {
            title: '创建者',
            dataIndex: 'creator_email',
            key: 'creator_email',
            width: 150,
            ellipsis: true,
          },
        ]
      : []),
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 160,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'action',
      width: isMobile ? 100 : 200,
      fixed: 'right' as const,
      render: (_: any, record: Ticket) => (
        <Space size="small" wrap>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => viewDetail(record)}>
            {!isMobile && '查看'}
          </Button>
          {record.status === 'pending' && !isAdmin && (
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => openEditModal(record)}
            >
              {!isMobile && '编辑'}
            </Button>
          )}
          {record.status === 'pending' && isAdmin && (
            <Button
              type="link"
              size="small"
              icon={<CheckOutlined />}
              onClick={() => openReplyModal(record)}
            >
              {!isMobile && '回复'}
            </Button>
          )}
          <Popconfirm
            title="确认删除"
            description="确定要删除这个工单吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              {!isMobile && '删除'}
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={4}>工单管理</Title>
            <Paragraph type="secondary" style={{ marginBottom: 0 }}>
              提交和管理您的工单，包括财务、技术和业务相关问题。管理员将及时回复您的工单。
            </Paragraph>
          </div>
          {/* 头部操作栏 */}
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <Space wrap>
              <Select
                style={{ width: isMobile ? '100%' : 120 }}
                placeholder="状态筛选"
                allowClear
                value={statusFilter}
                onChange={(value) => {
                  setStatusFilter(value)
                  setPage(1)
                }}
                options={[
                  { value: 'pending', label: '待回复' },
                  { value: 'replied', label: '已回复' },
                ]}
              />
              <Button onClick={loadTickets} loading={loading}>
                刷新
              </Button>
            </Space>
            {!isAdmin && (
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalOpen(true)}>
                创建工单
              </Button>
            )}
          </div>

          {/* 工单列表 */}
          <Table
            columns={columns}
            dataSource={tickets}
            rowKey="id"
            loading={loading}
            scroll={{ x: 800 }}
            pagination={{
              current: page,
              pageSize: pageSize,
              total: total,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条`,
              onChange: (page, pageSize) => {
                setPage(page)
                setPageSize(pageSize)
              },
            }}
          />
        </Space>
      </Card>

      {/* 创建工单弹窗 */}
      <Modal
        title="创建工单"
        open={createModalOpen}
        onCancel={() => {
          setCreateModalOpen(false)
          createForm.resetFields()
        }}
        onOk={() => createForm.submit()}
        width={isMobile ? '95%' : 600}
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreate}>
          <Form.Item
            name="title"
            label="工单标题"
            rules={[
              { required: true, message: '请输入工单标题' },
              { max: 200, message: '标题最多200个字符' },
            ]}
          >
            <Input placeholder="请输入工单标题" />
          </Form.Item>
          <Form.Item
            name="ticket_type"
            label="工单类型"
            rules={[{ required: true, message: '请选择工单类型' }]}
          >
            <Select placeholder="请选择工单类型" options={ticketTypeOptions} />
          </Form.Item>
          <Form.Item
            name="content"
            label="问题描述"
            rules={[{ required: true, message: '请输入问题描述' }]}
          >
            <TextArea rows={6} placeholder="请详细描述您遇到的问题" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 编辑工单弹窗 */}
      <Modal
        title="编辑工单"
        open={editModalOpen}
        onCancel={() => {
          setEditModalOpen(false)
          editForm.resetFields()
          setCurrentTicket(null)
        }}
        onOk={() => editForm.submit()}
        width={isMobile ? '95%' : 600}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEdit}>
          <Form.Item
            name="title"
            label="工单标题"
            rules={[
              { required: true, message: '请输入工单标题' },
              { max: 200, message: '标题最多200个字符' },
            ]}
          >
            <Input placeholder="请输入工单标题" />
          </Form.Item>
          <Form.Item
            name="content"
            label="问题描述"
            rules={[{ required: true, message: '请输入问题描述' }]}
          >
            <TextArea rows={6} placeholder="请详细描述您遇到的问题" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 回复工单弹窗（管理员） */}
      <Modal
        title="回复工单"
        open={replyModalOpen}
        onCancel={() => {
          setReplyModalOpen(false)
          replyForm.resetFields()
          setCurrentTicket(null)
        }}
        onOk={() => replyForm.submit()}
        width={isMobile ? '95%' : 600}
      >
        <Form form={replyForm} layout="vertical" onFinish={handleReply}>
          <Form.Item
            name="feedback"
            label="回复内容"
            rules={[{ required: true, message: '请输入回复内容' }]}
          >
            <TextArea rows={6} placeholder="请输入您的回复" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 工单详情弹窗/抽屉 */}
      {isMobile ? (
        <Drawer
          title="工单详情"
          placement="bottom"
          height="80%"
          open={detailModalOpen}
          onClose={() => {
            setDetailModalOpen(false)
            setCurrentTicket(null)
          }}
        >
          {currentTicket && <TicketDetail ticket={currentTicket} />}
        </Drawer>
      ) : (
        <Modal
          title="工单详情"
          open={detailModalOpen}
          onCancel={() => {
            setDetailModalOpen(false)
            setCurrentTicket(null)
          }}
          footer={[
            <Button
              key="close"
              onClick={() => {
                setDetailModalOpen(false)
                setCurrentTicket(null)
              }}
            >
              关闭
            </Button>,
          ]}
          width={800}
        >
          {currentTicket && <TicketDetail ticket={currentTicket} />}
        </Modal>
      )}
    </Space>
  )
}

// 工单详情组件
function TicketDetail({ ticket }: { ticket: Ticket }) {
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <div>
        <Text type="secondary">标题</Text>
        <Title level={4} style={{ marginTop: 8 }}>
          {ticket.title}
        </Title>
      </div>

      <div>
        <Text type="secondary">类型</Text>
        <div style={{ marginTop: 8 }}>
          <Tag color={getTicketTypeColor(ticket.ticket_type)}>
            {getTicketTypeLabel(ticket.ticket_type)}
          </Tag>
        </div>
      </div>

      <div>
        <Text type="secondary">状态</Text>
        <div style={{ marginTop: 8 }}>
          <Tag color={ticketStatusMap[ticket.status].color}>
            {ticketStatusMap[ticket.status].label}
          </Tag>
        </div>
      </div>

      <div>
        <Text type="secondary">问题描述</Text>
        <Paragraph style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>{ticket.content}</Paragraph>
      </div>

      {ticket.feedback && (
        <div>
          <Text type="secondary">回复内容</Text>
          <Card size="small" style={{ marginTop: 8, backgroundColor: '#f6ffed' }}>
            <Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{ticket.feedback}</Paragraph>
          </Card>
        </div>
      )}

      <div>
        <Text type="secondary">创建者</Text>
        <div style={{ marginTop: 8 }}>
          <Text>{ticket.creator_email}</Text>
        </div>
      </div>

      {ticket.responder_email && (
        <div>
          <Text type="secondary">回复者</Text>
          <div style={{ marginTop: 8 }}>
            <Text>{ticket.responder_email}</Text>
          </div>
        </div>
      )}

      <div>
        <Text type="secondary">创建时间</Text>
        <div style={{ marginTop: 8 }}>
          <Text>{dayjs(ticket.created_at).format('YYYY-MM-DD HH:mm:ss')}</Text>
        </div>
      </div>

      {ticket.updated_at && (
        <div>
          <Text type="secondary">更新时间</Text>
          <div style={{ marginTop: 8 }}>
            <Text>{dayjs(ticket.updated_at).format('YYYY-MM-DD HH:mm:ss')}</Text>
          </div>
        </div>
      )}

      {ticket.replied_at && (
        <div>
          <Text type="secondary">回复时间</Text>
          <div style={{ marginTop: 8 }}>
            <Text>{dayjs(ticket.replied_at).format('YYYY-MM-DD HH:mm:ss')}</Text>
          </div>
        </div>
      )}
    </Space>
  )
}

