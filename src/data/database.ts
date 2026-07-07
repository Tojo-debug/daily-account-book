/*
 * 数据库操作模块 — Supabase 云端数据库
 *
 * 通俗解释：所有记账数据都保存在 Supabase 云端，不存浏览器本地。
 * 好处：
 * 1. 换电脑/换手机，登录同一个账号就能看到所有历史账单
 * 2. 数据不会丢（浏览器清缓存也不怕）
 * 3. 多人各自记账互不影响（通过 user_id 隔离）
 *
 * Supabase 的 RLS（行级安全）策略保证：
 * 张三只能看到张三的记录，看不到李四的。
 * 即使有人恶意修改前端代码，也无法越权访问别人的数据。
 */

import { supabase } from '../lib/supabase'

// ====== 获取当前登录用户 ======
// 所有数据库操作都用这个函数获取当前用户ID
function getUserId(): string {
  const { data } = supabase.auth.getSession() // 等异步，这里先用同步取缓存
  // 注意：Supabase 的 getSession 实际上是同步的（读本地缓存）
  return '' // 实际调用在下面每个函数里动态获取
}

// ====== 查询记录 ======
// filter.month: "2024-07" 只查7月
// filter.type: "expense" 只要支出 / "income" 只要收入

export async function getRecords(filter?: { month?: string; type?: RecordType }): Promise<Expense[]> {
  // 获取当前登录用户
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return [] // 未登录返回空

  // 开始构建查询
  let query = supabase
    .from('records')
    .select('*')
    .eq('user_id', session.user.id) // ← 只查当前用户的记录（数据隔离关键）
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })

  // 加月份筛选
  if (filter?.month) {
    // month 格式 "2024-07"，计算该月第一天和最后一天
    const start = `${filter.month}-01`
    const [y, m] = filter.month.split('-')
    const lastDay = new Date(Number(y), Number(m), 0).getDate() // 该月最后一天
    const end = `${filter.month}-${String(lastDay).padStart(2, '0')}`
    query = query.gte('date', start).lte('date', end)
  }

  // 加类型筛选
  if (filter?.type) {
    query = query.eq('type', filter.type)
  }

  const { data, error } = await query
  if (error) { console.error('查询失败：', error); return [] }

  // 把 Supabase 返回的字段名转成前端用的格式（统一驼峰）
  return (data || []).map((row: any) => ({
    id: row.id,
    amount: Number(row.amount),
    type: row.type as RecordType,
    categoryL1: row.category_l1,
    categoryL2: row.category_l2,
    date: row.date,
    note: row.note || '',
    createdAt: row.created_at
  }))
}

// ====== 添加一条记录 ======
export async function addRecord(data: {
  amount: number; type: RecordType; categoryL1: string; categoryL2: string
  date: string; note: string
}): Promise<Expense | null> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return null

  const { data: result, error } = await supabase
    .from('records')
    .insert({
      user_id: session.user.id, // ← 标记这条记录属于谁
      amount: data.amount,
      type: data.type,
      category_l1: data.categoryL1,
      category_l2: data.categoryL2,
      date: data.date,
      note: data.note || ''
    })
    .select()
    .single()

  if (error) { console.error('添加失败：', error); throw new Error(error.message) }

  return {
    id: result.id,
    amount: Number(result.amount),
    type: result.type as RecordType,
    categoryL1: result.category_l1,
    categoryL2: result.category_l2,
    date: result.date,
    note: result.note || '',
    createdAt: result.created_at
  }
}

// ====== 删除一条记录 ======
export async function deleteRecord(id: number): Promise<void> {
  const { error } = await supabase.from('records').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// ====== 按分类统计（用于饼图） ======
export async function getStatsByCategory(month?: string, type?: RecordType): Promise<CategoryStat[]> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return []

  // Supabase 不支持 GROUP BY 的 RPC，所以先取出所有数据，
  // 在前端做聚合运算（数据量不大，性能没问题）
  const records = await getRecords({ month, type })
  const map = new Map<string, { total: number; count: number }>()

  for (const r of records) {
    const existing = map.get(r.categoryL1) || { total: 0, count: 0 }
    existing.total += r.amount
    existing.count += 1
    map.set(r.categoryL1, existing)
  }

  return Array.from(map.entries())
    .map(([categoryL1, v]) => ({
      categoryL1,
      total: Math.round(v.total * 100) / 100,
      count: v.count
    }))
    .sort((a, b) => b.total - a.total)
}

// ====== 月度汇总（收入、支出、结余） ======
export async function getMonthlySummary(month: string): Promise<{ income: number; expense: number; balance: number }> {
  const records = await getRecords({ month })
  let income = 0, expense = 0
  for (const r of records) {
    if (r.type === 'income') income += r.amount
    else expense += r.amount
  }
  return {
    income: Math.round(income * 100) / 100,
    expense: Math.round(expense * 100) / 100,
    balance: Math.round((income - expense) * 100) / 100
  }
}
