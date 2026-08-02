# 梅事团队 Git 协作规范

适用对象：5 人小团队、GitHub 经验不多的成员，以及参与开发的 Cursor、Codex 等 Agent。

## 一句话规则

> `main` 永远保持可演示；每个任务开一个短分支，完成后通过 PR、至少 1 人审核，再合并到 `main`。

## 1. 分支只保留三类

| 类型 | 用途 | 示例 |
|---|---|---|
| `main` | 稳定、可演示版本 | 不直接开发 |
| `feature/<名字>-<任务>` | 新功能 | `feature/henry-save-reading` |
| `fix/<名字>-<问题>` | 修复问题 | `fix/xiaomi-result-layout` |

分支名使用小写英文和短横线。一个分支只做一件事，原则上 1～3 天内合并，不建立长期个人分支。

## 2. 开始一个任务

先在群里或任务清单中写清：负责人、要改什么、预计会改哪些文件。避免两个人同时修改同一个核心文件。

```bash
git switch main
git pull --ff-only
git switch -c feature/<你的名字>-<任务简称>
```

修 Bug 时把 `feature` 换成 `fix`。

## 3. 开发过程中

每完成一个可说明的小步骤就提交一次：

```bash
git status
git add <本次修改的文件>
git commit -m "Add saved reading flow"
git push -u origin <当前分支名>
```

- 不使用 `git add -A` 把不认识的文件一股脑提交。
- commit message 用简短英文说明意图。
- `.env`、token、密码、`.venv`、`node_modules` 和大型本地素材禁止提交。
- push 自己的功能分支是正常协作；禁止直接 push 到 `main`。

## 4. 提交 PR

在 GitHub 创建 Pull Request：

1. Base 选择 `main`，Compare 选择自己的分支。
2. 按模板说明目的、改动和验证结果。
3. 指定至少 1 名队友审核，最好由受影响模块的负责人审核。
4. 审核意见处理完、测试通过后才能合并。
5. 使用 **Squash and merge**，合并后删除功能分支。

作者不能自己无审核合并。紧急演示修复可以由项目负责人处理，但必须在 PR 中说明原因。

## 5. 分支落后或发生冲突

新手统一使用 `merge main`，暂不使用 rebase，避免误改提交历史：

```bash
git switch main
git pull --ff-only
git switch <你的分支名>
git merge main
```

如果出现冲突：

1. 先停止继续修改。
2. 找到同时修改该文件的队友，一起确认应该保留哪部分。
3. 解决后运行测试，再提交冲突修复。
4. 不确定时不要点 GitHub 的“自动解决”，不要强推。

## 6. 合并后的清理

```bash
git switch main
git pull --ff-only
git branch -d <已经合并的分支名>
```

下一项任务重新从最新 `main` 创建新分支，不复用旧分支。

## 7. Agent 必须遵守

把下面规则直接交给任何开发 Agent：

1. 开始前读取根目录 `AGENTS.md` 和本文件，并运行 `git status --short --branch`。
2. 除首次仓库初始化外，不在 `main` 上开发；先建立任务分支。
3. 不执行 `push`、合并 PR、修改 GitHub 权限或部署，除非负责人明确授权。
4. 禁止 `git push --force`、`git reset --hard` 和改写共享历史。
5. 不覆盖不属于本任务的已有修改；发现工作区有陌生改动时先报告。
6. 修改完成后运行相关 test、lint、build，并报告结果；没有验证命令时明确说明。
7. 提交前列出改动文件、风险和未完成事项，等待负责人决定是否 commit / push。

## 8. GitHub 推荐保护设置

对 `main` 设置：

- Require a pull request before merging
- Require 1 approval
- Require conversation resolution before merging
- Block force pushes
- Block branch deletion

在 CI 尚未建立前，不强制 status checks；测试流程稳定后再开启。项目负责人可保留紧急情况下的管理员绕过权，但不能用于日常开发。

## 9. 首次仓库初始化例外

空仓库第一次建立 `main` 时，可由项目负责人完成首次提交和 push。首次提交完成并启用分支保护后，所有后续变更都按本规范走 PR。
