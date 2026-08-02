# 梅事 MVP 团队接手说明

## 当前可演示闭环

问事 -> 三轮取数 -> 查看本卦/互卦/变卦 -> 自动写入“历史签文” -> AI 传统解读与当代反思 -> 写下行动 -> 用户可主动“存为梅花”。

启动（原生 HTML/CSS/JS 静态站，推荐）：

```bash
npm install
cp .env.example .env.local   # 填入 API_KEY=...
npm run css:build
npm start
```

打开 http://localhost:3000 。页面在 `static/`，AI 接口在 `server/index.mjs`（密钥只放服务端，勿写入 HTML）。

旧 Next.js 版仍可用：`npm run dev:next`。

环境变量：在 `.env.local` 配置 `API_KEY`（兼容读取 `DEEPSEEK_API_KEY`）。

验收：

```bash
npm test
npm run test:static-engine
npm run css:build
```

黄金用例：`105 / 789 / 267` 应得到下卦乾、上卦巽、第三爻动，本卦“风天小畜”。

## 五个人如何在此基础上迭代

1. 开发负责人：维护 `src/lib/gua-engine.ts`、`src/app/api/interpret/route.ts` 与 IndexedDB；`history-db.ts` 是自动历史，`plum-db.ts` 是主动梅花归档，不要合并。所有取卦改动必须先更新黄金用例和 384 状态测试。
2. 卜卦逻辑与提示词负责人：先在 `src/app/api/interpret/route.ts` 小步调整提示词并保存测试题；知识库准备好后，再把“模型自由解释”改为“检索材料后转译”，不要改程序计算结果。
3. UI 负责人 A：围绕 `/` 和 `/numbers` 优化问事与取数体验，保持五步术语不变，并同时检查 390px 和 1280px 宽度。
4. UI 负责人 B：围绕 `/result` 和 `/plum-tree` 优化卦象可读性、花朵分布与归档详情；交互按钮保持键盘可用、焦点可见。
5. 路演与产品负责人：维护 3 分钟演示脚本和固定测试问题，记录用户在哪一步犹豫、是否理解“观照而非预测”、是否愿意写下下一步。

## 推荐迭代顺序

第一轮先收集 10-20 次现场体验数据，只改文案、提示词和布局。第二轮由内容负责人交付经审核的精简卦象材料，开发接入知识库并增加引用来源。第三轮再根据真实留存决定是否做登录、云同步或复盘，MVP 阶段不要提前加入。

## 不应回加的内容

双模式、每日运势、积分/付费、电子寺庙、跪拜或摄像头交互、道士人格、语音输入、自由追问、定时提醒和 3/7 天复盘均不在当前 MVP 范围。
