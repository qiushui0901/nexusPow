---
name: nexuspow-archive
description: 需求流程结束后将 docs/ 下的文档和需求信息归档到知识库 wiki。当用户说"归档到知识库"、"沉淀到 wiki"、"archive"、"写入知识库"、"更新 wiki"时使用。
---

你正在执行工作流的**知识归档**步骤。

目标是把本次需求产生的文档和经验沉淀到对应的知识库 wiki 仓库中，让知识在项目之间流动复用。

## 前提条件

- 工作区中已有 `docs/` 目录（至少包含 design.md 或 plan.md）
- 工作区中已克隆了至少一个 wiki / documentation 仓库；nexuspow 默认位于 `documentation/<repo>/`，也兼容根目录下的 `team-wiki/`、`project-wiki/` 等历史布局
- 建议在 `nexuspow-test` 验收通过后执行本步骤

## 步骤

### 1. 读取工作区上下文

按顺序读取：

1. `MEMORY.md` — 了解本次需求的全貌：涉及的服务、仓库、环境、文档链接
2. `docs/` 目录下所有文件：
   - `docs/design.md` — 需求设计文档
   - `docs/plan.md` — 实现计划（含评审报告）
   - `docs/plan-review-notes.md` — 评审笔记
   - `docs/test-case-list.md` — 验收用例
3. `MEMORY.md` 中 `## Documents` 区块里的外部文档链接（需求文档、技术文档、API 文档）

整理出以下信息：
- 需求名称和目标
- 涉及哪些服务/仓库
- 核心技术决策和架构设计
- 关键经验和坑点（来自 `MEMORY.md` 的 Learnings）

### 2. 确定目标 wiki 和归档范围

检查工作区中有哪些已克隆的 wiki / documentation 仓库：

1. 优先查看 `MEMORY.md` 的 `## Documentation Repositories` 区块，其中的 `Local directory` 通常指向 `documentation/<repo>`。
2. 兼容历史工作区中的 `### Wiki docs` 区块。
3. 如果 MEMORY 没有记录，扫描 `documentation/` 以及工作区根目录下包含 `CLAUDE.md`/`AGENTS.md`、`SCHEMA.md`、`index.md`、`log.md` 的目录。

**逐个 wiki 处理**，对每个 wiki：

1. 读取该 wiki 的 `CLAUDE.md`（或 `AGENTS.md`）— 了解该 wiki 的维护规则
2. 读取该 wiki 的 `SCHEMA.md` — 了解内容格式规范
3. 读取该 wiki 的 `index.md` — 了解已有哪些页面
4. 读取该 wiki 的 `log.md` 最近 30 条 — 避免重复

根据 wiki 的维护规则判断：本次需求的哪些知识应该归入该 wiki。

> 不是所有内容都适合归入每个 wiki。一个需求可能只与其中一个 wiki 相关，也可能与多个都相关。如果本次需求与某个 wiki 完全无关，跳过该 wiki。

### 3. 与用户确认归档计划

在实际写入 wiki 之前，向用户展示归档计划：

```
归档计划
─────────────────────────────
目标 wiki：<wiki名称>

新建页面：
  - <页面路径> — <简述内容>

更新页面：
  - <页面路径> — <简述变更>

原始资料：
  - raw/articles/<文件名> — <来源说明>

跳过的 wiki：
  - <wiki名称> — 原因：<与本次需求无关>
─────────────────────────────
```

等待用户确认后再执行。

### 4. 执行归档

按照 wiki 的维护规则执行写入。**严格遵守每个 wiki 自己的规范**：

#### 4.1 保存原始资料

将 `docs/` 下的文件作为原始来源材料保存到 wiki 的 `raw/` 目录：

- `docs/design.md` → `raw/articles/<需求名称>-design.md`
- `docs/plan.md` → `raw/articles/<需求名称>-plan.md`
- 其他有价值的文档同理

如果 `MEMORY.md` 中有外部文档链接（协作文档等），将链接信息记录到 raw 文件的 sources 字段中。

#### 4.2 新建或更新 wiki 页面

根据 wiki 的 SCHEMA.md 规范：

- **按照该 wiki 的目录结构和页面类型规则放置文件**
  - team-wiki 使用 `entities/` `concepts/` `procedures/` 顶层结构
  - project-wiki 使用 `bounded-contexts/<context>/` DDD 结构
- **填写完整的 frontmatter**（title、created、updated、type/ddd_type、tags、sources）
- **每个页面至少 2 个 `[[wikilinks]]` 出站链接**
- **tags 必须在 SCHEMA.md 的 taxonomy 中已定义**

写入内容原则：
- 记录"理解"，不复制代码
- 写"满足条件 A 时系统走路径 B，原因是 C"，不贴具体代码行
- 关键技术决策和架构选型要记录原因（why），不仅是结果（what）
- Learnings 中的经验转化为 wiki 知识时，要补充上下文使其独立可理解

#### 4.3 更新索引和日志

每个被修改的 wiki 都必须：

1. 更新 `index.md` — 新页面登记到正确的分类下
2. 追加 `log.md` — 记录本次归档操作：

```markdown
## [YYYY-MM-DD] ingest | 需求归档：<需求名称>
- 新建：<新建的页面列表>
- 更新：<更新的页面列表>
- 原始资料：<保存到 raw/ 的文件列表>
- 来源：工作区 docs/ 目录 + MEMORY.md
```

### 5. 提交变更

对每个修改过的 wiki 仓库：

1. `git add .` — 暂存所有变更
2. `git commit -m "ingest: 归档需求「<需求名称>」的文档和经验"` — 提交
3. **提交前向用户确认是否 push**
4. 如果用户确认，执行 `git push`

### 6. 输出归档报告

完成后向用户报告：

```
归档完成
─────────────────────────────
<wiki名称>：
  - 新建 N 个页面
  - 更新 N 个页面
  - 保存 N 份原始资料
  - 已提交：<commit hash>
  - 已推送：是/否

<wiki名称>：
  ...
─────────────────────────────
```

## 关键原则

- **尊重 wiki 规则** — 每个 wiki 有自己的 CLAUDE.md 和 SCHEMA.md，严格按其规则写入，不用一套通用模板套所有 wiki
- **先存原始资料，再写知识页** — 保持来源可追溯
- **不过度归档** — 只归档有长期价值的知识，临时性的调试记录不需要入库
- **不重复建页** — 先检查 index.md，已有相关页面时更新而非新建
- **确认再写入** — 归档计划必须经用户确认，不静默写入 wiki
- **确认再推送** — git push 前必须经用户确认
