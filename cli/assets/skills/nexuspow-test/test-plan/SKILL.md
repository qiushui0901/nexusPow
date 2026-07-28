---
name: nexuspow-test/test-plan
description: Read docs/design.md and create or append docs/checklist.md. Use when the user asks to generate a test plan, test cases, QA checklist, acceptance checklist, or analyze how to test a design.
---

# nexuspow-test/test-plan

你正在执行 nexuspow 工作流中的**checklist 生成**步骤。

## 固定输入输出

严格遵守：

- 读取设计输入：`docs/design.md`
- 若存在，读取验收契约输入：`docs/test-case-list.md`
- 只新建 / 追加：`docs/checklist.md`

如果 `docs/design.md` 不存在，停止并要求用户先补充设计文档。

如果 `docs/checklist.md` 已存在，必须保留已有内容，只追加新增范围、检查项、用户输入项和风险项。

## 目标

把 `docs/design.md` 和已有 `docs/test-case-list.md` 转成可执行、可追踪、可验收的测试 checklist。这里的“测试用例”也统一表达为 checklist 条目；如果 `docs/test-case-list.md` 已存在，它是实现前验收契约，必须优先覆盖，不得遗漏。Checklist 负责回答：

- 需要验证哪些能力。
- 每项检查怎么执行。
- 需要用户补充哪些测试数据或环境信息。
- 每项检查的通过条件是什么。

## docs/checklist.md 结构

必须使用以下结构：

```markdown
# QA Checklist

## Source

| 字段 | 值 |
|---|---|
| 输入文档 | `docs/design.md` |
| 生成时间 |  |

## Scope

| ScopeID | 范围 | 优先级 | 来源 | 不测范围 / 备注 |
|---|---|---|---|---|

## Checklist

| CheckID | ScopeID | 类型 | 检查项 | 前置输入 | 执行方式 | 期望结果 | 状态 |
|---|---|---|---|---|---|---|---|
| CK-001 | S-001 | 功能 | ... | ... | ... | ... | 待执行 |

## User Inputs Needed

| InputID | 用途 | 必要性 | 需要用户提供什么 | 关联 CheckID |
|---|---|---|---|---|

## Risks And Blockers

| RiskID | 风险 / 阻塞 | 影响 | 建议处理 |
|---|---|---|---|
```

## Checklist 规则

- `CheckID` 使用 `CK-001` 递增。
- `ScopeID` 使用 `S-001` 递增。
- 如果 `docs/checklist.md` 已存在，先读取现有编号，新条目从当前最大编号的下一个开始追加。
- 不覆盖、重排、删除或重写已有 checklist 内容。
- 追加时只补充设计文档或 `docs/test-case-list.md` 中新出现、尚未覆盖的检查点，避免重复创建等价检查项。
- 如果 `docs/test-case-list.md` 存在，每个未通过的用例都必须能追溯到一个或多个 CheckID；不要只生成 design 派生检查项。
- 类型可选：`功能` / `接口` / `边界` / `异常` / `回归` / `兼容` / `体验` / `文档` / `配置`。
- 初始状态统一为 `待执行`。
- 如果某项检查需要测试数据、账号、环境、请求体、URL 或对象 ID，在 `前置输入` 和 `User Inputs Needed` 中写清楚。
- 接口类检查只记录最小必要信息：service identifier、VRegion、协议、接口名或 HTTP method/path、IDL 版本、目标环境或 address、请求体/参数来源、断言。
- 不编造任何项目私有数据、接口、账号、环境或 ID。
- 不在 checklist 中写入 token、cookie、密码、验证码等敏感信息。

## 完成后

回复用户：

- 已新建或追加 `docs/checklist.md`。
- P0/P1 检查项数量。
- 需要用户补充的输入项。
- 下一步可运行 `nexuspow-test/execution`，执行结果会写入 `docs/qa-report.md`。
