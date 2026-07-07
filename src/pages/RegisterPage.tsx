/*
 * 注册页面
 * 通俗解释：在这里填写邮箱、密码、昵称，注册一个新账号。
 * 注册成功后自动登录，直接进入记账页面。
 */

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Card, Form, Input, Button, message, Typography } from 'antd'
import { MailOutlined, LockOutlined, UserOutlined } from '@ant-design/icons'
import { useAuth } from '../contexts/AuthContext'

const { Title, Text } = Typography

export default function RegisterPage() {
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const handleRegister = async (values: { email: string; password: string; nickname: string }) => {
    // 密码二次确认
    if (values.password !== values.confirmPassword) {
      message.error('两次输入的密码不一致')
      return
    }

    setLoading(true)
    const { error } = await signUp(values.email, values.password, values.nickname)
    if (error) {
      message.error(error)
    } else {
      message.success('注册成功！已自动登录')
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
          <Title level={2} style={{ margin: 0 }}>创建账号</Title>
          <Text type="secondary">加入天天记账，开始管理你的财务</Text>
        </div>

        {/* 注册表单 */}
        <Form onFinish={handleRegister} layout="vertical" size="large">
          <Form.Item name="nickname" rules={[
            { required: true, message: '请输入昵称' },
            { min: 2, max: 12, message: '昵称2-12个字' }
          ]}>
            <Input prefix={<UserOutlined />} placeholder="请输入昵称（2-12个字）" />
          </Form.Item>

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
            <Input.Password prefix={<LockOutlined />} placeholder="请输入密码（至少6位）" />
          </Form.Item>

          <Form.Item name="confirmPassword" rules={[
            { required: true, message: '请再次输入密码' }
          ]}>
            <Input.Password prefix={<LockOutlined />} placeholder="请再次输入密码" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 12 }}>
            <Button type="primary" htmlType="submit" loading={loading}
              block style={{ height: 44, borderRadius: 10, fontSize: 16 }}>
              注 册
            </Button>
          </Form.Item>
        </Form>

        {/* 登录入口 */}
        <div style={{ textAlign: 'center' }}>
          <Text type="secondary">已有账号？</Text>{' '}
          <Link to="/login">去登录</Link>
        </div>

        <div style={{
          marginTop: 20, padding: 12, borderRadius: 10,
          background: '#f0f7ff', textAlign: 'center'
        }}>
          <Text style={{ fontSize: 12, color: '#7eb8da' }}>
            📧 建议使用真实邮箱（忘记密码时需要）
          </Text>
        </div>
      </Card>
    </div>
  )
}
