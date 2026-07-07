/*
 * 收支分类数据 — 支出10大类 + 收入6大类
 */

export interface CategoryGroup {
  key: string
  name: string
  icon: string
  children: CategoryItem[]
}

export interface CategoryItem {
  key: string
  name: string
}

// ===== 支出分类（10大类）=====
export const expenseCategories: CategoryGroup[] = [
  {
    key: 'canyin', name: '餐饮', icon: '🍽️',
    children: [
      { key: 'zaocan', name: '早餐' }, { key: 'wucan', name: '午餐' },
      { key: 'wancan', name: '晚餐' }, { key: 'lingshi', name: '零食' },
      { key: 'waimai', name: '外卖' }, { key: 'shuiguo', name: '水果' },
      { key: 'yinpin', name: '饮品' }, { key: 'shicai', name: '食材' }
    ]
  },
  {
    key: 'jiaotong', name: '交通', icon: '🚗',
    children: [
      { key: 'gongjiao', name: '公交' }, { key: 'ditie', name: '地铁' },
      { key: 'dache', name: '打车' }, { key: 'huoche', name: '高铁/火车' },
      { key: 'feiji', name: '飞机' }, { key: 'jiayou', name: '加油' },
      { key: 'tingche', name: '停车' }
    ]
  },
  {
    key: 'gouwu', name: '购物', icon: '🛒',
    children: [
      { key: 'yifu', name: '衣服鞋帽' }, { key: 'shuma', name: '数码电子' },
      { key: 'riyongpin', name: '日用品' }, { key: 'huazhuangpin', name: '化妆品' },
      { key: 'jiaju', name: '家居' }, { key: 'shuji', name: '书籍' }
    ]
  },
  {
    key: 'zhufang', name: '住房', icon: '🏠',
    children: [
      { key: 'fangzu', name: '房租' }, { key: 'shuidian', name: '水电网费' },
      { key: 'wuye', name: '物业费' }, { key: 'weixiu', name: '维修' },
      { key: 'riyongpin2', name: '日用品' }
    ]
  },
  {
    key: 'yule', name: '娱乐', icon: '🎮',
    children: [
      { key: 'dianying', name: '电影' }, { key: 'youxi', name: '游戏' },
      { key: 'lvyou', name: '旅游' }, { key: 'yundong', name: '运动健身' },
      { key: 'ktv', name: 'KTV' }, { key: 'juhui', name: '聚会' }
    ]
  },
  {
    key: 'yiliao', name: '医疗', icon: '🏥',
    children: [
      { key: 'menzhen', name: '门诊' }, { key: 'yaopin', name: '药品' },
      { key: 'tijian', name: '体检' }, { key: 'zhuyuan', name: '住院' }
    ]
  },
  {
    key: 'jiaoyu', name: '教育', icon: '📚',
    children: [
      { key: 'xuefei', name: '学费' }, { key: 'shuji2', name: '书籍' },
      { key: 'peixun', name: '培训课程' }, { key: 'wenju', name: '文具' }
    ]
  },
  {
    key: 'renqing', name: '人情', icon: '🎁',
    children: [
      { key: 'songli', name: '送礼' }, { key: 'hongbao', name: '红包' },
      { key: 'jucan', name: '聚餐请客' }, { key: 'jiehun', name: '结婚随礼' }
    ]
  },
  {
    key: 'jinrong', name: '金融', icon: '💰',
    children: [
      { key: 'baoxian', name: '保险' }, { key: 'shouxufei', name: '手续费' },
      { key: 'licai', name: '投资亏损' }
    ]
  },
  {
    key: 'other_expense', name: '其他支出', icon: '📦',
    children: [{ key: 'qitazhichu', name: '其他支出' }]
  }
]

// ===== 收入分类（6大类）=====
export const incomeCategories: CategoryGroup[] = [
  {
    key: 'salary', name: '工资薪酬', icon: '💼',
    children: [
      { key: 'yuexin', name: '月薪' }, { key: 'nianzhongjiang', name: '年终奖' },
      { key: 'jintie', name: '津贴补助' }, { key: 'jiabangfei', name: '加班费' }
    ]
  },
  {
    key: 'invest', name: '投资理财', icon: '📈',
    children: [
      { key: 'gupiao', name: '股票基金' }, { key: 'lixi', name: '银行利息' },
      { key: 'fangzu_shou', name: '房租收入' }, { key: 'fenhong', name: '分红' }
    ]
  },
  {
    key: 'sidejob', name: '兼职副业', icon: '🔧',
    children: [
      { key: 'jianzhi', name: '兼职收入' }, { key: 'ziyouzhiye', name: '自由职业' },
      { key: 'zixunfei', name: '咨询费' }
    ]
  },
  {
    key: 'refund', name: '退款报销', icon: '↩️',
    children: [
      { key: 'tuikuan', name: '购物退款' }, { key: 'baoxiao', name: '报销' },
      { key: 'yajin', name: '押金退还' }
    ]
  },
  {
    key: 'gift', name: '红包礼金', icon: '🧧',
    children: [
      { key: 'weixinhongbao', name: '微信红包' }, { key: 'lijin', name: '礼金' }
    ]
  },
  {
    key: 'other_income', name: '其他收入', icon: '📦',
    children: [{ key: 'qitashouru', name: '其他收入' }]
  }
]

// 根据类型获取分类列表
export function getCategories(type: 'expense' | 'income'): CategoryGroup[] {
  return type === 'expense' ? expenseCategories : incomeCategories
}

// 根据一级分类名获取图标
export function getCategoryIcon(categoryL1: string, type: 'expense' | 'income' = 'expense'): string {
  const cats = type === 'expense' ? expenseCategories : incomeCategories
  return cats.find(c => c.name === categoryL1)?.icon || '📦'
}
