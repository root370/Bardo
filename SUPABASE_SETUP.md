# Supabase 配置指南

## 1. 创建 Supabase 项目

1. 访问 [supabase.com](https://supabase.com)
2. 注册/登录账号
3. 点击 "New Project"
4. 填写项目信息：
   - Name: `bardo` (或任意名称)
   - Database Password: 设置一个强密码
   - Region: 选择离你最近的区域（如 Northeast Asia (Tokyo)）
5. 等待项目创建完成（约 2 分钟）

## 2. 创建数据表

在 Supabase 控制台中：

1. 进入 **SQL Editor**
2. 点击 "New Query"
3. 粘贴以下 SQL 并执行：

```sql
-- 创建 sacred_sites 表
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

-- 创建索引以提升查询性能
CREATE INDEX idx_sacred_sites_name ON sacred_sites(name);
CREATE INDEX idx_sacred_sites_location ON sacred_sites(location);

-- 启用 Row Level Security (RLS)
ALTER TABLE sacred_sites ENABLE ROW LEVEL SECURITY;

-- 创建公开读取策略（任何人都可以读取）
CREATE POLICY "Enable read access for all users" 
ON sacred_sites FOR SELECT 
USING (true);

-- 创建认证用户写入策略（可选，如果需要管理功能）
CREATE POLICY "Enable insert for authenticated users only" 
ON sacred_sites FOR INSERT 
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update for authenticated users only" 
ON sacred_sites FOR UPDATE 
USING (auth.role() = 'authenticated');

CREATE POLICY "Enable delete for authenticated users only" 
ON sacred_sites FOR DELETE 
USING (auth.role() = 'authenticated');
```

## 3. 获取 API 凭证

1. 在 Supabase 控制台，进入 **Settings** → **API**
2. 复制以下信息：
   - **Project URL** (例如: `https://xxxxx.supabase.co`)
   - **anon public** key (以 `eyJ` 开头的长字符串)

## 4. 配置环境变量

编辑项目根目录的 `.env.local` 文件：

```bash
# Supabase 配置
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

⚠️ **重要**：将上面的值替换为你的实际凭证！

## 5. 导入初始数据

```bash
# 安装 tsx（如果还没安装）
npm install -D tsx

# 运行数据导入脚本
npx tsx scripts/seed-supabase.ts
```

你应该看到类似输出：
```
🌱 开始导入数据到 Supabase...
🗑️  清空现有数据...
📥 插入 8 条圣地数据...
✅ 数据导入成功！
📊 共导入 8 条记录
```

## 6. 更新前端代码

编辑 `app/page.tsx`，将数据源从静态数据改为 Supabase：

```typescript
import { supabaseClient } from "@/lib/supabase-client";

// 在组件中
useEffect(() => {
  const fetchSites = async () => {
    try {
      setLoading(true);
      const sites = await supabaseClient.getAllSites();
      setSites(sites);
      setError(null);
    } catch (err) {
      setError('无法加载圣地数据');
      console.error('Failed to fetch sites:', err);
    } finally {
      setLoading(false);
    }
  };

  fetchSites();
}, []);
```

## 7. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000，数据现在从 Supabase 加载！

## 验证数据

在 Supabase 控制台：
1. 进入 **Table Editor**
2. 选择 `sacred_sites` 表
3. 应该能看到 8 条圣地记录

## 优势

✅ **无需本地数据库** - 完全托管的云服务
✅ **实时更新** - 支持实时订阅（可选）
✅ **自动备份** - Supabase 自动备份数据
✅ **免费额度** - 每月 500MB 数据库 + 2GB 带宽
✅ **全球 CDN** - 快速访问
✅ **内置认证** - 如果需要管理后台

## 故障排查

### 错误：Failed to fetch sites

1. 检查 `.env.local` 中的凭证是否正确
2. 确认 Supabase 项目状态为 "Active"
3. 检查浏览器控制台的详细错误信息
4. 验证 RLS 策略是否正确设置

### 错误：relation "sacred_sites" does not exist

- 确保已在 SQL Editor 中执行了建表语句

### 数据导入失败

- 检查 `.env.local` 文件是否在项目根目录
- 确认环境变量名称正确（必须以 `NEXT_PUBLIC_` 开头）
- 重启开发服务器以加载新的环境变量

## 下一步

- 添加管理后台（CRUD 操作）
- 实现实时数据同步
- 添加图片上传功能（Supabase Storage）
- 集成用户认证系统
