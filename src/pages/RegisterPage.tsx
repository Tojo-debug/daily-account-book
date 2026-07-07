/*
 * 注册页面 — 邮箱验证引导 + 移动端适配
 */

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Card, Form, Input, Button, message, Typography, Alert, Modal, Result } from 'antd'
import { MailOutlined, LockOutlined, UserOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useAuth } from '../contexts/AuthContext'

const { Title, Text } = Typography

export default function RegisterPage() {
  const [loading, setLoading] = useState(false)
  const [showVerifyTip, setShowVerifyTip] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState('')
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const isMobile = window.innerWidth < 768

  const handleRegister = async (values: {
    email: string; password: string; confirmPassword: string; nickname: string
  }) => {
    if (values.password !== values.confirmPassword) {
      message.error('两次输入的密码不一致'); return
    }

    setLoading(true)
    const { error } = await signUp(values.email, values.password, values.nickname)
    setLoading(false)

    if (error) {
      message.error(error)
    } else {
      // 注册成功 → 显示邮箱验证提示
      setRegisteredEmail(values.email)
      setShowVerifyTip(true)
    }
  }

  // 用户关闭验证提示 → 跳转登录页
  const handleGoLogin = () => {
    setShowVerifyTip(false)
    navigate('/login')
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #4a90d9 0%, #7ec8e3 50%, #e8f4fd 100%)',
      padding: isMobile ? 16 : 32
    }}>
      {/* ===== 注册成功后的验证提醒弹窗 ===== */}
      <Modal
        open={showVerifyTip}
        onCancel={handleGoLogin}
        onOk={handleGoLogin}
        okText="去登录"
        cancelText="稍后"
        centered
        width={isMobile ? '92%' : 420}
      >
        <Result
          icon={<CheckCircleOutlined style={{ color: '#51cf66' }} />}
          title="注册成功！"
          subTitle={
            <div style={{ textAlign: 'left' }}>
              <Alert
                type="warning"
                showIcon
                message="请前往邮箱完成验证"
                description={
                  <div style={{ fontSize: 13 }}>
                    <p>📧 我们已向 <strong>{registeredEmail}</strong> 发送了一封验证邮件。</p>
                    <p>📬 请打开邮箱，点击邮件里的 <strong>"Confirm your email"</strong> 按钮。</p>
                    <p>💡 验证完成后，返回此页面登录即可开始记账。</p>
                    <p style={{ color: '#999', marginTop: 8 }}>
                      （如果没收到，请检查垃圾邮件箱）
                    </p>
                  </div>
                }
                style={{ marginTop: 12 }}
              />
            </div>
          }
        />
      </Modal>

      {/* ===== 注册表单 ===== */}
      <Card bordered={false}
        style={{
          width: isMobile ? '100%' : 420, maxWidth: 420,
          borderRadius: 20, boxShadow: '0 8px 40px rgba(74,144,217,0.2)'
        }}
        bodyStyle={{ padding: isMobile ? 20 : 32 }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 72, height: 72, borderRadius: 20,
            margin: '0 auto 16px',
            background: 'linear-gradient(135deg, #f0c040 0%, #e8a820 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 36, boxShadow: '0 4px 16px rgba(240,192,64,0.4)'
          }}>💰</div>
          <Title level={2} style={{ margin: 0, fontSize: isMobile ? 22 : 28 }}>创建账号</Title>
          <Text type="secondary" style={{ fontSize: isMobile ? 13 : 14 }}>
            加入天天记账，开始管理你的财务
          </Text>
        </div>

        {/* 注册表单 */}
        <Form onFinish={handleRegister} layout="vertical" size={isMobile ? 'middle' : 'large'}>
          <Form.Item name="nickname" rules={[
            { required: true, message: '请输入昵称' },
            { min: 2, max: 12, message: '昵称2-12个字' }
          ]}>
            <Input prefix={<UserOutlined />} placeholder="昵称（2-12个字）" maxLength={12} />
          </Form.Item>

          <Form.Item name="email" rules={[
            { required: true, message: '请输入邮箱' },
            { type: 'email', message: '邮箱格式不对' }
          ]}>
            <Input prefix={<MailOutlined />} placeholder="邮箱" />
          </Form.Item>

          <Form.Item name="password" rules={[
            { required: true, message: '请输入密码' },
            { min: 6, message: '密码至少6位' }
          ]}>
            <Input.Password prefix={<LockOutlined />} placeholder="密码（至少6位）" />
          </Form.Item>

          <Form.Item name="confirmPassword" rules={[
            { required: true, message: '请再次输入密码' }
          ]}>
            <Input.Password prefix={<LockOutlined />} placeholder="确认密码" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 12 }}>
            <Button type="primary" htmlType="submit" loading={loading}
              block style={{ height: isMobile ? 40 : 44, borderRadius: 10, fontSize: 15 }}>
              注 册
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center' }}>
          <Text type="secondary" style={{ fontSize: isMobile ? 13 : 14 }}>已有账号？</Text>{' '}
          <Link to="/login">去登录</Link>
        </div>

        <div style={{
          marginTop: 20, padding: 12, borderRadius: 10,
          background: '#f0f7ff', textAlign: 'center'
        }}>
          <Text style={{ fontSize: 12, color: '#7eb8da' }}>
            📧 注册后需要验证邮箱，建议使用真实邮箱
          </Text>
        </div>
      </Card>
    </div>
  )
}
