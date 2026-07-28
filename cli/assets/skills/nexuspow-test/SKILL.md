---
name: nexuspow-test
description: nexuspow unified testing entry. Strict workflow, read docs/design.md and docs/test-case-list.md when present, create or append docs/checklist.md, execute checks with user-provided test data when needed, and produce docs/qa-report.md. Use when the user asks to test, QA, validate, run API tests, or produce a QA report.
---

# nexuspow-test

你正在执行 nexuspow 的测试总入口。

## 固定输入输出

严格遵守：

- 设计输入：`docs/design.md`
- 验收契约输入：`docs/test-case-list.md`（若存在，必须消费；若不存在，从设计生成 checklist）
- 影响分析输入：`docs/impact-notes.md` 或 `docs/plan.md` 的 Evidence / Impact 段（若存在，必须消费）
- 计划 / 执行清单产物：`docs/checklist.md`
- 执行 / 结论产物：`docs/qa-report.md`

## 子流程

| 场景 | 子流程 |
| --- | --- |
| 从设计文档生成测试 checklist | `nexuspow-test/test-plan/SKILL.md` |
| 需要测试数据、账号、环境参数或请求体时向用户收集输入 | `nexuspow-test/data-generate/SKILL.md` |
| 按 checklist 执行通用验收和 API / 接口类检查，并写入 QA 报告 | `nexuspow-test/execution/SKILL.md` |

## 默认路径

1. 读取 `docs/design.md`。
2. 如果存在 `docs/test-case-list.md`，先读取它，并把其中所有 `待测` / `失败` / `阻塞` 的用例纳入本轮 `docs/checklist.md`；不要只根据 design 重新生成。
3. 如果存在影响分析，只把 `EXACT` / `SAME_FILE` 归入“确定影响”；`HEURISTIC` 单列为推测风险；把 `UNRESOLVED` 风险转成标注为“探索性”的检查项。`NOT_AVAILABLE` 时按 warning 中的文件级差异设计降级回归。
4. 新建或追加 `docs/checklist.md`；如果文件已存在，只追加尚未覆盖的新检查项，不覆盖已有内容。
5. 通过 `nexuspow-test/execution` 执行检查；公司内部接口检查优先使用项目已有 API 测试工具。
6. 生成或更新 `docs/qa-report.md`，并在 Source 中记录是否消费了 `docs/test-case-list.md` 和影响分析。

NEXUS 给出的“建议回归入口”只是测试范围建议。在实际执行并得到证据前，不得把它写成“已通过”或任何测试结果。
NEXUS 使用服务端已索引副本；测试必须在本机工作区执行，未 push 的本地修改不能用 NEXUS impact 结果替代实际回归。

## 数据输入原则

- 测试数据不由通用 Skill 自动生成。
- 需要数据时，向用户提出最小必要问题，例如环境、账号、对象 ID、请求体、入口 URL、鉴权方式。
- 用户提供的数据只写入 `docs/qa-report.md` 的“输入记录/脱敏摘要”中。
- 不把固定身份标识、项目私有对象、专用接口路径或项目私有枚举沉淀进 Skill。

## 安全边界

- 不创建生产数据。
- 不调用生产写接口。
- 不打印或持久化 token、cookie、Authorization、密码、验证码或个人敏感信息。
- 不修改源代码或降低验收标准。
