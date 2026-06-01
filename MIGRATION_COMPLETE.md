# 前后端分离架构迁移完成 ✅

## 已完成的工作

### 1. 后端 API 服务器 (Express.js + MongoDB)

**目录结构**:
```
backend/
├── src/
│   ├── server.js              # 应用入口
│   ├── config/
│   │   └── database.js        # MongoDB 连接
│   ├── models/
│   │   └── SacredSite.js      # 数据模型
│   ├── controllers/
│   │   └── siteController.js  # 业务逻辑
│   ├── routes/
│   │   └── siteRoutes.js      # API 路由
│   └── scripts/
│       └── seed.js            # 数据导入脚本
├── .env                       # 环境变量
├── .env.example               # 环境变量示例
├── package.json
└── README.md
```

**API 端点**:
- `GET /api/sites` - 获取所有圣地
- `GET /api/sites/:id` - 获取单个圣地
- `POST /api/sites` - 创建圣地
- `PUT /api/sites/:id` - 更新圣地
- `DELETE /api/sites/:id` - 删除圣地
- `GET /health` - 健康检查

### 2. 前端改造 (Next.js)

**新增文件**:
- `lib/api-client.ts` - API 客户端封装
- `.env.local` - 前端环境变量

**修改文件**:
- `app/page.tsx` - 从 API 获取数据，添加加载和错误状态

### 3. 数据库设计 (MongoDB)

**Schema 特性**:
- 完整的类型验证
- 索引优化（id, name.chinese, name.english）
- 时间戳自动管理
- 嵌套文档支持（cinema, artifacts）

## 启动步骤

### 第一步：启动 MongoDB

```bash
# macOS (Homebrew)
brew services start mongodb-community

# 或手动启动
mongod --dbpath /path/to/data/db
```

### 第二步：启动后端

```bash
cd backend

# 安装依赖（已完成）
npm install

# 导入初始数据
npm run seed

# 启动开发服务器
npm run dev
```

后端运行在: `http://localhost:5000`

### 第三步：启动前端

```bash
# 在项目根目录
npm run dev
```

前端运行在: `http://localhost:3000`

## 架构优势

### ✅ 前后端分离
- 前端专注 UI/UX
- 后端专注数据和业务逻辑
- 可独立部署和扩展

### ✅ 数据持久化
- MongoDB 存储，数据不会丢失
- 支持 CRUD 操作
- 易于备份和迁移

### ✅ RESTful API
- 标准化接口
- 易于测试和文档化
- 可被其他客户端（移动 App）使用

### ✅ 类型安全
- TypeScript 端到端类型检查
- Mongoose Schema 验证
- 减少运行时错误

## 测试 API

```bash
# 健康检查
curl http://localhost:5000/health

# 获取所有圣地
curl http://localhost:5000/api/sites

# 获取单个圣地
curl http://localhost:5000/api/sites/kailash

# 创建新圣地
curl -X POST http://localhost:5000/api/sites \
  -H "Content-Type: application/json" \
  -d '{"id":"test","name":{"tibetan":"test","chinese":"测试","english":"Test"},...}'
```

## 下一步建议

1. **添加认证系统** - JWT + 用户管理
2. **实现管理后台** - 可视化 CRUD 界面
3. **图片上传** - 支持圣地图片
4. **搜索功能** - 全文搜索和过滤
5. **缓存层** - Redis 提升性能
6. **API 文档** - Swagger/OpenAPI
7. **单元测试** - Jest + Supertest
8. **部署** - Vercel (前端) + Railway (后端)

## 故障排查

### 前端显示"无法加载圣地数据"
1. 检查后端是否运行: `curl http://localhost:5000/health`
2. 检查浏览器控制台网络请求
3. 确认 `.env.local` 中的 API URL 正确

### 后端启动失败
1. 确认 MongoDB 正在运行
2. 检查 `backend/.env` 配置
3. 查看后端控制台错误信息

### 数据未显示
1. 运行数据导入: `cd backend && npm run seed`
2. 验证数据: `mongosh bardo` → `db.sacredsites.find()`

## 文档

- **后端文档**: `backend/README.md`
- **完整架构**: `README_FULLSTACK.md`
- **原始 README**: `README.md`

---

前后端分离架构已完成！现在可以独立开发和部署前后端服务。
