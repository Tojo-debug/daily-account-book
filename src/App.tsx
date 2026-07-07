/*
 * App 根组件 — 整个应用的"路由器"
 *
 * 通俗解释：就像商场的导览图，决定用户看到哪个页面。
 * 如果用户没登录 → 强制跳转到登录页面
 * 如果已登录 → 正常显示记账页面
 */

import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Spin } from 'antd'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import StatsPage from './pages/StatsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          {/* 登录和注册页（不需要登录就能看） */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/*
            需要登录才能看的页面
            通俗解释：ProtectedRoute 就像小区门禁，
            没登录（没钥匙）的人会被拦在门外，自动跳转到登录页。
          */}
          <Route path="/*" element={<ProtectedRoute />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  )
}

/*
 * 受保护的页面路由 — 必须登录才能访问
 * 未登录时显示加载动画，然后跳转到登录页
 */
function ProtectedRoute() {
  const { user, loading } = useAuth()

  // 正在检查登录状态时，显示加载动画
  if (loading) {
    return (
      <div style={{
        height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: '#e8f4fd'
      }}>
        <Spin size="large" tip="加载中..." />
      </div>
    )
  }

  // 没登录 → 跳转到登录页
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // 已登录 → 正常显示应用
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/stats" element={<StatsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
