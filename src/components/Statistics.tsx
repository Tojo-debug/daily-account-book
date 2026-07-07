/*
 * Statistics — 月度汇总 + 支出/收入双饼图
 * 移动端：卡片堆叠、饼图上下排列、数字缩小
 */

import { useEffect, useState } from 'react'
import { Card, Statistic, Spin, Empty, Row, Col } from 'antd'
import { ArrowUpOutlined, ArrowDownOutlined, WalletOutlined } from '@ant-design/icons'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { getCategoryIcon } from '../data/categories'
import { getMonthlySummary, getStatsByCategory } from '../data/database'

const C_E = ['#ff6b6b','#ffa94d','#ffd43b','#ff8787','#da77f2','#748ffc','#20c997','#f06595','#fab005','#7950f2']
const C_I = ['#51cf66','#69db7c','#8ce99a','#b2f2bb','#40c057','#2f9e44']

interface Props { month: string }

export default function Statistics({ month }: Props) {
  const [expenseStats, setExpenseStats] = useState<CategoryStat[]>([])
  const [incomeStats, setIncomeStats] = useState<CategoryStat[]>([])
  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0 })
  const [loading, setLoading] = useState(true)
  const mobile = window.innerWidth < 768

  useEffect(() => { loadAll() }, [month])

  const loadAll = async () => {
    setLoading(true)
    try {
      const [s, e, i] = await Promise.all([
        getMonthlySummary(month),
        getStatsByCategory(month, 'expense'),
        getStatsByCategory(month, 'income')
      ])
      setSummary(s); setExpenseStats(e); setIncomeStats(i)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 80 }}><Spin size="large" /></div>

  const statFontSize = mobile ? 20 : 26

  return (
    <div>
      {/* 月度三卡片 — 手机端上下堆叠 */}
      <Row gutter={[mobile ? 8 : 16, mobile ? 8 : 16]} style={{ marginBottom: mobile ? 16 : 24 }}>
        <Col xs={24} sm={8}>
          <Card bordered={false} bodyStyle={{ padding: mobile ? 14 : 20 }}
            style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            <Statistic title="本月收入" value={summary.income} precision={2} prefix="¥"
              valueStyle={{ color: '#51cf66', fontWeight: 700, fontSize: statFontSize }}
              suffix={<ArrowUpOutlined style={{ fontSize: 18 }} />} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false} bodyStyle={{ padding: mobile ? 14 : 20 }}
            style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            <Statistic title="本月支出" value={summary.expense} precision={2} prefix="¥"
              valueStyle={{ color: '#ff6b6b', fontWeight: 700, fontSize: statFontSize }}
              suffix={<ArrowDownOutlined style={{ fontSize: 18 }} />} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false} bodyStyle={{ padding: mobile ? 14 : 20 }}
            style={{
              borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              background: summary.balance >= 0
                ? 'linear-gradient(135deg, #e6ffe6, #f0fff0)'
                : 'linear-gradient(135deg, #ffe6e6, #fff0f0)'
            }}>
            <Statistic title="本月结余" value={summary.balance} precision={2} prefix="¥"
              valueStyle={{ color: summary.balance >= 0 ? '#2f9e44' : '#e03131', fontWeight: 700, fontSize: statFontSize }}
              suffix={<WalletOutlined style={{ fontSize: 18 }} />} />
          </Card>
        </Col>
      </Row>

      {/* 饼图 — 手机端上下排列，桌面端左右并排 */}
      <Row gutter={[mobile ? 8 : 16, mobile ? 8 : 16]}>
        <Col xs={24} sm={12}>
          <Card title="📉 支出分布" bordered={false} bodyStyle={{ padding: mobile ? 12 : 20 }}
            style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            {expenseStats.length === 0
              ? <Empty description="本月无支出" />
              : <PieBlock data={expenseStats} colors={C_E} type="expense" total={summary.expense} mobile={mobile} />}
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Card title="📈 收入分布" bordered={false} bodyStyle={{ padding: mobile ? 12 : 20 }}
            style={{ borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            {incomeStats.length === 0
              ? <Empty description="本月无收入" />
              : <PieBlock data={incomeStats} colors={C_I} type="income" total={summary.income} mobile={mobile} />}
          </Card>
        </Col>
      </Row>
    </div>
  )
}

/* 单个饼图块 */
function PieBlock({ data, colors, type, total, mobile }:
  { data: CategoryStat[]; colors: string[]; type: RecordType; total: number; mobile: boolean }) {
  const pieData = data.map((d, i) => ({
    name: d.categoryL1, value: d.total,
    icon: getCategoryIcon(d.categoryL1, type), color: colors[i % colors.length]
  }))
  return (
    <div style={{ display: 'flex', flexDirection: mobile ? 'column' : 'row', alignItems: 'center', gap: mobile ? 12 : 16 }}>
      <div style={{ flex: 1, minWidth: mobile ? 200 : 0 }}>
        <ResponsiveContainer width="100%" height={mobile ? 200 : 220}>
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={mobile ? 35 : 45} outerRadius={mobile ? 75 : 90}
              dataKey="value"
              label={mobile ? ({ percent }) => `${(percent * 100).toFixed(0)}%`
                : ({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
              {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
            </Pie>
            <Tooltip formatter={(v: number) => `¥ ${v.toFixed(2)}`} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      {/* 排行列表 */}
      <div style={{ flex: mobile ? undefined : 0.8, minWidth: mobile ? '100%' : 140, maxWidth: mobile ? '100%' : 200 }}>
        {pieData.map((d, i) => (
          <div key={d.name} style={{
            display: 'flex', justifyContent: 'space-between', padding: '4px 0',
            fontSize: mobile ? 11 : 13, borderBottom: '1px solid #f5f5f5'
          }}>
            <span className="text-ellipsis" style={{ maxWidth: mobile ? 140 : 100 }}>
              {d.icon} {d.name}
            </span>
            <span style={{ fontWeight: 600, color: type === 'expense' ? '#ff6b6b' : '#51cf66', whiteSpace: 'nowrap' }}>
              ¥{d.value.toFixed(0)}{' '}
              <span style={{ fontSize: 11, color: '#999' }}>
                {total > 0 ? ((d.value / total) * 100).toFixed(1) : 0}%
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
