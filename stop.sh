#!/bin/bash

echo "🛑 停止 Bardo 服务"

# 停止前端 (Next.js)
pkill -f "next dev"

# 停止后端 (Node.js)
pkill -f "nodemon src/server.js"

# 可选：停止 MongoDB
# brew services stop mongodb-community

echo "✅ 所有服务已停止"
