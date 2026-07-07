/*
 * Layout — 应用外壳：顶部导航 + 用户信息
 * 移动端适配：菜单收缩、间距缩小、昵称超长截断
 */

import { useNavigate, useLocation } from 'react-router-dom'
import { Layout as AntLayout, Menu, Dropdown, Button } from 'antd'
import { WalletOutlined, PieChartOutlined, UserOutlined, LogoutOutlined, MenuOutlined } from '@ant-design/icons'
import { useAuth } from '../contexts/AuthContext'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const { Header, Content } = AntLayout

export default function Layout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, signOut } = useAuth()
  const [nickname, setNickname] = useState('')
  const [mobile, setMobile] = useState(window.innerWidth < 768)

  // 监听窗口大小变化，判断是否是手机
  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // 读取昵称
  useEffect(() => {
    if (!user) return
    supabase.from('profiles').select('nickname').eq('id', user.id).single()
      .then(({ data }) => { if (data?.nickname) setNickname(data.nickname) })
  }, [user])

  const navItems = [
    { key: '/', icon: <WalletOutlined />, label: '记账本' },
    { key: '/stats', icon: <PieChartOutlined />, label: '统计' }
  ]

  const handleLogout = async () => { await signOut(); navigate('/login') }

  // 用户下拉菜单
  const displayName = nickname || user?.email?.split('@')[0] || '用户'
  const userMenuItems = [
    { key: 'nickname', label: <span className="text-ellipsis" style={{ maxWidth: 160 }}>👤 {displayName}</span>, disabled: true },
    { type: 'divider' as const },
    { key: 'logout', label: '退出登录', icon: <LogoutOutlined />, danger: true }
  ]

  return (
    <AntLayout style={{ minHeight: '100vh', background: '#e8f4fd' }}>
      <Header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'linear-gradient(135deg, #4a90d9 0%, #7ec8e3 100%)',
        padding: mobile ? '0 12px' : '0 24px',
        height: mobile ? 48 : 56, lineHeight: mobile ? '48px' : '56px',
        boxShadow: '0 2px 12px rgba(74,144,217,0.25)'
      }}>
        {/* 左侧：Logo + 导航 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: mobile ? 12 : 24 }}>
          {/* 新Logo：金币图标 */}
          <span style={{
            fontSize: mobile ? 18 : 20, fontWeight: 800, color: '#fff',
            letterSpacing: 1, whiteSpace: 'nowrap'
          }}>
            💰 天天记账
          </span>
          <Menu
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={navItems}
            onClick={({ key }) => navigate(key)}
            style={{
              background: 'transparent', borderBottom: 'none',
              minWidth: mobile ? 130 : 200, fontSize: mobile ? 13 : 14
            }}
            theme="dark"
            // 手机端收缩菜单项间距
            {...(mobile ? { inlineCollapsed: false } : {})}
          />
        </div>

        {/* 右侧：用户 */}
        <Dropdown menu={{ items: userMenuItems, onClick: ({ key }) => { if (key === 'logout') handleLogout() } }}
          placement="bottomRight">
          <Button type="text" icon={<UserOutlined />}
            style={{ color: '#fff', fontSize: mobile ? 12 : 14, padding: mobile ? '0 8px' : undefined }}>
            <span className="text-ellipsis" style={{ maxWidth: mobile ? 60 : 120 }}>
              {displayName}
            </span>
          </Button>
        </Dropdown>
      </Header>

      <Content style={{ padding: mobile ? '12px' : '24px 32px', maxWidth: 1400, margin: '0 auto', width: '100%' }}>
        {children}
      </Content>
    </AntLayout>
  )
}
