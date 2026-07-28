---
name: nexuspow-brainstorm
description: "把粗略想法打磨成清晰的需求文档与技术方案。当用户提到:新建/添加功能、重构、'想想/讨论/方案/帮我设计/做一个'时使用,即使没明说'脑暴'或'设计'。产物为 docs/proposal.md(why/what)+ docs/design.md(how),供 /nexuspow-plan 消费;轻量档可只产出 docs/design.md。"
---

# Nexuspow Brainstorm

把用户的粗略想法转成可规划、可验收的需求与设计文档。先理解上下文,再逐题澄清,最后落盘 spec 并进入 `/nexuspow-plan` 闸口。

## Hard Gate

在用户批准设计前,禁止执行以下动作:

- 调用实现类 skill
- 编写或修改业务代码
- 初始化项目脚手架
- 执行任何实现、部署、测试或发布动作

即使任务看起来很小,也必须先完成本 skill 的脑暴流程。小改走轻量档,但不得跳过 Hard Gate 和 Self-Review。

## NEXUS Evidence Pass

在完整档或轻量档写入任何 proposal/design 之前，必须先完成：

1. 读取 `MEMORY.md` 的 `## NEXUS Knowledge Service`，获取 `Project ID`、`Business version` 和启用状态；缺失时先问用户，不得猜测。
2. 若 `Enabled: NO`，在本轮文档记录 `NEXUS_UNAVAILABLE: disabled in MEMORY.md` 后继续。
3. 其他情况下调用 `nexus_search_requirements`（query 使用用户问题）；已知 featureId 时再调用 `nexus_wiki_page`。
4. 调用失败或无权限时，在文档记录 `NEXUS_UNAVAILABLE: <reason>` 并标明不确定性，不得假装已经检索。
5. 有命中时记录稳定证据 ID（如 `requirement:*`）及其约束；无命中时明确写 `none`，不要把推测写成已确认需求。

完整档把结果写入 `docs/proposal.md` 的 `## NEXUS Evidence`；轻量档写入 `docs/design.md` 的同名章节。

## 1. 路由

按顺序判定流程档位:

1. 涉及鉴权、计费、合规、资金时,强制走完整档。
2. 用户输入包含 description 中的触发词,或包含 `重做`、`不确定` 时,走完整档。
3. 其他明确小改走轻量档。

关键词列表与 description 触发词保持一致,以 description 为准。

向用户公示路由结果一行,格式示例:

```text
已识别为完整档(原因:涉及计费)。
```

允许用户用“完整脑暴”或“轻量就行”显式覆盖,但不得覆盖安全敏感场景的完整档要求。

## 2. 完整档流程

按顺序执行 2.1 至 2.8。每一步完成后再进入下一步。

### 2.1 探查项目上下文

- 阅读工作区记忆、现有文档、仓库结构和最近提交。
- 判断用户描述是否包含多个相互独立的子系统。
- 如包含多个独立子系统,先建议拆成多个子项目,并只对第一个子项目继续脑暴。
- 记录并沿用现有代码、文档和团队约定。

### 2.2 澄清提问

先执行 Reframe 探针,再做澄清。

Reframe 探针格式:

```text
你说的是 [用户字面表述],我理解你真正想解决的问题是 [一句重述],对吗?
```

处理 Reframe 回复:

- 用户回答“对”或“差不多”时,进入澄清问答。
- 用户回答“不完全”或给出修正时,按修正重新 Reframe,直到对齐。

澄清规则:

- 一次只问一个问题。
- 最多问 5 题。
- 优先使用交互式选择工具提问。
- 多选题提供 2-3 个互斥选项。
- 推荐项放第一位,标签加 `(Recommended)`。
- 每个选项的 `description` 只写一句取舍说明。
- 需要自由输入时,使用工具自带的 Other 入口。
- 短答题要求用户用不超过 5 个词回答。

交互式工具不可用时,使用文本兜底格式:

```markdown
- A. <选项名>: <一句说明>
- B. <选项名>: <一句说明>

**推荐:** <选项名> - <1-2 句理由>
```

短答题兜底格式:

```markdown
**建议:** <answer> - <1-2 句理由>
```

用以下 taxonomy 做内部覆盖度自查,不要逐项展示给用户:

- Functional Scope
- Domain Data Model
- Interaction & UX
- NFR
- Integration
- Edge Cases
- Constraints & Tradeoffs
- Terminology
- Completion Signals

执行 push back:

