/*
 * 分类选择器 — 2级联动（支持支出/收入切换）
 */

import { Select, Space } from 'antd'
import { getCategories } from '../data/categories'

interface Props {
  type: RecordType
  value?: { categoryL1: string; categoryL2: string }
  onChange?: (val: { categoryL1: string; categoryL2: string }) => void
}

export default function CategoryPicker({ type, value, onChange }: Props) {
  const cats = getCategories(type)
  const selectedL1 = value?.categoryL1 || ''
  const l2Options = selectedL1
    ? cats.find(c => c.name === selectedL1)?.children.map(i => ({ value: i.name, label: i.name })) || []
    : []

  const handleL1 = (l1: string) => {
    const group = cats.find(c => c.name === l1)
    onChange?.({ categoryL1: l1, categoryL2: group?.children[0]?.name || '' })
  }

  return (
    <Space>
      <Select placeholder="大类" value={selectedL1 || undefined} onChange={handleL1} style={{ width: 140 }}
        options={cats.map(c => ({ value: c.name, label: `${c.icon} ${c.name}` }))} />
      <Select placeholder="小类" value={value?.categoryL2 || undefined}
        onChange={l2 => onChange?.({ categoryL1: selectedL1, categoryL2: l2 })}
        style={{ width: 140 }} options={l2Options} disabled={!selectedL1} />
    </Space>
  )
}
