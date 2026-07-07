/*
 * 统计页 — 移动端适配
 */

import { useState } from 'react'
import { DatePicker, Typography } from 'antd'
import Statistics from '../components/Statistics'
import dayjs from 'dayjs'

const { Title } = Typography

export default function StatsPage() {
  const [month, setMonth] = useState(dayjs().format('YYYY-MM'))
  const mobile = window.innerWidth < 768

  return (
    <div>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: mobile ? 12 : 20, flexWrap: 'wrap', gap: 8
      }}>
        <Title level={mobile ? 5 : 4} style={{ margin: 0 }}>📊 收支统计</Title>
        <DatePicker picker="month" value={dayjs(month)}
          onChange={d => { if (d) setMonth(d.format('YYYY-MM')) }}
          allowClear={false} style={{ width: mobile ? 130 : 150 }}
          size={mobile ? 'small' : 'middle'} />
      </div>
      <Statistics month={month} />
    </div>
  )
}
