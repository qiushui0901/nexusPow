---
name: nexuspow-test/execution
description: Execute docs/checklist.md, including API checks, and write docs/qa-report.md. Ask the user for required test data when checklist inputs are missing.
---

# nexuspow-test/execution

你正在执行 nexuspow 工作流中的**QA 执行**步骤。这是 checklist 的唯一执行入口，也负责接口 / API 类检查。

## 固定输入输出

严格遵守：

- 输入 1：`docs/design.md`
- 输入 2：`docs/checklist.md`
- 输入 3：`docs/test-case-list.md`（若存在，作为验收契约参考）
- 输出：`docs/qa-report.md`

如果 `docs/checklist.md` 不存在，先运行 `nexuspow-test/test-plan` 生成 checklist。若 `docs/test-case-list.md` 存在，执行时必须确认 checklist 已覆盖其中未通过的验收用例；否则先补充 checklist。

## 数据输入策略

执行检查时，如果 checklist 的 `前置输入` 缺少具体值：

1. 暂停对应检查。
2. 先查看 `docs/checklist.md` 的 `User Inputs Needed`。
3. 如果仍缺少具体值，向用户索要最小必要输入。
4. 用户提供后继续执行。
5. 只在 `docs/qa-report.md` 中记录脱敏摘要，不写入新的数据文件。

接口检查需要环境、请求体、对象 ID、账号、鉴权或其他参数时，也遵守以上策略。

不要自行编造环境、账号、对象 ID、请求体、URL、接口参数、接口元数据或鉴权信息。

## API 检查准入

接口进入执行必须同时满足：

1. checklist 中明确要求执行该接口检查，或用户本轮明确指定。
2. 能确认接口名称、协议、请求结构、目标环境和安全边界。
3. 请求数据来自用户输入、checklist、schema 或明确的测试数据。

不能执行：

- 生产写接口。
- 不可逆副作用接口，除非用户明确授权且环境为测试环境。
- 无法确认目标环境或请求结构的接口。
- 需要敏感凭证但用户未提供安全执行方式的接口。

## 公司内部 API-Test 最小方案

接口检查优先使用项目已有的 API 测试工具。不要把某个具体平台的完整流程搬进本 Skill；只保留可执行闭环：

1. 补齐最小输入。
   - 通用：service identifier、VRegion、协议、IDL 版本、目标环境或 address、zone、idc、cluster。
   - HTTP：method、path、headers/query/body。
   - RPC：func_name、req_body、必要的 rpc_context。
2. 接口不明确时，用 `query-service-apis` 查询并让用户确认唯一接口。
3. 请求结构不明确时，用 `get-service-api-schema` 获取 schema，再向用户确认实际测试值。
4. 执行请求。
   - HTTP 使用 `do-http-request-v5`。
   - RPC 使用 `do-rpc-request-v5`。
5. 如果响应里有 log_id，并且当前 VRegion 支持，用 `analyze-result` 辅助分析。
6. 只把执行摘要、log_id / history_id / 链接、字段断言和结论写入 `docs/qa-report.md`。

执行约束：

- 不自动替用户决定测试数据，除非用户明确要求。
- 不自动创建权限申请或工单；无权限时记录为 `阻塞`，并给出 permission link。
- 项目 API 测试工具不可用、参数缺失或接口无法唯一确认时，记录为 `阻塞`。
- 首次执行生产环境接口、写接口或有副作用接口前，必须向用户确认。

## API 执行记录

每个接口检查写入 `docs/qa-report.md` 时，证据中必须包含可获得的关键字段：

- `CheckID`
- 环境
- 接口
- 请求摘要
- 响应摘要
- 执行 ID / trace ID / log ID / 平台报告链接
- 字段断言结果
- 失败或阻塞原因

不要在报告中写入原始 token、cookie、Authorization、密码、验证码或个人敏感信息。

## 字段断言

断言必须来自 `docs/checklist.md`、schema 或用户输入。支持：

- `equals`
- `not_equals`
- `exists`
- `not_exists`
- `contains`
- `in`
- `match_regex`
- `greater_than`
- `less_than`

## 执行规则

- 只能执行测试和验证，不能修改源代码。
- 可以运行本地测试命令、构建、lint、只读检查、页面验证和安全的接口检查。
- 写接口或有副作用操作必须确认是测试环境，并且用户明确授权。
- 不打印或持久化 token、cookie、Authorization、密码、验证码或个人敏感信息。
- 阻塞项要记录为 `阻塞`，不要伪装成通过或失败。

## docs/qa-report.md 结构

必须使用以下结构：

```markdown
# QA Report

## Source

| 字段 | 值 |
|---|---|
| 输入设计 | `docs/design.md` |
| 输入 checklist | `docs/checklist.md` |
| 输入验收契约 | `docs/test-case-list.md`（若存在） |
| 执行时间 |  |
| 结论 | 通过 / 不通过 / 阻塞 |

## Input Records

| InputID | 用途 | 用户提供摘要 | 敏感信息处理 | 关联 CheckID |
|---|---|---|---|---|

## Results

| CheckID | 状态 | 证据 | 失败 / 阻塞原因 | 后续建议 |
|---|---|---|---|---|

## Findings

| FindingID | 严重度 | 问题 | 证据 | 建议 |
|---|---|---|---|---|

## Final Conclusion

<!-- 明确写：通过 / 不通过 / 阻塞，并说明原因 -->
```

状态只允许：

- `通过`
- `失败`
- `阻塞`
- `跳过`

## 输出前自检

- [ ] 没有修改源代码或降低验收标准。
- [ ] 每个 P0/P1 checklist 项都有结果或明确阻塞原因。
- [ ] 用户提供的数据已脱敏摘要记录。
- [ ] 结果已写入 `docs/qa-report.md`。
