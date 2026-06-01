# Bardo 项目代码审查报告

**审查日期**: 2026-04-27  
**审查工具**: ESLint 10.2.1 + TypeScript ESLint 8.59.0 + Prettier 3.8.3

---

## 📊 项目概览

- **技术栈**: Next.js 16.2.4 + React 19.2.4 + TypeScript 5 + Tailwind CSS 4
- **架构模式**: 前后端一体（无独立后端服务）
- **源代码文件**: 17 个 TypeScript/TSX 文件
- **地图库**: MapLibre GL 5.24.0 + Leaflet 1.9.4
- **数据存储**: 硬编码在前端（lib/sacred-sites.ts）

---

## ✅ 优点

### 1. 安全配置良好
- ✅ `.gitignore` 正确配置，排除了 `.env*` 文件
- ✅ 未发现硬编码的 API 密钥或敏感信息
- ✅ 无环境变量文件泄露风险

### 2. 项目结构清晰
- ✅ 组件按功能分类（map, panel, modal, svg）
- ✅ 类型定义集中管理（lib/types.ts）
- ✅ 数据与逻辑分离（lib/sacred-sites.ts）

### 3. 现代化工具链
- ✅ 使用 TypeScript 提供类型安全
- ✅ Next.js App Router 架构
- ✅ Tailwind CSS 4 最新版本

---

## ⚠️ 发现的问题

### 🔴 严重问题（需立即修复）

#### 1. TypeScript 类型安全问题（38 个错误）
**文件**: `components/map/LiminalMap.tsx`

**问题描述**:
- 大量使用 `any` 类型，绕过了 TypeScript 的类型检查
- MapLibre GL 的 API 调用未正确类型化
- 违反了 `@typescript-eslint/no-explicit-any` 规则

**影响**:
- 失去类型安全保护
- 运行时可能出现未预期的错误
- 代码可维护性降低

**示例错误**:
```typescript
// 第 186 行：Unsafe assignment of an `any` value
const popup = new (window as any).maplibregl.Popup()

// 第 251 行：Unsafe construction of an `any` typed value  
new (window as any).maplibregl.Marker(el)

// 第 278 行：Unsafe call of an `any` typed value
mapRef.current.flyTo({ center, zoom })
```

**建议修复**:
```typescript
// 安装 MapLibre GL 类型定义
npm install -D @types/maplibre-gl

// 正确导入类型
import maplibregl from 'maplibre-gl';

// 使用类型化的 API
const popup = new maplibregl.Popup();
const marker = new maplibregl.Marker(el);
```

#### 2. 异步操作未处理（1 个错误）
**文件**: `components/map/LiminalMap.tsx:166`

**问题**: Promise 未被 await 或 catch
```typescript
// 第 166 行
import("maplibre-gl").then((maplibregl) => { ... })
```

**建议修复**:
```typescript
void import("maplibre-gl").then((maplibregl) => { ... })
  .catch((err) => console.error("Failed to load maplibre-gl:", err));
```

#### 3. React Hooks 规则配置错误（2 个错误）
**问题**: ESLint 配置中引用了不存在的 `react-hooks/exhaustive-deps` 规则

**修复**: 移除 ESLint 配置中的以下行：
```javascript
// eslint.config.mjs
'react-hooks/rules-of-hooks': 'off',
'react-hooks/exhaustive-deps': 'off',
```

---

### 🟡 中等问题（建议修复）

#### 4. 未使用的变量
**文件**: `components/svg/EndlessKnot.tsx:15`

```typescript
const u = s / 10; // 定义了但未使用
```

**修复**: 重命名为 `_u` 或删除

#### 5. 不必要的类型断言
**文件**: `components/map/LiminalMap.tsx:186`

```typescript
const popup = new (window as any).maplibregl.Popup() as any;
// 第二个 as any 是多余的
```

---

### 🔵 架构建议

#### 6. 缺少 API 路由层
**当前状态**: 所有数据硬编码在前端

**建议**:
- 如果未来需要动态数据，创建 `app/api/sites/route.ts`
- 将 `lib/sacred-sites.ts` 数据移至数据库或 CMS
- 保持前端组件纯粹，只负责展示

**示例结构**:
```
app/
  api/
    sites/
      route.ts          # GET /api/sites
      [id]/
        route.ts        # GET /api/sites/:id
```

#### 7. 缺少输入验证
**文件**: `components/modal/ArtifactModal.tsx`

**当前**: 简单的正则表达式验证
```typescript
if (!/\S+@\S+\.\S+/.test(contact.email)) {
  setError("请提供有效的邮箱地址");
}
```

**建议**: 使用 Zod 进行结构化验证
```typescript
import { z } from 'zod';

const contactSchema = z.object({
  email: z.string().email("请提供有效的邮箱地址").optional(),
  wechat: z.string().min(1).optional(),
}).refine(data => data.email || data.wechat, {
  message: "请至少提供邮箱或微信"
});
```

#### 8. 缺少错误边界
**建议**: 添加 React Error Boundary 处理运行时错误

```typescript
// app/error.tsx
'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div>
      <h2>出错了</h2>
      <button onClick={reset}>重试</button>
    </div>
  );
}
```

---

## 📋 修复优先级

### 🔥 高优先级（本周内）
1. 修复 `LiminalMap.tsx` 中的 38 个 TypeScript 错误
2. 处理未捕获的 Promise
3. 修复 ESLint 配置中的 react-hooks 规则

### 📌 中优先级（本月内）
4. 清理未使用的变量
5. 移除不必要的类型断言
6. 添加 Error Boundary

### 💡 低优先级（规划中）
7. 考虑添加 API 路由层（如需动态数据）
8. 引入 Zod 进行输入验证
9. 添加单元测试

---

## 🛠️ 已配置的工具

### ✅ 自动化工具已就绪
- **ESLint**: 代码质量检查
- **Prettier**: 代码格式化
- **Husky**: Git hooks 管理
- **lint-staged**: 提交前自动检查

### 📝 可用命令
```bash
npm run lint          # 运行 ESLint 检查
npm run lint:fix      # 自动修复 ESLint 问题
npm run format        # 格式化所有代码
npm run format:check  # 检查格式是否正确
```

### 🔒 Git Hooks
- **pre-commit**: 自动运行 lint-staged，确保提交的代码符合规范

---

## 📈 代码质量评分

| 维度 | 评分 | 说明 |
|------|------|------|
| 安全性 | ⭐⭐⭐⭐⭐ | 无敏感信息泄露，配置良好 |
| 类型安全 | ⭐⭐ | 大量 any 类型，需改进 |
| 架构设计 | ⭐⭐⭐⭐ | 结构清晰，职责分明 |
| 代码规范 | ⭐⭐⭐ | 有规范但未完全遵守 |
| 可维护性 | ⭐⭐⭐ | 中等，类型问题影响维护 |

**总体评分**: ⭐⭐⭐ (3/5)

---

## 🎯 下一步行动

1. **立即**: 修复 `LiminalMap.tsx` 的类型问题
2. **本周**: 运行 `npm run lint:fix` 自动修复部分问题
3. **本月**: 添加 Error Boundary 和输入验证
4. **长期**: 考虑引入测试框架（Jest + React Testing Library）

---

## 📚 参考资源

- [TypeScript ESLint 规则](https://typescript-eslint.io/rules/)
- [Next.js 最佳实践](https://nextjs.org/docs/app/building-your-application)
- [MapLibre GL 类型定义](https://www.npmjs.com/package/@types/maplibre-gl)
- [Zod 验证库](https://zod.dev/)
