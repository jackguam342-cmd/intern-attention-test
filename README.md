# 细心度测试 · 4 分钟

实习生面试用的细心度测评小工具。纯前端,3 个测试环节,总时长 ~4 分 20 秒。

## 测试结构

| 环节 | 测试内容 | 时长 | 权重 |
|------|---------|-----:|----:|
| 1 · 找不同 | 4 轮二选一对比,每轮 15 秒上限 | 60s | 25% |
| 2 · 指令陷阱 | 一张含 8 条指令的表单,埋点检测每条是否遵守 | 75s | 40% |
| 3 · 数据校对 | 12 行订单表埋 6 处错误,候选人标记 | 90s | 35% |

## 评分维度

- **T1 环节 1**: 答对 + 反应速度(每轮 25 分,共 100)
- **T2 环节 2**: 8 项检查,每项 12.5 分。低于 50 分自动打标"⚠ 不读指令"
- **T3 环节 3**: Precision/Recall 算 F1 × 100。同时记录命中/误报/漏报数

输出含候选人姓名(可选)、总分、三项分项、T2 每条指令通过情况、T3 P/R 明细。可一键导出 JSON 给面试官存档。

## 本地预览

```bash
cd intern-attention-test
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000
```

或直接双击 `index.html`(部分浏览器对 file:// 协议下的 JS 模块有限制,推荐用 http server)。

## 部署到 GitHub Pages

```bash
cd intern-attention-test
git init
git add .
git commit -m "Initial commit: 4-min attention test for intern interview"
git branch -M main
git remote add origin https://github.com/<your-org>/<repo-name>.git
git push -u origin main
```

然后在 GitHub 仓库:
1. `Settings` → `Pages`
2. Source 选 `Deploy from a branch`
3. Branch 选 `main`,目录选 `/ (root)`
4. 保存。1-2 分钟后访问 `https://<your-org>.github.io/<repo-name>/`

## 文件结构

```
intern-attention-test/
├── index.html      # 页面骨架与文案
├── style.css       # 样式
├── app.js          # 状态机 + 题库 + 评分逻辑
└── README.md       # 本文件
```

题库直接写在 `app.js` 顶部三个常量:`T1_ROUNDS`, `T3_DATA`, `T3_ERRORS`。改题不需改其他文件。

## 反作弊提示

候选人理论上可以打开 DevTools 看 `app.js` 拿到所有答案。建议:
- 面试时通过 Zoom 共享屏幕做,面试官观察
- 或者一次性 link,做完即过期(需后端配合,目前版本未实现)
- 想完全防作弊建议接入 Strapi/某后端做服务端题库 + 一次性 token,本版本仅适合现场场景

## 已知边界

- 题库小(T1 仅 4 轮,T3 仅 1 张表)— 多个候选人会做相同题,有口口相传风险
- 解决方案:每月轮换题库(改 `app.js` 三个常量即可),或扩充至 8-10 个题库随机抽
