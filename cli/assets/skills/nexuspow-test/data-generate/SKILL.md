---
name: nexuspow-test/data-generate
description: Collect required test data from the user for docs/checklist.md checks. Do not generate data files; record sanitized input summaries in docs/qa-report.md.
---

# nexuspow-test/data-generate

这个子流程只负责在执行测试前，基于 `docs/checklist.md` 向用户收集必要测试输入。

## 固定输入输出

- 输入：`docs/design.md`
- 输入：`docs/checklist.md`
- 输出：`docs/qa-report.md` 中的 `Input Records`

## 使用场景

当 checklist 中存在 `User Inputs Needed`，或执行测试时缺少以下信息时使用：

- 测试环境
- 测试账号或身份信息
- 对象 ID
- 请求参数或请求体
- 页面入口 URL
- 鉴权方式
- 其他执行某个 `CheckID` 必需的数据

## 规则

1. 只向用户索要最小必要输入。
2. 不自行创建、推断或复用测试数据。
3. 不把用户提供的敏感原文写入文件。
4. 只在 `docs/qa-report.md` 中记录脱敏摘要。
5. 如果用户无法提供，相关 `CheckID` 在 `qa-report.md` 中标记为 `阻塞`。

## Input Records 格式

写入或更新 `docs/qa-report.md`：

```markdown
## Input Records

| InputID | 用途 | 用户提供摘要 | 敏感信息处理 | 关联 CheckID |
|---|---|---|---|---|
```

## 输出

完成后告诉用户：

- 已收集哪些输入。
- 哪些输入仍缺失。
- 哪些 `CheckID` 可以继续执行。
