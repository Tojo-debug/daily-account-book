-- ====================================================
-- 天天记账 — Supabase 数据库建表语句
-- ====================================================
-- 通俗解释：这个文件就像"盖房子之前的设计图纸"，
-- 告诉 Supabase 数据库要创建哪些表格、每个表格有哪些列
--
-- 使用方法：
-- 1. 登录 supabase.com 进入你的项目
-- 2. 左侧菜单点击 "SQL Editor"
-- 3. 新建一个查询，把本文件全部内容粘贴进去
-- 4. 点击 "Run" 执行，所有表就自动建好了
-- ====================================================

-- ====== 第1步：创建用户资料表 ======
-- 作用：存放每个用户的账号信息（昵称、注册时间等）
-- 每个用户在这里有一条记录，通过 id 唯一标识

CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  -- ↑ id：用户的唯一编号，和 Supabase 内置的 auth.users 表关联
  --   当 auth.users 中的用户被删除时，这里对应的资料也自动删除

  nickname    TEXT NOT NULL DEFAULT '',
  -- ↑ nickname：用户昵称/显示名称

  updated_at  TIMESTAMPTZ DEFAULT now(),
  -- ↑ updated_at：资料最后更新时间

  created_at  TIMESTAMPTZ DEFAULT now()
  -- ↑ created_at：账号创建时间
);

-- ====== 第2步：创建收支记录表 ======
-- 作用：存放所有用户的每一笔收支记录
-- 通过 user_id 字段区分"这条记录属于哪个用户"
-- 查询时加上 WHERE user_id = '当前用户ID' 就能实现数据隔离

CREATE TABLE IF NOT EXISTS records (
  id          BIGSERIAL PRIMARY KEY,
  -- ↑ id：这笔记录的唯一编号，自增（1, 2, 3...）

  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  -- ↑ user_id：这条记录属于哪个用户
  --   外键关联到 auth.users，用户被删时他的所有记账数据也自动清理

  amount      NUMERIC(10,2) NOT NULL CHECK (amount > 0),
  -- ↑ amount：金额（保留2位小数），必须大于0

  type        TEXT NOT NULL CHECK (type IN ('expense', 'income')),
  -- ↑ type：类型，只能是 'expense'（支出）或 'income'（收入）

  category_l1 TEXT NOT NULL DEFAULT '',
  -- ↑ category_l1：一级分类名（如"餐饮"、"工资薪酬"）

  category_l2 TEXT NOT NULL DEFAULT '',
  -- ↑ category_l2：二级分类名（如"午餐"、"月薪"）

  date        DATE NOT NULL DEFAULT CURRENT_DATE,
  -- ↑ date：消费/收入发生的日期

  note        TEXT DEFAULT '',
  -- ↑ note：备注（可选，可以为空）

  created_at  TIMESTAMPTZ DEFAULT now()
  -- ↑ created_at：这条记录是什么时候记的
);

-- ====== 第3步：创建索引（让查询更快） ======
-- 索引就像书的目录，帮数据库快速找到你要的数据
-- 不创建索引也能用，但数据多了会变慢

-- 按用户+日期查询是最常用的场景（查某个月的账单）
CREATE INDEX IF NOT EXISTS idx_records_user_date
  ON records(user_id, date DESC);

-- 按用户+类型+日期查询（查某个月的支出或收入）
CREATE INDEX IF NOT EXISTS idx_records_user_type_date
  ON records(user_id, type, date DESC);

-- ====== 第4步：自动创建用户资料 ======
-- 当有新用户注册时（auth.users 表插入新行），
-- 自动在 profiles 表也创建一行，省去手动操作

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, nickname)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nickname', '用户' || substring(NEW.id::text, 1, 8))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 如果这个触发器已存在就先删掉再建（防止重复执行出错）
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ====== 第5步：设置行级安全策略（RLS） ======
-- RLS = Row Level Security（行级安全）
-- 通俗解释：就像公寓楼的门禁系统，
-- 每个住户（用户）只能进自己的房间（看自己的数据），
-- 不能进别人的房间（看不到其他用户的数据）

-- 5.1 开启 RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE records ENABLE ROW LEVEL SECURITY;

-- 5.2 用户资料表策略：用户只能看和改自己的资料
CREATE POLICY "用户看自己的资料"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "用户改自己的资料"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- 5.3 收支记录表策略：用户只能操作自己的记录
CREATE POLICY "用户看自己的记录"
  ON records FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "用户新增自己的记录"
  ON records FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "用户删自己的记录"
  ON records FOR DELETE
  USING (auth.uid() = user_id);

-- ====================================================
-- 全部建表完成！
-- 执行完上面的 SQL 后，数据库就准备好了。
-- 接下来到 .env 文件里填上你的 Supabase 连接信息即可。
-- ====================================================
