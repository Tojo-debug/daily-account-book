/*
 * 登录页面 — 移动端 + 桌面端双适配
 */

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Card, Form, Input, Button, message, Typography } from 'antd'
import { MailOutlined, LockOutlined } from '@ant-design/icons'
import { useAuth } from '../contexts/AuthContext'

const { Title, Text } = Typography

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const isMobile = window.innerWidth < 768

  const handleLogin = async (values: { email: string; password: string }) => {
    setLoading(true)
    const { error } = await signIn(values.email, values.password)
    if (error) { message.error(error) }
    else { message.success('登录成功！'); navigate('/') }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #4a90d9 0%, #7ec8e3 50%, #e8f4fd 100%)',
      padding: isMobile ? 16 : 32
    }}>
      <Card bordered={false}
        style={{
          width: isMobile ? '100%' : 420, maxWidth: 420,
          borderRadius: 20,
          boxShadow: '0 8px 40px rgba(74,144,217,0.2)'
        }}
        bodyStyle={{ padding: isMobile ? 20 : 32 }}
      >
        {/* Logo 区 — 💰 金币图标 */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 72, height: 72, borderRadius: 20,
            margin: '0 auto 16px',
            background: 'linear-gradient(135deg, #f0c040 0%, #e8a820 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 36, boxShadow: '0 4px 16px rgba(240,192,64,0.4)'
          }}>💰</div>
          <Title level={2} style={{ margin: 0, fontSize: isMobile ? 22 : 28 }}>天天记账</Title>
          <Text type="secondary" style={{ fontSize: isMobile ? 13 : 14 }}>记录每一笔，看清钱去哪了</Text>
        </div>

        {/* 登录表单 */}
        <Form onFinish={handleLogin} layout="vertical" size={isMobile ? 'middle' : 'large'}>
          <Form.Item name="email" rules={[
            { required: true, message: '请输入邮箱' },
            { type: 'email', message: '邮箱格式不对' }
          ]}>
            <Input prefix={<MailOutlined />} placeholder="请输入邮箱" />
          </Form.Item>

          <Form.Item name="password" rules={[
            { required: true, message: '请输入密码' },
            { min: 6, message: '密码至少6位' }
          ]}>
            <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 12 }}>
            <Button type="primary" htmlType="submit" loading={loading}
              block style={{ height: isMobile ? 40 : 44, borderRadius: 10, fontSize: 15 }}>
              登 录
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center' }}>
          <Text type="secondary" style={{ fontSize: isMobile ? 13 : 14 }}>还没有账号？</Text>{' '}
          <Link to="/register">立即注册</Link>
        </div>

        <div style={{
          marginTop: 20, padding: 12, borderRadius: 10,
          background: '#f0f7ff', textAlign: 'center'
        }}>
          <Text style={{ fontSize: 12, color: '#7eb8da' }}>
            ☁️ 云端记账，换设备也能查看账单
          </Text>
        </div>
      </Card>
    </div>
  )
}
