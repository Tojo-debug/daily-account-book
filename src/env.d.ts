/// <reference types="vite/client" />

/* 记录类型：支出或收入 */
type RecordType = 'expense' | 'income'

/* 一笔收支记录 */
interface Expense {
  id: number
  amount: number
  type: RecordType
  categoryL1: string
  categoryL2: string
  date: string
  note: string
  createdAt: string
}

/* 分类统计数据 */
interface CategoryStat {
  categoryL1: string
  total: number
  count: number
}
