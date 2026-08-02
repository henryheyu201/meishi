# 梅事（Moonstone）项目规范

本项目是「正统梅花易数 + AI 解读」的轻决策产品。本文件已吸收维护者
`cursor-hub` 中的项目模板和通用协作经验，是团队成员与 AI 在本仓库内工作的单一规则来源；
团队成员不需要访问维护者电脑上的个人知识中枢。

## 当前目录边界

- `apps/web/`：正式产品实现，当前技术栈为 Next.js 14、React 18、TypeScript 和 Tailwind CSS。
- `prototypes/static-web/`：早期静态网页原型，只用于对照和快速演示，不作为正式功能主线。
- `docs/product/`：PRD、路线图和产品决策。
- `docs/research/`：竞品调研、产品评审和参考素材。
- `docs/meetings/`：整理后的会议纪要；`raw/` 保存必要的原始讨论记录。
- `docs/engineering/`：工程、架构和团队协作规范。
- `docs/source/`：尚未迁移为 Markdown 的原始 Office 文档。
- `docs/exports/`：可重新生成的 HTML/PDF 导出物，不进入 Git。
- `.local/`：本机归档、安装包和临时交付包，不进入 Git。
- `.venv/`：本机 Python 环境，不进入 Git。
- 正式代码、产品文档与本机归档必须保持边界清晰；ZIP、DMG 和大型交付包不得放入应用目录。

## MVP 边界

主流程固定为：提问 → 九位数字取数 → 确定性起卦 → AI 解读 → 存签。

- 起卦计算必须是确定性程序逻辑；AI 只负责解释。
- 首版保持高雅、统一的正统模式，不加入娱乐梗模式、电子庙宇、摄像头拜香或积分系统。
- 任何偏离主流程的功能先写入 `docs/` 的版本规划，再决定是否实现。
- 不把产品描述成医疗、法律、投资或宗教服务；保留必要的娱乐/辅助决策提示。

## 团队协作与编辑器共用

- Cursor、Codex 和人工可以共用这个工作区；以磁盘上的最新文件为准。
- 同一文件不要同时在两个编辑器中保存；编辑器出现外部变更提示时先重新载入再继续。
- 同一时间只允许一个人/一个代理执行 `git add`、`commit`、`rebase`、`checkout`、`merge` 等 Git 状态操作，避免 `.git/index.lock` 和半成品提交。
- 并行开发使用分支或 Git worktree；不要在同一工作树里同时改同一功能文件。
- 依赖安装和开发服务器端口由团队约定，避免两个进程争用同一端口。

## Git 与 GitHub

- commit message 使用简洁英文，描述变更意图。
- `main` 只保存稳定、可演示版本；除首次仓库初始化外，任何人和 Agent 都不得直接在 `main` 上开发或 push。
- 每个任务使用 `feature/<名字>-<任务>` 或 `fix/<名字>-<问题>` 短分支，完成后通过 PR 合并。
- PR 至少需要 1 名非作者成员审核，使用 Squash and merge，合并后删除分支。
- 新手同步主分支统一使用 `git pull --ff-only`；功能分支需要更新时使用 `git merge main`，暂不使用 rebase。
- 禁止 `git push --force`、改写共享历史和删除 `main`。
- 不提交密钥、token、密码、`.env`、本机虚拟环境、构建产物或大型原始素材。
- 人工成员可以 push 自己的功能分支；Agent 执行 push、建远程仓库、合并 PR、部署或修改权限前必须得到负责人明确授权。
- 完整的人类与 Agent 操作流程见 `docs/engineering/team-git-workflow.md`。

## 验证

正式应用在 `apps/web/` 中执行：

```bash
npm ci
npm test
npm run build
```

本地开发使用 `npm run dev`。每次改动完成后先运行与改动对应的测试和构建验证，再提交。

## 重要参考

- `docs/meetings/2026-08-01-brainstorm.md`：当前产品方向与版本切片。
- `docs/research/2026-08-01-product-review.md`：产品评审与方向建议。
- `docs/engineering/team-git-workflow.md`：5 人团队统一 Git 分支、PR、审核和 Agent 协作流程。
- 维护者本地 `cursor-hub`：只维护可跨项目复用的 skills、规则备份和经验，不复制进业务仓库。
