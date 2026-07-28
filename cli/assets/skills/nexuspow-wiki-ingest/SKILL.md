---
name: nexuspow-wiki-ingest
description: 将用户指定的文档摄入到工作区 wiki 中。用户说"把这个文档加到 wiki"、"摄入这篇文章"、"添加到知识库"、"ingest 到 wiki"、"把资料加进知识库"时使用此技能。
---

# nexuspow-wiki-ingest

把用户指定的文档加入指定的 wiki 仓库或目录。这个 skill 只负责触发和约束摄入流程；具体操作必须以 `<WIKI_PATH>/CLAUDE.md` 和 `<WIKI_PATH>/SCHEMA.md` 为准。

## Boundary with NEXUS

- This skill manages a **local / cloned documentation wiki** for the workspace.
- Company versioned product knowledge is served by **NEXUS Wiki** (`nexus_wiki_page`).
- Do not tell the user that local wiki ingest publishes to NEXUS.
- To promote facts into NEXUS, use the NEXUS draft/review/publish flow (human-approved).

## 前提确认

开始前确认这些参数：

1. SOURCE — 要摄入的资料，支持 URL、本地文件路径，或用户粘贴的文本。
2. WIKI_PATH — wiki 根目录，可以是 `wiki`、`xxxx-wiki` 或任意实际 wiki 仓库路径；未提供时优先从工作区 `MEMORY.md` 查找。
3. WORKSPACE_PATH — 可选。用于定位工作区 `MEMORY.md`；未提供时默认当前工作目录。
4. TITLE — 可选。资料标题；未提供时从文件名或 URL 推断。

如果 `<WIKI_PATH>` 中缺少 `SCHEMA.md`、`CLAUDE.md`、`index.md`、`log.md`，不要继续摄入；提示用户先运行 `nexuspow-wiki-init` 初始化 wiki。

---

## Step 1 — 定位并验证 wiki

如果用户没有明确给出 WIKI_PATH，按顺序尝试定位：

1. 读取工作区 `MEMORY.md`，从其中查找 wiki 路径。优先检查用户给出的 WORKSPACE_PATH 下的 `MEMORY.md`，否则检查当前工作目录或其父目录中的 `MEMORY.md`。
2. 在 `MEMORY.md` 中优先识别 `Wiki path`、`WIKI_PATH`、`Wiki directory`、`Knowledge base path` 等字段；如果路径是相对路径，按 `MEMORY.md` 所在目录解析。
3. 当前目录本身，如果它包含 `CLAUDE.md`、`SCHEMA.md`、`index.md`、`log.md`
4. 用户给出的目录本身，如果它包含这些 wiki 文件
5. 当前工作区或用户给出的工作区下，名称包含 `wiki` 的子目录，例如 `wiki/`、`product-wiki/`、`team-knowledge-wiki/`

如果找到多个候选 wiki 目录，不要猜测；让用户选择一个 WIKI_PATH。

确定 WIKI_PATH 后，确认以下文件存在：

- `<WIKI_PATH>/CLAUDE.md`
- `<WIKI_PATH>/SCHEMA.md`
- `<WIKI_PATH>/index.md`
- `<WIKI_PATH>/log.md`

`MEMORY.md` 只用于定位 WIKI_PATH，不用于决定摄入规则。不要根据目录名假设 wiki 一定叫 `wiki`；摄入时只读取最终确认的 `<WIKI_PATH>/CLAUDE.md`。

如果缺少任一文件，不要继续摄入；提示用户先运行 `nexuspow-wiki-init` 初始化 wiki。

---

## Step 2 — 读取 wiki 规则

开始任何修改前，按顺序读取：

1. `<WIKI_PATH>/CLAUDE.md`
2. `<WIKI_PATH>/SCHEMA.md`
3. `<WIKI_PATH>/index.md`
4. `<WIKI_PATH>/log.md` 最近 30 条

