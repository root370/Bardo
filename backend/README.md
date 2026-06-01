# Bardo Backend API

后端 API 服务器，提供圣地数据的 RESTful API。

## 技术栈

- **Node.js** + **Express.js** - Web 框架
- **MongoDB** + **Mongoose** - 数据库
- **CORS** - 跨域支持
- **Helmet** - 安全头
- **Compression** - 响应压缩

## 快速开始

### 1. 安装依赖

```bash
cd backend
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/bardo
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 3. 启动 MongoDB

确保 MongoDB 正在运行：

```bash
# macOS (使用 Homebrew)
brew services start mongodb-community

# 或直接运行
mongod --dbpath /path/to/data/db
```

### 4. 导入初始数据

```bash
npm run seed
```

### 5. 启动开发服务器

```bash
npm run dev
```

服务器将运行在 `http://localhost:5000`

## API 端点

### 获取所有圣地
```
GET /api/sites
```

响应示例：
```json
{
  "success": true,
  "count": 4,
  "data": [...]
}
```

### 获取单个圣地
```
GET /api/sites/:id
```

### 创建圣地（管理功能）
```
POST /api/sites
Content-Type: application/json

{
  "id": "new-site",
  "name": {...},
  ...
}
```

### 更新圣地（管理功能）
```
PUT /api/sites/:id
Content-Type: application/json

{
  "subtitle": "新的副标题"
}
```

### 删除圣地（管理功能）
```
DELETE /api/sites/:id
```

### 健康检查
```
GET /health
```

## 项目结构

```
backend/
├── src/
│   ├── config/
│   │   └── database.js       # 数据库连接配置
│   ├── controllers/
│   │   └── siteController.js # 业务逻辑控制器
│   ├── models/
│   │   └── SacredSite.js     # Mongoose 数据模型
│   ├── routes/
│   │   └── siteRoutes.js     # API 路由定义
│   ├── scripts/
│   │   └── seed.js           # 数据库初始化脚本
│   └── server.js             # 应用入口
├── .env.example              # 环境变量示例
├── .gitignore
└── package.json
```

## 开发命令

```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start

# 重新导入数据
npm run seed
```

## 注意事项

1. **MongoDB 连接**: 确保 MongoDB 服务正在运行
2. **CORS 配置**: 默认允许 `http://localhost:3000` 访问
3. **端口冲突**: 如果 5000 端口被占用，修改 `.env` 中的 `PORT`
4. **数据持久化**: 数据存储在 MongoDB 中，不会因服务器重启而丢失

## 生产部署建议

1. 使用 MongoDB Atlas 云数据库
2. 添加 JWT 认证保护管理端点
3. 配置 Rate Limiting 防止滥用
4. 使用 PM2 进行进程管理
5. 配置 Nginx 反向代理
6. 启用 HTTPS
