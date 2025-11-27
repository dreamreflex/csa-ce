import { useEffect, useState } from 'react'
import { App as AntApp, Button, Card, Space, Table, Typography, Tag, Rate } from 'antd'
import type { Project, ProjectListResponse } from '@/types/api'
import * as api from '@/services/api'
import dayjs from 'dayjs'
import { EyeOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'

const { Title, Paragraph, Text } = Typography

export default function MyProjects() {
  const { message: antdMessage } = AntApp.useApp()
  const [loading, setLoading] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [ratingSaving, setRatingSaving] = useState<Record<string, boolean>>({})
  const navigate = useNavigate()

  const loadProjects = async () => {
    setLoading(true)
    try {
      const data: ProjectListResponse = await api.getMyProjects({
        skip: (page - 1) * pageSize,
        limit: pageSize,
      })
      setProjects(data.items)
      setTotal(data.total)
    } catch (error: any) {
      let errorMsg = '加载项目列表失败'
      if (error?.message) {
        errorMsg = error.message
      } else if (error?.status === 401) {
        errorMsg = '登录已过期，请重新登录'
      } else if (error?.status === 403) {
        errorMsg = '没有权限访问项目列表'
      } else if (error?.status === 0 || error?.name === 'TypeError') {
        errorMsg = '网络连接失败，请检查网络或后端服务是否启动'
      }
      antdMessage.error({ content: errorMsg, duration: 5 })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProjects()
  }, [page, pageSize])

  const handleRatingChange = async (projectId: string, value: number) => {
    if (!value) return
    setRatingSaving((prev) => ({ ...prev, [projectId]: true }))
    try {
      const updated = await api.updateProjectRating(projectId, { rating: value })
      setProjects((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      antdMessage.success('项目评分已更新')
    } catch (error: any) {
      let errorMsg = '更新项目评分失败'
      if (error?.message) {
        errorMsg = error.message
      } else if (error?.status === 403) {
        errorMsg = '没有权限更新该项目的评分'
      }
      antdMessage.error(errorMsg)
    } finally {
      setRatingSaving((prev) => {
        const next = { ...prev }
        delete next[projectId]
        return next
      })
    }
  }

  const projectColumns = [
    {
      title: '项目名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '负责人',
      dataIndex: 'responsible_tag',
      key: 'responsible_tag',
      render: (tag: Project['responsible_tag']) =>
        tag ? (
          <Tag color="blue">{tag.label}</Tag>
        ) : (
          <Text type="secondary">未设置</Text>
        ),
    },
    {
      title: '完成度',
      dataIndex: 'completion_rate',
      key: 'completion_rate',
      render: (rate: number) => (
        <Tag color={rate === 100 ? 'success' : rate >= 50 ? 'processing' : 'warning'}>
          {rate.toFixed(1)}%
        </Tag>
      ),
    },
    {
      title: '评分',
      dataIndex: 'rating',
      key: 'rating',
      render: (_: number, record: Project) => (
        <Rate
          value={record.rating}
          onChange={(value) => handleRatingChange(record.id, value)}
          disabled={ratingSaving[record.id]}
          allowClear={false}
        />
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text: string) => dayjs(text).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Project) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/projects/${record.id}`)}
          >
            查看详情
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={4}>我的项目</Title>
            <Paragraph type="secondary" style={{ marginBottom: 0 }}>
              查看和管理您参与的项目，包括项目详情、文件、链接和任务等信息。
            </Paragraph>
          </div>
          <Table
          columns={projectColumns}
          dataSource={projects}
          rowKey="id"
          loading={loading}
          scroll={{ x: 'max-content' }}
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
    </Space>
  )
}