摄入时必须遵守 `<WIKI_PATH>/CLAUDE.md` 和 `<WIKI_PATH>/SCHEMA.md`；本 skill 只是执行入口，不覆盖 wiki 内规则。

---

## Step 3 — 获取并保存原始资料

按 `<WIKI_PATH>/CLAUDE.md` 的 Ingest 规则，先把资料保存到 `raw/` 对应子目录，不要直接把来源内容压缩成知识页。

保存位置建议：

- 文章、网页、粘贴文本：`raw/articles/`
- 论文：`raw/papers/`
- 会议逐字稿或访谈：`raw/transcripts/`
- 图片、PDF、二进制附件：`raw/assets/`

原始资料文件名使用小写字母、数字和连字符，建议包含日期，例如：

```text
raw/articles/YYYY-MM-DD-document-title.md
```

raw 文档建议包含最小 frontmatter：

```yaml
---
title: "<TITLE>"
created: YYYY-MM-DD
source_type: url | local_file | pasted_text | asset
source: "<原始 URL、文件路径或 stdin>"
---
```

然后在正文中保存可追溯的原始内容。后续所有知识页的 `sources` 字段都应引用这个 raw 路径。

如果 SOURCE 是需要登录的需要登录或授权的文档 URL，优先使用对应文档读取能力提取正文后再保存到 raw；不要把登录页 HTML 当正文摄入。

---

## Step 4 — 分析并更新 wiki 页面

读取刚保存的 raw 内容，结合 `index.md` 和已有页面判断应该新建还是更新。

执行规则：

1. 检索 `entities/`、`concepts/`、`comparisons/`、`procedures/` 中已有页面，避免重复建页。
2. 按 `SCHEMA.md` 的建页阈值判断：核心实体/概念/流程才建页，次要提及不建页。
3. 更新已有页面时，保留已有结论，追加新信息并更新 frontmatter 的 `updated` 日期。
4. 新建页面时使用 `SCHEMA.md` 的 frontmatter 格式，`sources` 填写 raw 相对路径。
5. 每个新建或更新的知识页至少保留 2 个 `[[wikilinks]]`，除非当前 wiki 内容太少；内容太少时在页面中明确标记待补链接。
6. 如果资料描述的是可重复执行的操作流程，优先新建或更新 `procedures/` 页面；只有用户明确要求自动化时，再考虑新建 skill。

不要把整篇原文复制进 concepts/entities 页面；原文留在 `raw/`，知识页只写结构化事实、关系、判断和引用。

---

## Step 5 — 更新 index.md

完成页面修改后更新 `<WIKI_PATH>/index.md`：

- 新页面加入对应分区，并写一行摘要
- 已有页面摘要如有变化则更新
- `Last updated` 改为今天
- `Total pages` 按实际 wiki 页面数量更新

页面数量只统计 wiki 知识页：`entities/`、`concepts/`、`comparisons/`、`queries/`、`procedures/` 下的 `.md` 文件；不要统计 `raw/`、`outputs/`、`skills/README.md` 或 `procedures/_template.md`。

---

## Step 6 — 更新 log.md

在 `<WIKI_PATH>/log.md` 追加本次摄入记录：

```markdown
## [YYYY-MM-DD] ingest | <TITLE>
- Source: raw/articles/<file>.md
- Created: <new pages or none>
- Updated: <updated pages or none>
- Notes: <重要判断、跳过原因或待补事项>
```

---

## Step 7 — 回复用户

最后向用户简要说明：

- raw 文件保存到了哪里
- 新建了哪些页面
- 更新了哪些页面
- 有哪些需要人工确认的空白、冲突或待补来源

---

## Pitfalls

- 不要跳过 raw 保存步骤；raw 是可追溯来源。
- 不要把 URL 当作已经摄入的正文；必须能读取到正文内容。
- 不要在未读 `index.md` 和相关已有页面前新建知识页。
- 不要静默覆盖已有页面；冲突信息应同时保留并注明来源和日期。
- 不要为了满足链接数量硬造无意义链接；wiki 很小时可以标记待补链接。