| 类型 | 触发条件 | 动作 |
|---|---|---|
| Soft push back | 用户回答会明显复杂化设计 | 反对一次,要求给出复杂化理由 |
| Soft push back | 用户跳过回滚 / 灰度 / 降级 | 提醒并要求确认 |
| Soft push back | 已有简单方案却引入新模块 | 要求说明必要性 |
| Hard block | 鉴权 / 计费 / 合规 / 资金缺少安全考量 | 停止推进,要求补齐安全约束 |

### 2.3 收敛 MVP wedge

把功能点分成三类:

| 档位 | 含义 | 约束 |
|---|---|---|
| must-have | 本次必交付 | 最多 3 项 |
| nice-to-have | 本次能做就做 | 不限 |
| can-defer | 后续再做 | 不限 |

当 must-have 超过 3 项时,必须询问:

```text
这个范围本期内做完吗?能不能切出最窄的一片 wedge,1-2 周可上线、可被真实用户用起来?
```

除非用户明确拒绝拆期并给出理由,否则继续切分到 must-have 不超过 3 项。

### 2.4 提出备选方案

给出 2-3 个方案。把推荐方案放在第一位。

每个方案必须包含:

- 思路:1-2 句。
- 权衡:优势与代价。
- 相对复杂度:S、M、L 或 XL。
- 复杂度信号:复杂度为 M/L/XL 时,列出 touch 文件数、是否动数据库、是否动协议、是否新增依赖。

禁止给绝对工时,例如 `X 人日`、`Y 周` 等具体时间。

### 2.5 呈现设计并分批获批

完整档按以下节奏呈现设计:

1. 单独呈现架构,获得用户批准后继续。
2. 单独呈现数据流,获得用户批准后继续。
3. 合并呈现组件拆分、错误处理和测试,让用户一次反馈。

设计应覆盖 5 个部分:

- 架构
- 组件拆分
- 数据流
- 错误处理
- 测试

需要暂存未决问题时,使用占位符:

```text
[NEEDS CLARIFICATION: <具体问题>]
```

占位符约束:

- 单份 design 中最多保留 3 个占位符。
- 超过 3 个时,立即追加澄清轮。
- 写入文件前必须清零所有占位符。

### 2.6 写入完整档文档

设计过程允许临时存在最多 3 个 `[NEEDS CLARIFICATION]`(见 2.5),但落盘前必须全部解决。

写入前先检查 pending content:

```text
grep -c "[NEEDS CLARIFICATION]" <pending content>
```

检查结果必须为 0。否则回到 2.5 补澄清,不要落盘。

创建或更新两份文件:

- `docs/proposal.md`:记录 why / what。
- `docs/design.md`:记录 how。

`docs/proposal.md` 使用以下结构:

```markdown
# <项目名> Proposal

## 1. 背景与问题
<reframe 后真正要解的问题。引用用户原话 + 你的重述>

## 2. 目标(Goals)与非目标(Non-Goals)
- Goals:...
- Non-Goals:<2.3 标注的 can-defer 项>

## 3. MVP 范围(must-have)
- M1:...(对应验收契约)
- M2:...
- M3:...

## 4. 验收契约(EARS 句式)
- WHEN <condition> THEN the system SHALL <behavior>
- WHEN <condition> THEN the system SHALL CONTINUE TO <existing behavior>

## 5. 风险与回滚降级
- 风险 / 回滚 / 降级

## 6. Push back 记录
<本轮 agent 主动 push back 过的点 + 用户给出的理由>

## NEXUS Evidence

| ID | Source | Excerpt / note |
|----|--------|----------------|
| requirement:N / none | NEXUS | ... |

- Coverage notes:
- Gaps / conflicts:
- NEXUS_UNAVAILABLE: <仅在不可用时填写原因>
```

`docs/design.md` 使用以下结构:

```markdown
# <项目名> Design

## 1. 架构
## 2. 组件拆分
## 3. 数据流
## 4. 错误处理
## 5. 测试策略
## 6. 实施复杂度与里程碑
<对应 2.4 选定方案的 S/M/L/XL 与复杂度信号>
```

如果可用,使用 `elements-of-style:writing-clearly-and-concisely` 润色。

如果当前目录是 git 仓库且用户要求提交,再创建提交;否则不要主动提交。

### 2.7 执行 Spec Self-Review

落盘后逐项检查并输出 PASS 或 WARN:

