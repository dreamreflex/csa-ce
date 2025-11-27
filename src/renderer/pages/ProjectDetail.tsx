import { useEffect, useMemo, useState } from 'react'
import {
  App as AntApp,
  Button,
  Card,
  DatePicker,
  Divider,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Rate,
  Select,
  Space,
  Spin,
  Table,
  Tabs,
  Tag,
  Typography,
} from 'antd'
import {
  ArrowLeftOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  EyeOutlined,
  FileExcelOutlined,
  PlusOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type {
  Project,
  ProjectFinanceEntry,
  ProjectFinanceEntryCreateRequest,
  ProjectFinanceEntryListResponse,
  ProjectFinanceEntryUpdateRequest,
  ProjectFile,
  ProjectFileListResponse,
  ProjectLink,
  ProjectLinkListResponse,
  ProjectTask,
  ProjectTaskListResponse,
  ResponsibleTag,
} from '@/types/api'
import * as api from '@/services/api'

const { Title, Text, Paragraph } = Typography

type FinanceFormValues = {
  name?: string
  amount?: number
  entry_type?: 'income' | 'expense'
  tags?: string[]
  note?: string
  date?: dayjs.Dayjs
}

export default function ProjectDetail() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const { message: antdMessage } = AntApp.useApp()

  const [project, setProject] = useState<Project | null>(null)
  const [projectLoading, setProjectLoading] = useState(false)
  const [ratingSaving, setRatingSaving] = useState(false)

  // 文件
  const [files, setFiles] = useState<ProjectFile[]>([])
  const [filesTotal, setFilesTotal] = useState(0)
  const [filesLoading, setFilesLoading] = useState(false)
  const [filenameFilter, setFilenameFilter] = useState<string>('')
  const [tagFilter, setTagFilter] = useState<string>('')

  // 链接
  const [links, setLinks] = useState<ProjectLink[]>([])
  const [linksTotal, setLinksTotal] = useState(0)
  const [linksLoading, setLinksLoading] = useState(false)

  // 任务
  const [tasks, setTasks] = useState<ProjectTask[]>([])
  const [tasksTotal, setTasksTotal] = useState(0)
  const [tasksLoading, setTasksLoading] = useState(false)

  // 财务
  const [financeEntries, setFinanceEntries] = useState<ProjectFinanceEntry[]>([])
  const [financeTotal, setFinanceTotal] = useState(0)
  const [financeTotalIncome, setFinanceTotalIncome] = useState(0)
  const [financeTotalExpense, setFinanceTotalExpense] = useState(0)
  const [financeBalance, setFinanceBalance] = useState(0)
  const [financeStatusFilter, setFinanceStatusFilter] = useState<
    'verified' | 'unverified' | undefined
  >()
  const [financeTypeFilter, setFinanceTypeFilter] = useState<'income' | 'expense' | undefined>()
  const [financeLoading, setFinanceLoading] = useState(false)
  const [financeModalOpen, setFinanceModalOpen] = useState(false)
  const [editingFinanceEntry, setEditingFinanceEntry] = useState<ProjectFinanceEntry | null>(null)
  const [financeForm] = Form.useForm<FinanceFormValues>()
  const [responsibleTags, setResponsibleTags] = useState<ResponsibleTag[]>([])
  const [responsibleTagsLoading, setResponsibleTagsLoading] = useState(false)
  const [tagModalOpen, setTagModalOpen] = useState(false)
  const [tagModalSaving, setTagModalSaving] = useState(false)
  const [projectTagForm] = Form.useForm<{ responsible_tag_id?: string | null }>()

  const validProjectId = projectId || ''

  const loadProject = async () => {
    if (!validProjectId) return
    setProjectLoading(true)
    try {
      const data = await api.getProject(validProjectId)
      setProject(data)
    } catch (error: any) {
      const msg =
        error?.status === 404
          ? '未找到项目'
          : error?.message || '加载项目详情失败，请稍后再试。'
      antdMessage.error(msg)
    } finally {
      setProjectLoading(false)
    }
  }

  const loadProjectFiles = async () => {
    if (!validProjectId) return
    setFilesLoading(true)
    try {
      const data: ProjectFileListResponse = await api.listProjectFiles(validProjectId, {
        skip: 0,
        limit: 100,
        filename: filenameFilter || undefined,
        tag: tagFilter || undefined,
      })
      setFiles(data.items)
      setFilesTotal(data.total)
    } catch (error: any) {
      antdMessage.error(error?.message || '加载文件列表失败')
    } finally {
      setFilesLoading(false)
    }
  }

  const loadProjectLinks = async () => {
    if (!validProjectId) return
    setLinksLoading(true)
    try {
      const data: ProjectLinkListResponse = await api.listProjectLinks(validProjectId, {
        skip: 0,
        limit: 100,
      })
      setLinks(data.items)
      setLinksTotal(data.total)
    } catch (error: any) {
      antdMessage.error(error?.message || '加载链接列表失败')
    } finally {
      setLinksLoading(false)
    }
  }

  const loadProjectTasks = async () => {
    if (!validProjectId) return
    setTasksLoading(true)
    try {
      const data: ProjectTaskListResponse = await api.listProjectTasks(validProjectId)
      setTasks(data.items)
      setTasksTotal(data.total)
    } catch (error: any) {
      antdMessage.error(error?.message || '加载任务列表失败')
    } finally {
      setTasksLoading(false)
    }
  }

  const loadProjectFinances = async () => {
    if (!validProjectId) return
    setFinanceLoading(true)
    try {
      const data: ProjectFinanceEntryListResponse = await api.listProjectFinanceEntries(
        validProjectId,
        {
          status: financeStatusFilter || undefined,
          entry_type: financeTypeFilter || undefined,
          limit: 500,
        },
      )
      setFinanceEntries(data.items)
      setFinanceTotal(data.total)
      setFinanceTotalIncome(data.total_income || 0)
      setFinanceTotalExpense(data.total_expense || 0)
      setFinanceBalance(data.balance || 0)
    } catch (error: any) {
      antdMessage.error(error?.message || '加载财务数据失败')
    } finally {
      setFinanceLoading(false)
    }
  }

  const loadResponsibleTags = async () => {
    setResponsibleTagsLoading(true)
    try {
      const data = await api.listResponsibleTags({
        skip: 0,
        limit: 200,
      })
      setResponsibleTags(data.items)
    } catch (error: any) {
      antdMessage.error(error?.message || '加载负责人失败')
    } finally {
      setResponsibleTagsLoading(false)
    }
  }

  useEffect(() => {
    loadProject()
  }, [validProjectId])

  useEffect(() => {
    loadResponsibleTags()
  }, [])

  useEffect(() => {
    if (!validProjectId) return
    loadProjectFiles()
    loadProjectLinks()
    loadProjectTasks()
    loadProjectFinances()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [validProjectId])

  useEffect(() => {
    if (!validProjectId) return
    loadProjectFiles()
  }, [validProjectId, filenameFilter, tagFilter])

  useEffect(() => {
    if (!validProjectId) return
    loadProjectFinances()
  }, [validProjectId, financeStatusFilter, financeTypeFilter])

  const handleFileDownload = async (file: ProjectFile) => {
    try {
      const downloadUrlData = await api.getFileDownloadUrl(file.id)
      const link = document.createElement('a')
      link.href = downloadUrlData.download_url
      link.download = downloadUrlData.filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      antdMessage.success('开始下载文件')
    } catch (error: any) {
      antdMessage.error(error?.message || '获取下载链接失败')
    }
  }

  const openFinanceCreateModal = () => {
    setEditingFinanceEntry(null)
    financeForm.resetFields()
    financeForm.setFieldsValue({
      entry_type: 'expense',
      date: dayjs(),
    })
    setFinanceModalOpen(true)
  }

  const openFinanceEditModal = (entry: ProjectFinanceEntry) => {
    if (entry.status === 'verified') {
      antdMessage.warning('已核对条目不可编辑')
      return
    }
    setEditingFinanceEntry(entry)
    financeForm.setFieldsValue({
      name: entry.name,
      amount: Math.abs(entry.amount),
      entry_type: entry.entry_type,
      tags: entry.tags,
      note: entry.note || '',
      date: dayjs(entry.date),
    })
    setFinanceModalOpen(true)
  }

  const openTagModal = () => {
    if (!project) return
    projectTagForm.setFieldsValue({
      responsible_tag_id: project.responsible_tag?.id || null,
    })
    setTagModalOpen(true)
  }

  const handleProjectTagSave = async (values: { responsible_tag_id?: string | null }) => {
    if (!project) return
    setTagModalSaving(true)
    try {
      const normalizedTagId =
        values.responsible_tag_id === undefined ? null : values.responsible_tag_id
      const updated = await api.updateProjectResponsibleTag(project.id, {
        responsible_tag_id: normalizedTagId,
      })
      setProject(updated)
      antdMessage.success('负责人已更新')
      setTagModalOpen(false)
      projectTagForm.resetFields()
    } catch (error: any) {
      antdMessage.error(error?.message || '更新负责人失败')
    } finally {
      setTagModalSaving(false)
    }
  }

  const handleProjectRatingChange = async (value: number) => {
    if (!project || !value) return
    setRatingSaving(true)
    try {
      const updated = await api.updateProjectRating(project.id, { rating: value })
      setProject(updated)
      antdMessage.success('项目评分已更新')
    } catch (error: any) {
      const errMsg =
        error?.status === 403 ? '没有权限更新该项目评分' : error?.message || '更新评分失败'
      antdMessage.error(errMsg)
    } finally {
      setRatingSaving(false)
    }
  }

  const handleFinanceSave = async (values: FinanceFormValues) => {
    if (!validProjectId) return
    if (!values.name || !values.entry_type || values.amount === undefined || values.amount === null) {
      antdMessage.warning('请完整填写条目信息')
      return
    }
    if (values.amount === 0) {
      antdMessage.warning('金额不能为 0')
      return
    }

    try {
      const entryType = values.entry_type
      const normalizedAmount =
        entryType === 'income' ? Math.abs(values.amount) : -Math.abs(values.amount)
      const isoDate = (values.date || dayjs()).toISOString()
      const basePayload = {
        name: values.name.trim(),
        amount: normalizedAmount,
        entry_type: entryType,
        tags: values.tags || [],
        note: values.note?.trim() || null,
        date: isoDate,
      }

      if (editingFinanceEntry) {
        const payload: ProjectFinanceEntryUpdateRequest = {
          ...basePayload,
        }
        await api.updateProjectFinanceEntry(editingFinanceEntry.id, payload)
        antdMessage.success('财务条目更新成功')
      } else {
        const payload: ProjectFinanceEntryCreateRequest = {
          project_id: validProjectId,
          ...basePayload,
        }
        await api.createProjectFinanceEntry(payload)
        antdMessage.success('财务条目创建成功')
      }
      setFinanceModalOpen(false)
      setEditingFinanceEntry(null)
      financeForm.resetFields()
      loadProjectFinances()
    } catch (error: any) {
      const errorMsg = editingFinanceEntry ? '更新财务条目失败' : '创建财务条目失败'
      antdMessage.error(error?.message || errorMsg)
    }
  }

  const handleFinanceDelete = async (entry: ProjectFinanceEntry) => {
    if (entry.status === 'verified') {
      antdMessage.warning('已核对条目不可删除')
      return
    }
    try {
      await api.deleteProjectFinanceEntry(entry.id)
      antdMessage.success('财务条目删除成功')
      loadProjectFinances()
    } catch (error: any) {
      antdMessage.error(error?.message || '删除财务条目失败')
    }
  }

  const exportFinanceAsCsv = () => {
    if (financeEntries.length === 0) {
      antdMessage.warning('暂无财务条目可导出')
      return
    }

    const headers = ['名称', '状态', '类型', '金额', '标签', '说明', '日期']
    const formatValue = (value: string | number | null | undefined) => {
      const str = value === null || value === undefined ? '' : String(value)
      if (str.includes('\t') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`
      }
      return str
    }
    const rows = financeEntries.map((entry) => [
      entry.name,
      entry.status === 'verified' ? '已核对' : '未核对',
      entry.entry_type === 'income' ? '收入' : '支出',
      entry.amount.toFixed(2),
      entry.tags.join('|'),
      entry.note || '',
      dayjs(entry.date).format('YYYY-MM-DD'),
    ])

    const csv = [headers, ...rows].map((row) => row.map(formatValue).join('\t')).join('\n')
    const blob = new Blob([csv], { type: 'application/vnd.ms-excel;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${project?.name || '项目'}-财务数据.xls`
    link.click()
    URL.revokeObjectURL(url)
    antdMessage.success('财务数据导出成功')
  }

  const fileColumns = [
    {
      title: '文件名',
      dataIndex: 'filename',
      key: 'filename',
    },
    {
      title: '原始文件名',
      dataIndex: 'original_filename',
      key: 'original_filename',
    },
    {
      title: '文件大小',
      dataIndex: 'file_size',
      key: 'file_size',
      render: (size: number) => {
        if (size < 1024) return `${size} B`
        if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`
        return `${(size / (1024 * 1024)).toFixed(2)} MB`
      },
    },
    {
      title: '标签',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: string[]) => (
        <Space>
          {tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </Space>
      ),
    },
    {
      title: '上传时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text: string) => dayjs(text).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: ProjectFile) => (
        <Space>
          <Button
            type="link"
            icon={<DownloadOutlined />}
            onClick={() => handleFileDownload(record)}
          >
            下载
          </Button>
        </Space>
      ),
    },
  ]

  const linkColumns = [
    {
      title: '链接名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'URL',
      dataIndex: 'url',
      key: 'url',
      ellipsis: true,
      render: (url: string) => (
        <a href={url} target="_blank" rel="noopener noreferrer">
          {url}
        </a>
      ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text: string) => dayjs(text).format('YYYY-MM-DD HH:mm:ss'),
    },
  ]

  const taskColumns = [
    {
      title: '任务标题',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '详情',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'completed' ? 'success' : 'default'}>
          {status === 'completed' ? '已完成' : '未完成'}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text: string) => dayjs(text).format('YYYY-MM-DD HH:mm:ss'),
    },
  ]

  const financeColumns = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={status === 'verified' ? 'success' : 'default'}>
          {status === 'verified' ? '已核对' : '未核对'}
        </Tag>
      ),
    },
    {
      title: '类型',
      dataIndex: 'entry_type',
      key: 'entry_type',
      width: 100,
      render: (type: string) => (
        <Tag color={type === 'income' ? 'green' : 'volcano'}>
          {type === 'income' ? '收入' : '支出'}
        </Tag>
      ),
    },
    {
      title: '金额(元)',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: (amount: number) => amount.toFixed(2),
    },
    {
      title: '标签',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: string[]) =>
        tags?.length ? (
          <Space>
            {tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </Space>
        ) : (
          '-'
        ),
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 140,
      render: (value: string) => dayjs(value).format('YYYY-MM-DD'),
    },
    {
      title: '说明',
      dataIndex: 'note',
      key: 'note',
      ellipsis: true,
      render: (note: string | null) => note || '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      render: (_: any, record: ProjectFinanceEntry) => (
        <Space wrap>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            disabled={record.status === 'verified'}
            onClick={() => openFinanceEditModal(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该条目吗？"
            onConfirm={() => handleFinanceDelete(record)}
            okText="确定"
            cancelText="取消"
            disabled={record.status === 'verified'}
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              disabled={record.status === 'verified'}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const overviewContent = useMemo(() => {
    if (!project?.overview_markdown) {
      return '*暂无概述*'
    }
    return project.overview_markdown
  }, [project])

  if (!validProjectId) {
    return (
      <Card>
        <Space direction="vertical">
          <Title level={4}>未提供项目 ID</Title>
          <Button type="primary" onClick={() => navigate('/projects')}>
            返回我的项目
          </Button>
        </Space>
      </Card>
    )
  }

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Button icon={<ArrowLeftOutlined />} type="link" onClick={() => navigate('/projects')}>
        返回我的项目
      </Button>
      <Card>
        {projectLoading && !project ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Spin />
          </div>
        ) : project ? (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <Title level={4} style={{ marginBottom: 4 }}>
                  {project.name}
                </Title>
                <Paragraph type="secondary" style={{ marginBottom: 0 }}>
                  创建时间：{dayjs(project.created_at).format('YYYY-MM-DD HH:mm')}
                </Paragraph>
              </div>
              <Tag color="blue" style={{ alignSelf: 'flex-start' }}>
                完成度 {project.completion_rate.toFixed(1)}%
              </Tag>
            </div>
            <Space wrap align="center">
              <Text>负责人：</Text>
              {project.responsible_tag ? (
                <Tag color="blue">{project.responsible_tag.label}</Tag>
              ) : (
                <Text type="secondary">未设置</Text>
              )}
              <Button size="small" onClick={openTagModal}>
                设置负责人
              </Button>
            </Space>
            <Space wrap align="center">
              <Text>项目评分：</Text>
              <Rate
                value={project.rating}
                onChange={handleProjectRatingChange}
                allowClear={false}
                disabled={ratingSaving}
              />
            </Space>
            <Tabs
              defaultActiveKey="overview"
              items={[
                {
                  key: 'overview',
                  label: '项目概述',
                  children: (
                    <Card>
                      <div style={{ minHeight: 200 }}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{overviewContent}</ReactMarkdown>
                      </div>
                    </Card>
                  ),
                },
                {
                  key: 'files',
                  label: '项目文件',
                  children: (
                    <Card>
                      <div style={{ marginBottom: 16 }}>
                        <Space wrap>
                          <Input
                            placeholder="按文件名筛选"
                            prefix={<SearchOutlined />}
                            value={filenameFilter}
                            onChange={(e) => setFilenameFilter(e.target.value)}
                            style={{ width: '100%', maxWidth: 200, minWidth: 150 }}
                            allowClear
                          />
                          <Input
                            placeholder="按标签筛选"
                            prefix={<SearchOutlined />}
                            value={tagFilter}
                            onChange={(e) => setTagFilter(e.target.value)}
                            style={{ width: '100%', maxWidth: 200, minWidth: 150 }}
                            allowClear
                          />
                        </Space>
                      </div>
                      <Table
                        columns={fileColumns}
                        dataSource={files}
                        rowKey="id"
                        loading={filesLoading}
                        scroll={{ x: 'max-content' }}
                        pagination={{
                          total: filesTotal,
                          showTotal: (total) => `共 ${total} 条`,
                        }}
                      />
                    </Card>
                  ),
                },
                {
                  key: 'links',
                  label: '项目链接',
                  children: (
                    <Card>
                      <Table
                        columns={linkColumns}
                        dataSource={links}
                        rowKey="id"
                        loading={linksLoading}
                        scroll={{ x: 'max-content' }}
                        pagination={{
                          total: linksTotal,
                          showTotal: (total) => `共 ${total} 条`,
                        }}
                      />
                    </Card>
                  ),
                },
                {
                  key: 'finances',
                  label: '财务管理',
                  children: (
                    <Card>
                      <div
                        style={{
                          marginBottom: 16,
                          display: 'flex',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: 8,
                        }}
                      >
                        <Space wrap>
                          <Select
                            placeholder="按状态筛选"
                            allowClear
                            style={{ width: '100%', maxWidth: 150, minWidth: 120 }}
                            value={financeStatusFilter}
                            onChange={setFinanceStatusFilter}
                          >
                            <Select.Option value="verified">已核对</Select.Option>
                            <Select.Option value="unverified">未核对</Select.Option>
                          </Select>
                          <Select
                            placeholder="按类型筛选"
                            allowClear
                            style={{ width: '100%', maxWidth: 150, minWidth: 120 }}
                            value={financeTypeFilter}
                            onChange={setFinanceTypeFilter}
                          >
                            <Select.Option value="income">收入</Select.Option>
                            <Select.Option value="expense">支出</Select.Option>
                          </Select>
                        </Space>
                        <Space wrap>
                          <Button icon={<FileExcelOutlined />} onClick={exportFinanceAsCsv}>
                            导出 Excel
                          </Button>
                          <Button type="primary" icon={<PlusOutlined />} onClick={openFinanceCreateModal}>
                            新增条目
                          </Button>
                        </Space>
                      </div>
                      <Divider style={{ margin: '12px 0' }} />
                      <Space direction="vertical" style={{ width: '100%', marginBottom: 16 }}>
                        <Text type="secondary">
                          已核对收入合计：{' '}
                          <Text strong type="success">
                            {financeTotalIncome.toFixed(2)} 元
                          </Text>
                        </Text>
                        <Text type="secondary">
                          已核对支出合计：{' '}
                          <Text strong type="danger">
                            {Math.abs(financeTotalExpense).toFixed(2)} 元
                          </Text>
                        </Text>
                        <Text type="secondary">
                          收支余额：{' '}
                          <Text strong type={financeBalance >= 0 ? 'success' : 'danger'}>
                            {financeBalance.toFixed(2)} 元
                          </Text>
                        </Text>
                      </Space>
                      <Table
                        columns={financeColumns}
                        dataSource={financeEntries}
                        rowKey="id"
                        loading={financeLoading}
                        scroll={{ x: 'max-content' }}
                        pagination={{
                          total: financeTotal,
                          showTotal: (total) => `共 ${total} 条`,
                        }}
                      />
                    </Card>
                  ),
                },
                {
                  key: 'tasks',
                  label: '进度管理',
                  children: (
                    <Card>
                      <div style={{ marginBottom: 16 }}>
                        <Text>
                          完成度: <strong>{project.completion_rate.toFixed(1)}%</strong>
                        </Text>
                      </div>
                      <Table
                        columns={taskColumns}
                        dataSource={tasks}
                        rowKey="id"
                        loading={tasksLoading}
                        scroll={{ x: 'max-content' }}
                        pagination={{
                          total: tasksTotal,
                          showTotal: (total) => `共 ${total} 条`,
                        }}
                      />
                    </Card>
                  ),
                },
              ]}
            />
          </Space>
        ) : (
          <Space direction="vertical" size="large" style={{ width: '100%', textAlign: 'center' }}>
            <EyeOutlined style={{ fontSize: 32, color: '#999' }} />
            <Paragraph>未找到该项目，可能已被删除。</Paragraph>
            <Button type="primary" onClick={() => navigate('/projects')}>
              返回我的项目
            </Button>
          </Space>
        )}
      </Card>

      <Modal
        title="设置负责人"
        open={tagModalOpen}
        onCancel={() => {
          setTagModalOpen(false)
          projectTagForm.resetFields()
        }}
        onOk={() => projectTagForm.submit()}
        confirmLoading={tagModalSaving}
        width={480}
      >
        <Form form={projectTagForm} layout="vertical" onFinish={handleProjectTagSave}>
          <Form.Item name="responsible_tag_id" label="负责人">
            <Select
              placeholder="选择标签，清除选择即可移除"
              allowClear
              loading={responsibleTagsLoading}
            >
              {responsibleTags.map((tag) => (
                <Select.Option key={tag.id} value={tag.id}>
                  {tag.label}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Text type="secondary">未选择任何标签时，将移除当前项目的负责人。</Text>
        </Form>
      </Modal>

      <Modal
        title={editingFinanceEntry ? '编辑财务条目' : '新增财务条目'}
        open={financeModalOpen}
        onCancel={() => {
          setFinanceModalOpen(false)
          setEditingFinanceEntry(null)
          financeForm.resetFields()
        }}
        onOk={() => financeForm.submit()}
        okText="保存"
        width="90%"
        style={{ maxWidth: 600 }}
      >
        <Form form={financeForm} layout="vertical" onFinish={handleFinanceSave}>
          <Form.Item
            name="name"
            label="条目名称"
            rules={[{ required: true, message: '请输入条目名称' }]}
          >
            <Input placeholder="例如：服务器支出" />
          </Form.Item>
          <Form.Item
            name="entry_type"
            label="类型"
            rules={[{ required: true, message: '请选择条目类型' }]}
          >
            <Select placeholder="请选择">
              <Select.Option value="income">收入</Select.Option>
              <Select.Option value="expense">支出</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="amount"
            label="金额（元）"
            rules={[{ required: true, message: '请输入金额' }]}
          >
            <InputNumber
              min={0}
              precision={2}
              step={0.01}
              style={{ width: '100%' }}
              placeholder="请输入正数金额，系统自动确定正负"
            />
          </Form.Item>
          <Form.Item name="tags" label="标签">
            <Select mode="tags" placeholder="输入后按回车添加标签" />
          </Form.Item>
          <Form.Item name="note" label="说明">
            <Input.TextArea rows={3} placeholder="可选，补充说明" />
          </Form.Item>
          <Form.Item name="date" label="日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  )
}


