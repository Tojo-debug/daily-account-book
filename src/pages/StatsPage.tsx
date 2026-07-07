/*
 * 统计页 — 月度汇总 + 支出/收入双饼图
 */

import { useState } from 'react'
import { DatePicker, Typography, Card } from 'antd'
import Statistics from '../components/Statistics'
import dayjs from 'dayjs'

const { Title } = Typography

export default function StatsPage() {
  const [month, setMonth] = useState(dayjs().format('YYYY-MM'))

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <Title level={4} style={{ margin: 0 }}>📊 收支统计</Title>
        <DatePicker picker="month" value={dayjs(month)}
          onChange={d => { if (d) setMonth(d.format('YYYY-MM')) }}
          allowClear={false} style={{ width: 150 }} />
      </div>
      <Statistics month={month} />
    </div>
  )
}
