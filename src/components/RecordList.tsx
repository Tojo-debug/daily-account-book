/*
 * RecordList — 收支记录列表（移动端适配）
 * 手机端：列宽度缩小，金额和分类文字防溢出
 */

import { Table, Button, Popconfirm, Empty, Tag, message } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
import { getCategoryIcon } from '../data/categories'
import { deleteRecord } from '../data/database'

interface Props { records: Expense[]; loading: boolean; onRefresh: () => void }

export default function RecordList({ records, loading, onRefresh }: Props) {
  const mobile = window.innerWidth < 768

  const handleDelete = async (id: number) => {
    try { await deleteRecord(id); message.success('已删除'); onRefresh() }
    catch { message.error('删除失败') }
  }

  const columns = [
    {
      title: '类型', dataIndex: 'type', key: 'type', width: mobile ? 55 : 70,
      render: (t: RecordType) => (
        <Tag color={t === 'expense' ? 'error' : 'success'} style={{ borderRadius: 10, margin: 0, fontSize: 12 }}>
          {t === 'expense' ? '支出' : '收入'}
        </Tag>
      )
    },
    {
      title: '分类', key: 'category', width: mobile ? 120 : 160,
      render: (_: any, r: Expense) => (
        <span className="cat-tag" title={`${r.categoryL1} · ${r.categoryL2}`}>
          {getCategoryIcon(r.categoryL1, r.type)} {r.categoryL1} · {r.categoryL2}
        </span>
      )
    },
    {
      title: '金额', dataIndex: 'amount', key: 'amount', width: mobile ? 100 : 130, align: 'right' as const,
      render: (v: number, r: Expense) => (
        <span className="amount-display" style={{
          color: r.type === 'expense' ? '#ff6b6b' : '#51cf66',
          fontSize: mobile ? 13 : 15
        }}>
          {r.type === 'expense' ? '-' : '+'}¥{v.toFixed(2)}
        </span>
      ),
      sorter: (a: Expense, b: Expense) => a.amount - b.amount
    },
    {
      title: '日期', dataIndex: 'date', key: 'date', width: mobile ? 95 : 120,
      defaultSortOrder: 'descend' as const,
      sorter: (a: Expense, b: Expense) => a.date.localeCompare(b.date),
      render: (d: string) => <span style={{ whiteSpace: 'nowrap', fontSize: mobile ? 12 : 14 }}>{d}</span>
    },
    {
      title: '备注', dataIndex: 'note', key: 'note', width: mobile ? 80 : undefined,
      render: (n: string) => (
        <span className="text-ellipsis" style={{
          maxWidth: mobile ? 60 : 150, display: 'inline-block',
          color: n ? '#555' : '#ccc', fontSize: mobile ? 12 : 14
        }}>
          {n || '—'}
        </span>
      )
    },
    {
      title: '', key: 'action', width: 50, align: 'center' as const,
      render: (_: any, r: Expense) => (
        <Popconfirm title="确定删除？" onConfirm={() => handleDelete(r.id)} okText="确定" cancelText="取消">
          <Button type="text" danger size="small" icon={<DeleteOutlined />} />
        </Popconfirm>
      )
    }
  ]

  if (!loading && records.length === 0) {
    return <div style={{ textAlign: 'center', padding: mobile ? 40 : 60 }}>
      <Empty description="暂无记录" />
      <p style={{ color: '#999', fontSize: 13 }}>点击右下角按钮开始记账</p>
    </div>
  }

  return (
    <Table dataSource={records} columns={columns} rowKey="id" loading={loading}
      pagination={{ pageSize: mobile ? 15 : 20, showSizeChanger: false, showTotal: t => `共 ${t} 条` }}
      size={mobile ? 'small' : 'middle'} showSorterTooltip={false} />
  )
}
