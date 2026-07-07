/*
 * 主页 — 月度概览卡片 + 记录列表 + 记一笔按钮
 */

import { useEffect, useState } from 'react'
import { Card, DatePicker, Row, Col, Statistic, Tabs, Empty, Spin } from 'antd'
import { ArrowUpOutlined, ArrowDownOutlined, WalletOutlined } from '@ant-design/icons'
import RecordList from '../components/RecordList'
import AddRecord from '../components/AddRecord'
import { getRecords, getMonthlySummary } from '../data/database'
import dayjs from 'dayjs'

export default function HomePage() {
  const [month, setMonth] = useState(dayjs().format('YYYY-MM'))
  const [records, setRecords] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0 })
  const [tab, setTab] = useState<string>('all')

  useEffect(() => { loadData() }, [month])

  const loadData = async () => {
    setLoading(true)
    try {
      const [recs, sum] = await Promise.all([getRecords({ month }), getMonthlySummary(month)])
      setRecords(recs)
      setSummary(sum)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const filtered = tab === 'all' ? records : records.filter(r => r.type === tab)

  return (
    <div>
      {/* ===== 月度概览三卡片 ===== */}
      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={8}>
          <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
            <Statistic title="💰 本月收入" value={summary.income} precision={2} prefix="¥"
              valueStyle={{ color: '#51cf66', fontWeight: 700 }}
              suffix={<ArrowUpOutlined style={{ fontSize: 14, color: '#51cf66' }} />} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
            <Statistic title="💸 本月支出" value={summary.expense} precision={2} prefix="¥"
              valueStyle={{ color: '#ff6b6b', fontWeight: 700 }}
              suffix={<ArrowDownOutlined style={{ fontSize: 14, color: '#ff6b6b' }} />} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false} style={{
            borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
            background: summary.balance >= 0
              ? 'linear-gradient(135deg, #e6ffe6 0%, #f6fff6 100%)'
              : 'linear-gradient(135deg, #ffe6e6 0%, #fff6f6 100%)'
          }}>
            <Statistic title="🏦 本月结余" value={summary.balance} precision={2} prefix="¥"
              valueStyle={{ color: summary.balance >= 0 ? '#2f9e44' : '#e03131', fontWeight: 700 }}
              suffix={<WalletOutlined style={{ fontSize: 14 }} />} />
          </Card>
        </Col>
      </Row>

      {/* ===== 记录列表 ===== */}
      <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>📋 收支明细</span>
            <DatePicker picker="month" value={dayjs(month)}
              onChange={d => { if (d) setMonth(d.format('YYYY-MM')) }}
              allowClear={false} style={{ width: 140 }} />
          </div>
        }
      >
        <Tabs activeKey={tab} onChange={setTab}
          items={[
            { key: 'all', label: '全部' },
            { key: 'expense', label: '📉 支出' },
            { key: 'income', label: '📈 收入' }
          ]}
          style={{ marginTop: -8 }}
        />
        <RecordList records={filtered} loading={loading} onRefresh={loadData} />
      </Card>

      {/* 浮动按钮 */}
      <AddRecord onSuccess={loadData} />
    </div>
  )
}
