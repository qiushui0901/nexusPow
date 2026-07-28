---
name: nexuspow-plan
description: 制定实现计划，生成 plan.md。当用户说"制定计划"、"帮我规划"、"写一个 plan"、"开始规划"、"先做个计划"时使用。
---

你正在执行工作流的**阶段 1：澄清与规划**。

目标是在任何编码开始之前，通过提问澄清需求，生成一份具体可执行的计划文档。

## 步骤

### 1. 读取上下文

- 检查代码库、搜索相关文件、运行只读命令，先自行补充背景信息。
- 查看当前工作区中已有的需求/设计文档：
  - 若存在 `docs/proposal.md`：读取其中的 why / what、Goals / Non-Goals、MVP 范围和验收契约，并纳入计划。
  - 若 proposal/design 中存在 `## NEXUS Evidence`：将证据 ID、覆盖缺口和冲突带入计划，不得丢失。
  - 若存在 `docs/design.md`：读取其中的 how、架构、数据流、错误处理和测试策略。
  - **若 `docs/design.md` 存在**：可直接基于已确认设计制定计划，跳过向用户提问；但如果 `docs/proposal.md` 也存在，不得忽略 proposal 中的需求层信息。
  - **若两者都不存在**：使用 `question` 工具向用户提问，填补关键缺失信息。问题应具体且面向决策，避免泛泛而问，一次最多提 3 个问题。

读取 `MEMORY.md` 的 NEXUS Project ID / Business version。值缺失时先问用户，不得猜测。调用 `nexus_development_plan`，query 使用本次功能的一句话描述。

- 调用成功：只摘录与本次范围直接相关的建议、需求 ID、代码 ID 和风险警告。
- 调用失败或无权限：在 `docs/plan.md` 写 `NEXUS_UNAVAILABLE: <reason>` 后继续规划，不得伪造 NEXUS 结论。

### 1.1 需求清晰度Gate

`nexuspow-plan` 只负责把已经基本清晰的需求转成实现计划，不承担深度需求访谈。

如果没有 `docs/design.md`，且出现以下任一情况，不要硬写 `plan.md`：

- 缺失信息超过 3 个关键决策
- 问题之间存在明显依赖关系，需要沿决策树逐步澄清
- 目标、非目标、核心路径、边界、失败场景或成功标准仍不明确
- 用户是在表达想法、讨论方案、要求压力测试设计，而不是要求落地计划

此时应停止规划，提示用户先运行 `nexuspow-design` 进行拷问式澄清；不要用猜测补全关键需求。

### 2. 生成 plan.md

澄清完毕后，将计划写入 `docs/plan.md`（若文件已存在则覆盖）。

参考模板结构：

```markdown
# 计划文档

## 原始意图
<!-- 用户的原始需求，保持原文 -->

## 约束与假设
<!-- 澄清过程中确认的约束条件、技术选型、范围边界 -->

## 解决方案设计
<!-- 若已有 docs/proposal.md 和 docs/design.md，摘要 proposal 的需求目标/非目标/验收契约，并写“技术方案见 docs/design.md”且摘要核心技术决策；否则在此描述整体方案、架构思路和关键技术决策 -->

## Evidence & Impact Baseline

- Development plan summary: <!-- 来自 nexus_development_plan，保持有界 -->
- Key requirement IDs:
- Key code IDs:
- Open risks from NEXUS warnings:
- NEXUS_UNAVAILABLE: <!-- 仅在不可用时填写原因 -->

## 任务列表

| # | 任务描述 | 状态 |
|---|---------|------|
| 1 | ...     | 待开始 |

## 验收目标
<!-- 本次交付整体的验收标准 -->
```

任务列表状态可选值：`待开始` / `进行中` / `已完成`

### 3. 完成后

向用户展示生成的计划，说明下一步可以运行 `nexuspow-plan-review` 对计划进行评审。
