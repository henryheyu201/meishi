# 梅事 · Moonstone

「正统梅花起卦 + 高雅轻决策」产品。首版目标是打穿一条可演示路径：

> 提问 → 九位数字取数 → 正统起卦 → AI 解读 → 存签

## 当前版本

- `Moonstone Base MVP v0.1.0`：优化目录后的 Next.js 基线版本，对应 Git 标签 `mvp-base-v0.1.0`。
- `Moonstone Merged MVP v0.2.0`：以正式 Next.js 应用为底座，合并静态原型的视觉、起卦仪式感和离线演示兜底。
- `Moonstone Unified MVP v0.3.0`：继续以 v0.2.0 为主线，融合队友版结构化卦象分析、综合解读、梅树摘要与逐次授权的“梅子树洞”。

## 仓库分工

- `apps/web/`：正式 Next.js / TypeScript 应用
- `prototypes/static-web/`：无需安装依赖的早期静态原型
- `docs/`：产品、调研、会议记录和工程规范
- `AGENTS.md`：团队与 AI 协作规则

通用 Cursor skills、规则和经验维护在独立的 `cursor-hub` 仓库，不复制进本项目。

## 本地启动

正式应用需要 Node.js 20+：

```bash
cd apps/web
npm ci
cp .env.example .env.local
npm run dev
```

需要 AI 解读时，在 `.env.local` 中配置 `DEEPSEEK_API_KEY`。起卦、互卦、变卦和体用关系由本地确定性程序计算，不交给模型生成。

验证命令：

```bash
cd apps/web
npm test
npm run build
```

早期静态版本见 `prototypes/static-web/`，可直接打开其中的 `index.html`。

## 协作

开始修改前先阅读 `AGENTS.md` 和 `docs/engineering/team-git-workflow.md`。

核心规则：不要直接修改 `main`。每项任务从最新 `main` 建立 `feature/...` 或 `fix/...` 分支，通过 PR、至少 1 人审核后再 Squash 合并。

Cursor、Codex 和人工可以打开同一工作区，但不要同时保存同一文件，也不要并行执行 Git 状态操作。
