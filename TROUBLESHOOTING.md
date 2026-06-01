# 前端报错解决方案

## 问题诊断

前端报错 `Failed to fetch` 是因为：
1. **后端服务未启动** - 端口 5000 被占用
2. **MongoDB 未安装或未运行**

## 快速解决方案

### 方案 A：使用静态数据（临时方案，推荐）

如果你暂时不需要数据库功能，可以先恢复使用静态数据：

```bash
# 1. 停止所有服务
pkill -f "next dev"
pkill -f "nodemon"

# 2. 恢复静态数据模式
# 编辑 app/page.tsx，将 API 调用改回静态导入
```

我可以帮你快速切换回静态数据模式，这样前端就能正常运行了。

### 方案 B：安装并启动 MongoDB（完整方案）

```bash
# 1. 安装 MongoDB
brew tap mongodb/brew
brew install mongodb-community

# 2. 启动 MongoDB
brew services start mongodb-community

# 3. 验证 MongoDB 运行
mongosh --eval "db.version()"

# 4. 清理端口并启动后端
cd backend
lsof -ti:5000 | xargs kill -9
npm run seed
npm run dev
```

## 当前状态

- ✅ 前端运行正常 (http://localhost:3000)
- ❌ 后端未启动 (端口冲突)
- ❌ MongoDB 未安装

## 建议

**立即可用**：我帮你切换回静态数据模式，前端立即可用
**长期方案**：安装 MongoDB，使用完整的前后端分离架构

你想选择哪个方案？
