/*
 * Statistics — 统计面板：月度汇总卡片 + 饼图 + 排行
 */

import { useEffect, useState } from 'react'
import { Card, Statistic, Spin, Empty, Row, Col } from 'antd'
import { ArrowUpOutlined, ArrowDownOutlined, WalletOutlined } from '@ant-design/icons'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { getCategoryIcon } from '../data/categories'
import { getMonthlySummary, getStatsByCategory } from '../data/database'

const COLORS_E = ['#ff6b6b', '#ffa94d', '#ffd43b', '#ff8787', '#da77f2', '#748ffc', '#20c997', '#f06595', '#fab005', '#7950f2']
const COLORS_I = ['#51cf66', '#69db7c', '#8ce99a', '#b2f2bb', '#40c057', '#2f9e44']

interface Props { month: string }

export default function Statistics({ month }: Props) {
  const [expenseStats, setExpenseStats] = useState<CategoryStat[]>([])
  const [incomeStats, setIncomeStats] = useState<CategoryStat[]>([])
  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadAll() }, [month])

  const loadAll = async () => {
    setLoading(true)
    try {
      const [s, e, i] = await Promise.all([
        getMonthlySummary(month),
        getStatsByCategory(month, 'expense'),
        getStatsByCategory(month, 'income')
      ])
      setSummary(s)
      setExpenseStats(e)
      setIncomeStats(i)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 80 }}><Spin size="large" /></div>

  return (
    <div>
      {/* ===== 月度汇总三卡片 ===== */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            <Statistic title="本月收入" value={summary.income} precision={2} prefix="¥"
              valueStyle={{ color: '#51cf66', fontWeight: 700, fontSize: 26 }}
              suffix={<ArrowUpOutlined style={{ fontSize: 18 }} />} />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            <Statistic title="本月支出" value={summary.expense} precision={2} prefix="¥"
              valueStyle={{ color: '#ff6b6b', fontWeight: 700, fontSize: 26 }}
              suffix={<ArrowDownOutlined style={{ fontSize: 18 }} />} />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false} style={{
            borderRadius: 16,
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            background: summary.balance >= 0
              ? 'linear-gradient(135deg, #e6ffe6, #f0fff0)'
              : 'linear-gradient(135deg, #ffe6e6, #fff0f0)'
          }}>
            <Statistic title="本月结余" value={summary.balance} precision={2} prefix="¥"
              valueStyle={{ color: summary.balance >= 0 ? '#2f9e44' : '#e03131', fontWeight: 700, fontSize: 26 }}
              suffix={<WalletOutlined style={{ fontSize: 18 }} />} />
          </Card>
        </Col>
      </Row>

      {/* ===== 饼图双栏 ===== */}
      <Row gutter={16}>
        <Col span={12}>
          <Card title="📉 支出分布" bordered={false} style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            {expenseStats.length === 0 ? <Empty description="本月无支出" /> : <PieBlock data={expenseStats} colors={COLORS_E} type="expense" total={summary.expense} />}
          </Card>
        </Col>
        <Col span={12}>
          <Card title="📈 收入分布" bordered={false} style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            {incomeStats.length === 0 ? <Empty description="本月无收入" /> : <PieBlock data={incomeStats} colors={COLORS_I} type="income" total={summary.income} />}
          </Card>
        </Col>
      </Row>
    </div>
  )
}

/* 饼图 + 排行的小组件 */
function PieBlock({ data, colors, type, total }: { data: CategoryStat[]; colors: string[]; type: RecordType; total: number }) {
  const pieData = data.map((d, i) => ({
    name: d.categoryL1, value: d.total, icon: getCategoryIcon(d.categoryL1, type), color: colors[i % colors.length]
  }))
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ flex: 1 }}>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={90} dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
              {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
            </Pie>
            <Tooltip formatter={(v: number) => `¥ ${v.toFixed(2)}`} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div style={{ flex: 0.8, minWidth: 160 }}>
        {pieData.map((d, i) => (
          <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 13, borderBottom: '1px solid #f5f5f5' }}>
            <span>{d.icon} {d.name}</span>
            <span style={{ fontWeight: 600, color: type === 'expense' ? '#ff6b6b' : '#51cf66' }}>
              ¥{d.value.toFixed(0)} <span style={{ fontSize: 11, color: '#999' }}>{total > 0 ? ((d.value / total) * 100).toFixed(1) : 0}%</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
