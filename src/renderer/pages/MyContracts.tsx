import { useEffect, useState } from 'react'
import { App as AntApp, Card, Table, Typography, Button, Modal, Space, Tag, Switch } from 'antd'
import type { Contract, ContractListResponse } from '@/types/api'
import * as api from '@/services/api'
import dayjs from 'dayjs'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const { Title, Paragraph } = Typography

export default function MyContracts() {
  const { message } = AntApp.useApp()
  const [loading, setLoading] = useState(false)
  const [contracts, setContracts] = useState<Contract[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [viewing, setViewing] = useState<Contract | null>(null)
  const [signStatusSaving, setSignStatusSaving] = useState<Record<string, boolean>>({})

  const loadContracts = async () => {
    setLoading(true)
    try {
      const data: ContractListResponse = await api.getMyContracts({
        skip: (page - 1) * pageSize,
        limit: pageSize,
      })
      setContracts(data.items)
      setTotal(data.total)
    } catch (error: any) {
      let errorMsg = '加载合同列表失败'
      if (error?.message) {
        errorMsg = error.message
      } else if (error?.status === 401) {
        errorMsg = '登录已过期，请重新登录'
      }
      message.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadContracts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize])

  const handleSignStatusChange = async (record: Contract, checked: boolean) => {
    setSignStatusSaving((prev) => ({ ...prev, [record.id]: true }))
    try {
      await api.updateContractSignStatus(record.id, checked)
      message.success(checked ? '合同已标记为已签署' : '合同已标记为待签署')
      loadContracts()
    } catch (error: any) {
      let errorMsg = '更新签署状态失败'
      if (error?.message) {
        errorMsg = error.message
      } else if (error?.status === 401) {
        errorMsg = '登录已过期，请重新登录'
      } else if (error?.status === 403) {
        errorMsg = '无权更新此合同的签署状态'
      } else if (error?.status === 404) {
        errorMsg = '合同不存在'
      }
      message.error(errorMsg)
    } finally {
      setSignStatusSaving((prev) => ({ ...prev, [record.id]: false }))
    }
  }

  const columns: any[] = [
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
    },
    {
      title: '签署状态',
      dataIndex: 'is_signed',
      key: 'is_signed',
      width: 120,
      render: (isSigned: boolean, record: Contract) => (
        <Tag color={isSigned ? 'green' : 'orange'}>
          {isSigned ? '已签署' : '待签署'}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      render: (_: any, record: Contract) => (
        <Space>
          <Switch
            checked={record.is_signed}
            checkedChildren="已签署"
            unCheckedChildren="待签署"
            loading={signStatusSaving[record.id]}
            onChange={(checked) => handleSignStatusChange(record, checked)}
          />
          <Button type="link" onClick={() => setViewing(record)}>
            查看
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <Title level={4}>我的合同</Title>
              <Paragraph type="secondary" style={{ marginBottom: 0 }}>
                查看与本账号关联的合同内容，可以切换合同的签署状态。合同内容为只读，若需修改请联系管理员。
              </Paragraph>
            </div>
          <Table
            rowKey="id"
            loading={loading}
            dataSource={contracts}
            columns={columns}
            pagination={{
              current: page,
              pageSize,
              total,
              showSizeChanger: true,
              onChange: (p, ps) => {
                setPage(p)
                setPageSize(ps)
              },
            }}
          />
          </Space>
        </Card>
      </Space>

      <Modal
        open={!!viewing}
        title={viewing?.title || '合同详情'}
        footer={null}
        width={800}
        onCancel={() => setViewing(null)}
        destroyOnClose
      >
        {viewing && (
          <div>
            <Paragraph type="secondary">
              创建时间：{dayjs(viewing.created_at).format('YYYY-MM-DD HH:mm')}
            </Paragraph>
            <Card size="small" style={{ marginTop: 8 }}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {viewing.content_markdown}
              </ReactMarkdown>
            </Card>
          </div>
        )}
      </Modal>
    </>
  )
}
