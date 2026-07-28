---
name: nexuspow-wiki-init
description: 创建一个 LLM Wiki 知识库。用户说"帮我建一个知识库"、"初始化 LLM Wiki"、"新建一个 wiki"、"我想用 LLM Wiki 管理 X 领域的知识"时使用此技能。
---

# nexuspow-wiki-init

创建一个可立即开始运转的 LLM Wiki 知识库，包含标准目录结构、知识库规则文件和初始化脚本。

## Boundary with NEXUS

- This skill manages a **local / cloned documentation wiki** for the workspace.
- Company versioned product knowledge is served by **NEXUS Wiki** (`nexus_wiki_page`).
- Do not tell the user that local wiki initialization publishes to NEXUS.
- To promote facts into NEXUS, use the NEXUS draft/review/publish flow (human-approved).

## 前提确认

在开始前向用户确认两个参数：
1. WIKI_PATH — 知识库放在哪个目录（绝对路径）
2. DOMAIN — 这个知识库研究什么领域（一两句话，会写入 SCHEMA.md 和 CLAUDE.md）

如果用户已经提供，直接执行。

---

## Step 1 — 找到脚本位置

本 skill 的初始化脚本位于同级 scripts/ 目录：

```bash
$SKILL_DIR/scripts/init-wiki.sh
```

---

## Step 2 — 运行初始化脚本

```bash
$SKILL_DIR/scripts/init-wiki.sh \
  "<WIKI_PATH>" \
  "<DOMAIN>"
```

脚本会自动完成：
1. 建立完整目录结构（raw / entities / concepts / comparisons / queries / procedures / skills / outputs 及子目录）
2. 从 templates/ 复制 SCHEMA.md，替换 `{{DOMAIN}}` 和 `{{TODAY}}`
3. 从 templates/ 复制 CLAUDE.md，替换 `{{DOMAIN}}` 和 `{{TODAY}}`
4. 从 templates/ 复制 index.md，替换 `{{TODAY}}`
5. 从 templates/ 复制 log.md，替换 `{{TODAY}}` 和 `{{DOMAIN}}`
6. 从 templates/ 复制 skills-README.md → skills/README.md（无占位符）
7. 从 templates/ 复制 procedure-template.md → procedures/_template.md（无占位符）
8. 创建 AGENTS.md 符号链接 → CLAUDE.md（兼容 Codex / OpenCode 等读取 AGENTS.md 的工具）
9. 验证所有核心文件存在，输出结果

---

## Step 3 — 按领域微调（可选，建议做）

脚本完成后，以下内容可根据实际领域调整：

**SCHEMA.md 的 Tag Taxonomy**：默认 taxonomy 是通用的，垂直领域建议在"概念"分组下加入领域专属标签。用 patch 工具精确修改，不要整体覆写。

**CLAUDE.md 的快速操作参考表**：如果这个知识库有特殊的触发词或常用操作，在表格末尾追加。

---

## Pitfalls

- 脚本使用 `sed` 替换占位符，DOMAIN 字符串中不能含有 `|` 字符（是 sed 的分隔符），否则替换会出错。如果领域描述含 `|`，改用其他标点。
- WIKI_PATH 如果含空格，必须用引号包裹。
- 脚本路径中的 `~` 在 bash 双引号内不会展开，建议用 `$HOME` 或先 `cd` 再传相对路径。
- 脚本需要 bash（不是 sh），macOS 默认 `/bin/sh` 是 dash，务必用 `bash` 显式执行。

---

## Source

Adapted from `create-llm-wiki` in `https://git.example.com/ad/llm-kb-wiki/`.
