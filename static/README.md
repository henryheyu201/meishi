# 梅事静态站（原生 HTML / CSS / JS）

本目录是从 Next.js 版迁移出的多页静态实现，界面文案、起卦逻辑、本地存储与 AI 调用边界保持一致。

## 页面

- `index.html` — 问事
- `numbers.html` — 取数
- `result.html` — 看卦 / 分析 / 许愿
- `history.html` — 历史签文
- `plum-tree.html` — 我的梅树 + 树洞
- `privacy.html` — 隐私政策

## 启动

在仓库根目录：

```bash
# 可选：配置 AI（密钥只放服务端）
cp .env.example .env.local
# 编辑 .env.local，填入 API_KEY=...
# 或使用私有 skill 一键写入（勿把含密钥的 skill zip 传到 GitHub）：
# node ~/.agents/skills/meishi-deepseek-setup/scripts/configure.mjs


npm run css:build
npm start
```

打开 http://localhost:3000

- 起卦与本地历史/梅树不依赖密钥
- AI 解读与树洞需要 `API_KEY`（DeepSeek）

## 结构

- `css/` — Tailwind + 原有组件样式
- `js/lib/` — 起卦引擎、IndexedDB、风控（由 `src/lib` 打包）
- `js/pages/` — 各页交互
- `media/` — 设计师素材（落地/过渡视频、氛围底图）；mp4 默认不进 Git
- `../server/index.mjs` — 静态文件服务 + `/api/interpret` + `/api/tree-hole/chat`

## 设计师素材流程

1. 首页落地视频 +「进入」+ 过渡片（`背景视频1` / `过渡视频1`）
2. 问事页 / 取数页氛围底图（`cover-image-1`）
3. 取数确认后播 `过渡视频2` → `erase/index.html`（来自「查看签文过渡转场」）
4. 手势擦除揭示完成后 → 原 `result.html`（参数透传）
5. 「查看梅树」与各页右上角「我的梅树」均进入 `还愿/还愿.html`（内部仍进 `还愿2.html`）

强制重看落地：`http://localhost:3000/?landing=1`  
擦除页需摄像头权限，并加载 MediaPipe CDN。
