/*
 * Layout — 应用外壳：顶部导航 + 用户信息 + 退出按钮
 */

import { useNavigate, useLocation } from 'react-router-dom'
import { Layout as AntLayout, Menu, Dropdown, Button, Space, Typography } from 'antd'
import { WalletOutlined, PieChartOutlined, UserOutlined, LogoutOutlined } from '@ant-design/icons'
import { useAuth } from '../contexts/AuthContext'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const { Header, Content } = AntLayout
const { Text } = Typography

export default function Layout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, signOut } = useAuth()
  const [nickname, setNickname] = useState('')

  // 从 profiles 表读取当前用户的昵称
  useEffect(() => {
    if (!user) return
    supabase.from('profiles').select('nickname').eq('id', user.id).single()
      .then(({ data }) => { if (data?.nickname) setNickname(data.nickname) })
  }, [user])

  const items = [
    { key: '/', icon: <WalletOutlined />, label: '记账本' },
    { key: '/stats', icon: <PieChartOutlined />, label: '统计' }
  ]

  // 退出登录
  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  // 用户下拉菜单
  const userMenuItems = [
    { key: 'nickname', label: <span>👤 {nickname || user?.email || '用户'}</span>, disabled: true },
    { type: 'divider' as const },
    { key: 'logout', label: '退出登录', icon: <LogoutOutlined />, danger: true }
  ]

  return (
    <AntLayout style={{ minHeight: '100vh', background: '#e8f4fd' }}>
      {/* 顶部导航栏 */}
      <Header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'linear-gradient(135deg, #4a90d9 0%, #7ec8e3 100%)',
        padding: '0 32px', height: 56, lineHeight: '56px',
        boxShadow: '0 2px 12px rgba(74,144,217,0.25)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <span style={{ fontSize: 20, fontWeight: 800, color: '#fff', letterSpacing: 2 }}>🐴 天天记账</span>
          <Menu
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={items}
            onClick={({ key }) => navigate(key)}
            style={{ background: 'transparent', borderBottom: 'none', minWidth: 200 }}
            theme="dark"
          />
        </div>

        {/* 右侧：用户信息 + 退出 */}
        <Dropdown menu={{
          items: userMenuItems,
          onClick: ({ key }) => { if (key === 'logout') handleLogout() }
        }} placement="bottomRight">
          <Button
            type="text"
            icon={<UserOutlined />}
            style={{ color: '#fff', fontSize: 14 }}
          >
            {nickname || user?.email?.split('@')[0] || '用户'}
          </Button>
        </Dropdown>
      </Header>

      {/* 主体内容 */}
      <Content style={{ padding: '24px 32px', maxWidth: 1400, margin: '0 auto', width: '100%' }}>
        {children}
      </Content>
    </AntLayout>
  )
}