| 维度 | 检查方式 |
|---|---|
| Placeholder | `grep -c "[NEEDS CLARIFICATION]\|TBD\|TODO" docs/proposal.md docs/design.md` 必须为 0 |
| Consistency | proposal 的 must-have 与 design 的组件、数据流、测试互相对齐 |
| Scope | must-have 不超过 3 项 |
| Ambiguity | 需求不存在明显双解释 |

输出格式:

```text
Spec Self-Review:
[PASS] Placeholder:0 残留
[PASS] Consistency:章节无矛盾
[WARN] Scope:must-have 4 项(超过 3 上限),是否拆期?
[PASS] Ambiguity:无双解释需求
```

处理 WARN:

- Placeholder WARN:必须修复到 0,不得让用户承担。
- 其他 WARN:修复,或取得用户显式确认“我知道,先这样”。
- 修复后回到对应阶段,重新落盘并重新 Self-Review。
- 只有全部 PASS 或用户显式承担所有非 Placeholder WARN 后,才能进入审阅闸口。

### 2.8 进入用户审阅闸口

向用户给出三选一:

```markdown
Spec 已写入 `docs/proposal.md` 与 `docs/design.md`,Self-Review 已通过。

**下一步建议:**
- 输入 **`/nexuspow-plan`** 或回复“继续 / ok / 看起来不错”等,进入实现规划阶段(推荐)
- 直接告诉我要修改的内容,我会改 spec 并重新 Self-Review
- 输入 **stop**,本轮到此为止
```

按用户回复分支处理:

- Proceed:用户输入 `/nexuspow-plan`、`ok`、`继续`、`好`、`proceed`、`looks good`、`approved` 等肯定语义时,进入 `/nexuspow-plan`。
- Revise:用户提出修改点时,修改文档,重新执行 Self-Review,再给出三选一。
- Stop:用户输入 `stop`、`暂停`、`先这样` 时,结束本轮;下一轮除非用户重新调用 `/nexuspow-brainstorm` 或明确说“继续之前的脑暴”,否则不要自动恢复。
- Ambiguous:用户意图不明确时,简短作答并重新呈现三选一;不要猜测推进。

## 3. 轻量档流程

用于明确小改、无安全敏感词、无模糊词的需求。

### 3.1 探查上下文

执行 2.1 的上下文探查。

### 3.2 极简澄清

- 只问阻塞设计的问题。
- 最多问 2 题。
- 如果可以直接写出 design,跳过澄清。

### 3.3 一次性呈现极简设计

直接呈现以下结构,不分批获批:

```markdown
## 这次要做什么
<1 段,Goals + 验收契约>

## 方案
<1 段,选定方向 + 复杂度 S/M/L>

## 风险点(如有)
<1-2 行>
```

### 3.4 写入轻量档文档

只创建或更新 `docs/design.md`。

遇到以下任一情况时,升级为完整档:

- 涉及多个团队 review。
- must-have 不少于 2 项且各自有独立验收契约。
- 用户要求严格审查或完整设计。

触发升级时,重置到 2.2 重做完整档澄清,不要继续在轻量档里补成半完整档。

### 3.5 执行轻量档 Self-Review

只检查 Placeholder:

```text
Self-Review:
[PASS] Placeholder:0 残留
```

出现 Placeholder WARN 时必须清零。用户要求严格审查时,升级为完整档 Self-Review。

### 3.6 进入用户审阅闸口

复用 2.8 的三选一闸口。轻量档文案改为:

```markdown
Spec 已写入 `docs/design.md`,Self-Review 已通过。
```

## 4. 完成后的允许动作

脑暴完成后,只允许进入 `/nexuspow-plan`。

禁止在本 skill 后直接调用以下类型的 skill 或动作:

- `/nexuspow-implement`
- `/nexuspow-review`
- `/nexuspow-test-design`
- 任意实现、测试、部署、发布动作

## 5. 执行检查清单

每次使用本 skill 时,按以下清单自查:

- 已公示完整档或轻量档路由结果。
- 已完成 NEXUS Evidence Pass，或在文档中记录了 `NEXUS_UNAVAILABLE`。
- 已先做 Reframe 探针。
- 已一次只问一个问题。
- 已优先使用交互式选择题。
- 已把 must-have 控制在最多 3 项,或取得用户显式承担。
- 已对复杂化、跳过回滚/灰度/降级、安全缺口执行 push back。
- 轻量档触发升级时,已重置到完整档澄清。
- 已在审阅闸口只引导进入 `/nexuspow-plan`、修订或停止。
