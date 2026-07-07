/*
 * AddRecord — 记账弹窗（支出+收入）
 * 移动端适配：浮动按钮缩小、弹窗全宽、表单紧凑
 */

import { useState } from 'react'
import { Modal, Form, InputNumber, DatePicker, Input, Button, message } from 'antd'
import { PlusOutlined, MinusOutlined } from '@ant-design/icons'
import CategoryPicker from './CategoryPicker'
import { addRecord } from '../data/database'
import dayjs from 'dayjs'

interface Props { onSuccess: () => void }

export default function AddRecord({ onSuccess }: Props) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [type, setType] = useState<RecordType>('expense')
  const [form] = Form.useForm()
  const mobile = window.innerWidth < 768

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      setLoading(true)
      await addRecord({
        amount: values.amount,
        type,
        categoryL1: values.category.categoryL1,
        categoryL2: values.category.categoryL2,
        date: values.date.format('YYYY-MM-DD'),
        note: values.note || ''
      })
      message.success(type === 'expense' ? '支出记录成功！' : '收入记录成功！')
      form.resetFields()
      setOpen(false)
      onSuccess()
    } catch (err: any) {
      if (err?.errorFields) return
      message.error('保存失败：' + (err?.message || '未知错误'))
    } finally { setLoading(false) }
  }

  const isExpense = type === 'expense'
  const btnSize = mobile ? 'small' : 'large'
  const btnStyle = {
    height: mobile ? 40 : 48, fontSize: mobile ? 13 : 15,
    borderRadius: mobile ? 20 : 24, paddingLeft: mobile ? 14 : 22, paddingRight: mobile ? 14 : 22,
    whiteSpace: 'nowrap' as const
  }

  return (
    <>
      {/* 浮动按钮 — 手机端缩小靠右，避免遮挡内容 */}
      <div style={{
        position: 'fixed',
        bottom: mobile ? 16 : 32,
        right: mobile ? 12 : 32,
        display: 'flex', gap: mobile ? 8 : 12,
        zIndex: 100, flexWrap: 'wrap', justifyContent: 'flex-end'
      }}>
        <Button type="primary" icon={<MinusOutlined />}
          size={mobile ? 'middle' : 'large'}
          onClick={() => { setType('expense'); setOpen(true) }}
          style={{
            ...btnStyle,
            background: '#ff6b6b', borderColor: '#ff6b6b',
            boxShadow: '0 4px 14px rgba(255,107,107,0.35)',
            display: 'flex', alignItems: 'center', gap: 4
          }}
        >记支出</Button>

        <Button type="primary" icon={<PlusOutlined />}
          size={mobile ? 'middle' : 'large'}
          onClick={() => { setType('income'); setOpen(true) }}
          style={{
            ...btnStyle,
            background: '#51cf66', borderColor: '#51cf66',
            boxShadow: '0 4px 14px rgba(81,207,102,0.35)',
            display: 'flex', alignItems: 'center', gap: 4
          }}
        >记收入</Button>
      </div>

      <Modal
        title={isExpense ? '📝 记支出' : '💰 记收入'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={handleSubmit}
        confirmLoading={loading}
        okText="保存" cancelText="取消"
        destroyOnClose
        width={mobile ? '96%' : 480}
        style={mobile ? { maxWidth: '96vw', margin: '0 auto' } : undefined}
        okButtonProps={{
          style: { background: isExpense ? '#ff6b6b' : '#51cf66', borderColor: isExpense ? '#ff6b6b' : '#51cf66' }
        }}
      >
        <Form form={form} layout="vertical" size={mobile ? 'middle' : 'large'}
          initialValues={{
            date: dayjs(),
            category: isExpense
              ? { categoryL1: '餐饮', categoryL2: '午餐' }
              : { categoryL1: '工资薪酬', categoryL2: '月薪' }
          }}
        >
          <Form.Item label="金额（元）" name="amount" rules={[{ required: true, message: '请输入金额' }]}>
            <InputNumber style={{ width: '100%' }} placeholder="多少钱？" min={0.01} max={999999.99}
              precision={2} prefix="¥" />
          </Form.Item>

          <Form.Item label="分类" name="category" rules={[{ required: true, message: '请选择分类' }]}>
            <CategoryPicker type={type} />
          </Form.Item>

          <Form.Item label="日期" name="date" rules={[{ required: true, message: '请选择日期' }]}>
            <DatePicker style={{ width: '100%' }} allowClear={false} />
          </Form.Item>

          <Form.Item label="备注" name="note">
            <Input.TextArea placeholder="备注（选填）" rows={mobile ? 2 : 2} maxLength={200} showCount />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
