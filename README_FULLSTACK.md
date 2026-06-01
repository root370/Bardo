# Bardo - 前后端分离架构

## 项目结构

```
Bardo/
├── frontend/              # Next.js 前端应用（当前目录）
│   ├── app/              # Next.js App Router
│   ├── components/       # React 组件
│   ├── lib/              # 工具库和 API 客户端
│   └── .env.local        # 前端环境变量
│
└── backend/              # Express.js 后端 API
    ├── src/
    │   ├── models/       # MongoDB 数据模型
    │   ├── controllers/  # 业务逻辑
    │   ├── routes/       # API 路由
    │   └── config/       # 配置文件
    └── .env              # 后端环境变量
```

## 快速开始

### 1. 启动后端服务

```bash
# 进入后端目录
cd backend

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env

# 启动 MongoDB（确保已安装）
brew services start mongodb-community

# 导入初始数据
npm run seed

# 启动后端服务器
npm run dev
```

后端将运行在 `http://localhost:5000`

### 2. 启动前端应用

```bash
# 在项目根目录
npm install

# 启动开发服务器
npm run dev
```

前端将运行在 `http://localhost:3000`

## API 端点

### 基础 URL
```
http://localhost:5000/api
```

### 可用端点

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/sites` | 获取所有圣地 |
| GET | `/sites/:id` | 获取单个圣地 |
| POST | `/sites` | 创建新圣地 |
| PUT | `/sites/:id` | 更新圣地信息 |
| DELETE | `/sites/:id` | 删除圣地 |
| GET | `/health` | 健康检查 |

## 环境变量

### 前端 (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 后端 (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/bardo
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## 技术栈

### 前端
- **Next.js 16** - React 框架
- **TypeScript** - 类型安全
- **MapLibre GL** - 地图渲染
- **Tailwind CSS** - 样式

### 后端
- **Express.js** - Web 框架
- **MongoDB** - 数据库
- **Mongoose** - ODM
- **CORS** - 跨域支持

## 开发流程

### 添加新圣地

1. 通过 API 创建：
```bash
curl -X POST http://localhost:5000/api/sites \
  -H "Content-Type: application/json" \
  -d '{
    "id": "new-site",
    "name": {
      "tibetan": "...",
      "chinese": "...",
      "english": "..."
    },
    ...
  }'
```

2. 或直接在 MongoDB 中添加后重启服务

### 修改数据模型

1. 更新 `backend/src/models/SacredSite.js`
2. 更新 `lib/types.ts` 中的 TypeScript 类型
3. 重新导入数据：`cd backend && npm run seed`

## 部署建议

### 前端部署（Vercel）
```bash
# 设置环境变量
NEXT_PUBLIC_API_URL=https://your-api.com/api

# 部署
vercel deploy
```

### 后端部署（Railway/Render）
1. 使用 MongoDB Atlas 云数据库
2. 设置环境变量
3. 部署后端服务

## 故障排查

### 前端无法连接后端
- 检查后端是否运行：`curl http://localhost:5000/health`
- 检查 CORS 配置：确保 `FRONTEND_URL` 正确
- 检查浏览器控制台的网络请求

### MongoDB 连接失败
- 确保 MongoDB 服务运行：`brew services list`
- 检查连接字符串：`MONGODB_URI`
- 查看后端日志

### 数据未显示
- 检查数据是否导入：`npm run seed`
- 在 MongoDB 中验证：`mongosh bardo` → `db.sacredsites.find()`

## 下一步

- [ ] 添加用户认证（JWT）
- [ ] 实现管理后台
- [ ] 添加图片上传功能
- [ ] 实现搜索和过滤
- [ ] 添加缓存层（Redis）
- [ ] 实现 API 限流
- [ ] 添加单元测试
- [ ] 配置 CI/CD

## 许可证

MIT
