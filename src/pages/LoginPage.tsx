/*
 * 登录页面
 * 通俗解释：就像你家门锁，输对密码才能进去看账单。
 * 没账号的话点击底部链接去注册。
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

  const handleLogin = async (values: { email: string; password: string }) => {
    setLoading(true)
    const { error } = await signIn(values.email, values.password)
    if (error) {
      message.error(error)
    } else {
      message.success('登录成功！')
      navigate('/') // 跳到主页
    }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #4a90d9 0%, #7ec8e3 50%, #e8f4fd 100%)'
    }}>
      <Card
        bordered={false}
        style={{
          width: 420, borderRadius: 20,
          boxShadow: '0 8px 40px rgba(74,144,217,0.2)'
        }}
      >
        {/* Logo 区 */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16, margin: '0 auto 16px',
            background: 'linear-gradient(135deg, #4a90d9, #7ec8e3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 32, color: '#fff'
          }}>🐴</div>
          <Title level={2} style={{ margin: 0 }}>天天记账</Title>
          <Text type="secondary">记录每一笔，看清钱去哪了</Text>
        </div>

        {/* 登录表单 */}
        <Form onFinish={handleLogin} layout="vertical" size="large">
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
              block style={{ height: 44, borderRadius: 10, fontSize: 16 }}>
              登 录
            </Button>
          </Form.Item>
        </Form>

        {/* 注册入口 */}
        <div style={{ textAlign: 'center' }}>
          <Text type="secondary">还没有账号？</Text>{' '}
          <Link to="/register">立即注册</Link>
        </div>

        {/* 提示 */}
        <div style={{
          marginTop: 20, padding: 12, borderRadius: 10,
          background: '#f0f7ff', textAlign: 'center'
        }}>
          <Text style={{ fontSize: 12, color: '#7eb8da' }}>
            💡 注册即享云端记账，换设备也能查看账单
          </Text>
        </div>
      </Card>
    </div>
  )
}
