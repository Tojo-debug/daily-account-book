/*
 * RecordList — 收支记录列表
 * 差异化显示：支出红色，收入绿色
 */

import { Table, Button, Popconfirm, Empty, Tag, message } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
import { getCategoryIcon } from '../data/categories'
import { deleteRecord } from '../data/database'

interface Props {
  records: Expense[]
  loading: boolean
  onRefresh: () => void
}

export default function RecordList({ records, loading, onRefresh }: Props) {

  const handleDelete = async (id: number) => {
    try { await deleteRecord(id); message.success('已删除'); onRefresh() }
    catch { message.error('删除失败') }
  }

  const columns = [
    {
      title: '类型', dataIndex: 'type', key: 'type', width: 70,
      render: (t: RecordType) => (
        <Tag color={t === 'expense' ? 'error' : 'success'} style={{ borderRadius: 10 }}>
          {t === 'expense' ? '支出' : '收入'}
        </Tag>
      )
    },
    {
      title: '分类', key: 'category', width: 160,
      render: (_: any, r: Expense) => (
        <span>
          <span style={{ marginRight: 4 }}>{getCategoryIcon(r.categoryL1, r.type)}</span>
          <span style={{ fontSize: 13, color: '#5b8cce', background: '#e6f4ff', padding: '2px 8px', borderRadius: 10 }}>
            {r.categoryL1} · {r.categoryL2}
          </span>
        </span>
      )
    },
    {
      title: '金额', dataIndex: 'amount', key: 'amount', width: 130, align: 'right' as const,
      render: (v: number, r: Expense) => (
        <span style={{
          fontWeight: 700, fontSize: 15,
          color: r.type === 'expense' ? '#ff6b6b' : '#51cf66'
        }}>
          {r.type === 'expense' ? '-' : '+'} ¥ {v.toFixed(2)}
        </span>
      ),
      sorter: (a: Expense, b: Expense) => a.amount - b.amount
    },
    {
      title: '日期', dataIndex: 'date', key: 'date', width: 120,
      defaultSortOrder: 'descend' as const,
      sorter: (a: Expense, b: Expense) => a.date.localeCompare(b.date)
    },
    {
      title: '备注', dataIndex: 'note', key: 'note',
      render: (n: string) => <span style={{ color: n ? '#555' : '#ccc' }}>{n || '—'}</span>
    },
    {
      title: '', key: 'action', width: 60, align: 'center' as const,
      render: (_: any, r: Expense) => (
        <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.id)} okText="确定" cancelText="取消">
          <Button type="text" danger size="small" icon={<DeleteOutlined />} />
        </Popconfirm>
      )
    }
  ]

  if (!loading && records.length === 0) {
    return <div style={{ textAlign: 'center', padding: 60 }}>
      <Empty description="暂无记录" />
      <p style={{ color: '#999' }}>点击右下角按钮开始记账吧</p>
    </div>
  }

  return (
    <Table dataSource={records} columns={columns} rowKey="id" loading={loading}
      pagination={{ pageSize: 20, showSizeChanger: false, showTotal: t => `共 ${t} 条` }}
      size="middle" showSorterTooltip={false} />
  )
}
