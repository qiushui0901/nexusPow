---
name: nexuspow-implement
description: 按照 design.md 的设计方案和 plan.md 的任务列表完整实现所有功能，并实时更新任务进度。当用户说"开始实现"、"开始编码"、"按计划实现"、"implement"、"开始开发"、"执行计划"时使用。
---

你正在执行工作流的**编码实现**步骤。

目标是按照 `docs/design.md` 和 `docs/plan.md` 中的任务列表，依次完整实现所有功能，并实时更新任务进度。

## 步骤

### 1. 读取计划

读取 `docs/design.md` 和 `docs/plan.md`，了解任务列表、约束与假设、解决方案设计。

实现前执行验收契约 Gate：

- 如果缺少 `docs/test-case-list.md`，先停止并提示用户运行 `nexuspow-write-case-list` 生成验收契约；不要直接开始编码。
- 如果缺少 `docs/plan-review-notes.md`，提示建议先运行 `nexuspow-plan-review`；只有用户明确确认跳过评审时才继续。
- 读取 `docs/test-case-list.md`，把其中的通过条件作为实现完成后的自测基准。

### 1.1 NEXUS Impact Gate

在开始任何编码任务前：

1. 从 `docs/plan.md`、`docs/design.md` 和用户描述中提取拟修改的主要模块或符号。
2. 从 `MEMORY.md` 读取 NEXUS Code project ID、Indexed commit 和本地仓相对路径；缺失的 project ID 必须先问用户，不得猜测。
3. 明确本机 clone 与 NEXUS 索引仓是两个副本：NEXUS MCP 只读，不会修改本机或服务端仓库；未 push 的本地修改不会出现在 NEXUS 图和 impact 中。
4. 调用 `nexus_search_code` 定位代码证据，再对主要符号调用 `nexus_impact_analysis`（symbol 模式）。使用 commit 模式时，先核对目标 commit 与 MEMORY 的 Indexed commit；不一致时先警告用户。
5. 把结果写入 `docs/impact-notes.md`，严格按 NEXUS 置信度区分：
   - 确定影响：仅 `EXACT` / `SAME_FILE`，带 `code:*` 等证据 ID
   - 推测影响：`HEURISTIC`，必须单列，不得写成已确认
   - `UNRESOLVED`：反射、DI、重名歧义等，不计入确定影响
   - `NOT_AVAILABLE`：目标 commit 无图快照；只记录文件级差异和 warning
   - 建议回归入口
6. NEXUS 不可用时，写 `NEXUS_UNAVAILABLE: <reason>`，并停止等待用户确认是否“跳过影响分析”。

Impact Gate 未完成且用户未显式跳过时，不得进入编码。用户明确跳过后，把跳过决定和风险写入 `docs/plan.md`。

### 2. 依次实现每个任务

按任务列表顺序逐一实现：

- 开始一个任务前，将 `plan.md` 对应行状态更新为 `进行中`
- 完成一个任务后，立即将状态更新为 `已完成`
- 每个任务完成后，运行相关的本地检查、测试或验证，确认无误再继续下一个
- 只修改本机工作区中的可写 clone；不得通过 NEXUS MCP 写代码，也不得把 NEXUS 索引仓描述为当前工作树

> 所有工作由你自己完成，不要将任务委托给其他代理。

### 3. 完成后

全部任务实现完毕后，向用户报告实现摘要，说明：
- 完成了哪些任务
- 有无值得注意的技术决策或偏差

提示下一步可以运行 `/nexuspow-test` 进行验收。
