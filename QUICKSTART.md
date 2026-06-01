# 快速开始指南

## 第一步：创建 Supabase 项目

1. 访问 https://supabase.com 并登录
2. 点击 "New Project"
3. 填写项目信息并等待创建完成（约 2 分钟）

## 第二步：创建数据表

在 Supabase 控制台的 **SQL Editor** 中执行以下 SQL：

```sql
CREATE TABLE sacred_sites (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  coordinates JSONB NOT NULL,
  myth TEXT NOT NULL,
  history TEXT NOT NULL,
  practice TEXT NOT NULL,
  films JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_sacred_sites_name ON sacred_sites(name);
CREATE INDEX idx_sacred_sites_location ON sacred_sites(location);

ALTER TABLE sacred_sites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" 
ON sacred_sites FOR SELECT 
USING (true);
```

## 第三步：配置环境变量

1. 在 Supabase 控制台，进入 **Settings** → **API**
2. 复制 **Project URL** 和 **anon public** key
3. 编辑项目根目录的 `.env.local` 文件：

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...你的密钥
```

## 第四步：导入数据

```bash
npx tsx scripts/seed-supabase.ts
```

应该看到：
```
🌱 开始导入数据到 Supabase...
✅ 数据导入成功！
📊 共导入 8 条记录
```

## 第五步：启动应用

```bash
npm run dev
```

访问 http://localhost:3000

---

完整文档请查看 `SUPABASE_SETUP.md`
