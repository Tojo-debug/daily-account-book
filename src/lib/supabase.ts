/*
 * Supabase 客户端 — 连接云端数据库的"电话线"
 *
 * 通俗解释：这个文件创建了一条和 Supabase 云数据库的"专线"。
 * 整个应用都通过这个专线来存取数据。
 * 就像你打电话给银行客服——拨通之后，所有操作都通过这条线。
 */

import { createClient } from '@supabase/supabase-js'

// 从环境变量读取连接信息（在 .env 文件里配置）
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

// 检查配置是否完整（如果没配置就提醒）
if (!supabaseUrl || !supabaseAnonKey || supabaseUrl === 'https://your-project-id.supabase.co') {
  console.warn('⚠️ Supabase 还没配置！请复制 .env.example 为 .env 并填入你的 Supabase 项目信息。')
}

// 创建 Supabase 客户端实例（整个应用共用这一个）
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
