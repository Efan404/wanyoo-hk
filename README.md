# Wanyoo HK 实时座位查询

基于 **Next.js + shadcn/ui** 的移动端网鱼电竞香港门店实时座位查询应用。

**特点**：
- 零本地存储，只通过 Vercel Serverless Functions 代理网鱼官方 API
- 纯前端 SVG 渲染门店平面图
- 支持双指缩放、拖拽查看
- 完美适配手机浏览器
- 可直接部署到 Vercel

## 快速开始

```bash
# 安装依赖
pnpm install

# 本地开发
pnpm dev
```

本地服务默认运行在 `http://localhost:3000`。

## 部署到 Vercel

```bash
# 使用 Vercel CLI
vercel
```

或连接 GitHub 仓库自动部署。

## 已知香港门店

| 编码 | 门店 |
|------|------|
| HKB0002 | 旺角金鸡广场店 |
| HKB0003 | 湾仔店 |
| HKB0005 | 铜锣湾店 |
| HKB0006 | 荃湾店 |
| HKB0007 | 坚尼地城店 |
| HKB0008 | 深水埗店 |
| HKB0009 | 观塘店 |
| HKB0010 | 佐敦店 |
| HKB0012 | 元朗店 |

## 技术说明

- **框架**：Next.js 16 (App Router)
- **UI**：shadcn/ui + Tailwind CSS v4
- **平面图**：原生 SVG + viewBox 自适应缩放
- **后端代理**：Next.js API Routes (`/api/store/[code]/live`, `/api/store/[code]/layout`)
- **数据源**：网鱼官方 `vip-gateway.hk.wanyoo.com`
