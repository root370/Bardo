#!/bin/bash

echo "🚀 启动 Bardo 前后端服务"
echo "================================"

# 检查 MongoDB 是否运行
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB 未运行，正在启动..."
    brew services start mongodb-community
    sleep 2
fi

# 检查后端依赖
if [ ! -d "backend/node_modules" ]; then
    echo "📦 安装后端依赖..."
    cd backend && npm install && cd ..
fi

# 检查是否需要导入数据
if ! mongosh bardo --eval "db.sacredsites.countDocuments()" --quiet | grep -q "[1-9]"; then
    echo "📊 导入初始数据..."
    cd backend && npm run seed && cd ..
fi

# 启动后端
echo "🔧 启动后端服务 (http://localhost:5000)..."
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

# 等待后端启动
sleep 3

# 启动前端
echo "🎨 启动前端服务 (http://localhost:3000)..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ 服务已启动！"
echo "================================"
echo "前端: http://localhost:3000"
echo "后端: http://localhost:5000"
echo "API 文档: http://localhost:5000/health"
echo ""
echo "按 Ctrl+C 停止所有服务"

# 捕获 Ctrl+C
trap "echo ''; echo '🛑 停止服务...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT

# 保持脚本运行
wait
