# 网鱼电竞香港 — 实时座位查询

第三方开发的网鱼电竞香港门店实时座位状态查询应用。

线上地址：**[wanyoo-hk.vercel.app](https://wanyoo-hk.vercel.app)**  
English docs: [README.md](./README.md)

---

## 功能特点

- 实时座位状态：空闲 / 使用中 / 已预订 / 故障
- 交互式 SVG 平面图 — 双指捏合缩放、单指拖拽、双击重置
- 每 30 秒自动刷新实时数据
- 10 分钟无操作自动暂停刷新
- 覆盖全港 9 家门店

## 支持门店

| 门店 | 访问地址 |
|------|---------|
| 旺角金鸡广场店 | `/store/mongkok` |
| 湾仔店 | `/store/wanchai` |
| 铜锣湾店 | `/store/causeway-bay` |
| 荃湾店 | `/store/tsuen-wan` |
| 坚尼地城店 | `/store/kennedy-town` |
| 深水埗店 | `/store/sham-shui-po` |
| 观塘店 | `/store/kwun-tong` |
| 佐敦店 | `/store/jordan` |
| 元朗店 | `/store/yuen-long` |

## 技术栈

- [Next.js 16](https://nextjs.org/)（App Router）
- [Tailwind CSS v4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)
- [react-zoom-pan-pinch](https://github.com/BetterTyped/react-zoom-pan-pinch)
- [Vercel](https://vercel.com/)（托管 + 数据分析）

## 本地开发

```bash
pnpm install
pnpm dev
```

打开 [http://localhost:3000/store/jordan](http://localhost:3000/store/jordan) 查看效果。

## 部署

```bash
vercel --prod
```

或将本仓库连接至 Vercel，推送代码后自动部署。

---

## 免责声明

本网站由第三方独立开发，与网鱼电竞（Wanyoo）官方及其关联公司**无任何关联**。

本站所展示的座位状态数据来源于公开接口，**仅供参考**，不代表官方实时数据，亦不构成任何消费建议。

本项目**仅用于学习与技术交流**，不以任何商业目的运营。如有侵权，请联系删除。
