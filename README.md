# Wanyoo HK — Real-time Seat Availability

A third-party web app showing real-time seat status for Wanyoo (网鱼电竞) stores in Hong Kong.

Live: **[wanyoo-hk.vercel.app](https://wanyoo-hk.vercel.app)**  
中文文档: [README.zh.md](./README.zh.md)

---

## Features

- Real-time seat status: available / in-use / reserved / out of order
- Interactive SVG floor plan — pinch to zoom, drag to pan, double-tap to reset
- Auto-refresh every 30 seconds
- Idle pause after 10 minutes of inactivity
- Covers all 9 HK stores

## Supported Stores

| Store | URL |
|-------|-----|
| 旺角金鸡广场店 Mongkok | `/store/mongkok` |
| 湾仔店 Wan Chai | `/store/wanchai` |
| 铜锣湾店 Causeway Bay | `/store/causeway-bay` |
| 荃湾店 Tsuen Wan | `/store/tsuen-wan` |
| 坚尼地城店 Kennedy Town | `/store/kennedy-town` |
| 深水埗店 Sham Shui Po | `/store/sham-shui-po` |
| 观塘店 Kwun Tong | `/store/kwun-tong` |
| 佐敦店 Jordan | `/store/jordan` |
| 元朗店 Yuen Long | `/store/yuen-long` |

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router)
- [Tailwind CSS v4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)
- [react-zoom-pan-pinch](https://github.com/BetterTyped/react-zoom-pan-pinch)
- [Vercel](https://vercel.com/) (hosting + analytics)

## Local Development

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000/store/jordan](http://localhost:3000/store/jordan).

## Deploy

```bash
vercel --prod
```

Or connect this repo to Vercel for automatic deployments on push.

---

## Disclaimer

This project is independently developed by a third party and has **no affiliation** with Wanyoo (网鱼电竞) or any of its associated companies.

Seat status data is sourced from a public API and is provided **for reference only**. It does not represent official real-time data and does not constitute any consumption advice.

This project is intended solely for **learning and technical exchange** purposes and is operated with no commercial intent. If there are any infringement concerns, please contact us for removal.
