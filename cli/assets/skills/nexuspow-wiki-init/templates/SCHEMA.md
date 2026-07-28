# Wiki Schema

## Domain
{{DOMAIN}}

## Conventions
- 文件名：小写字母、连字符分隔、不含空格（例：`concept-name.md`）
- 每个 wiki 页面以 YAML frontmatter 开头（格式见下方）
- 用 `[[wikilinks]]` 在页面间建立链接（每个页面至少 2 条出站链接）
- 更新页面时必须同步更新 frontmatter 中的 `updated` 日期
- 每次新建页面必须添加到 `index.md` 对应分区
- 每次操作必须追加到 `log.md`

## Frontmatter
```yaml
---
title: 页面标题
created: YYYY-MM-DD
updated: YYYY-MM-DD
type: entity | concept | comparison | summary | procedure
tags: [从下方 taxonomy 中选取]
sources: [raw/articles/来源文件名.md]
skill: skills/skill-name/SKILL.md   # 仅 procedure 类型填写，相对路径指向仓库内 skills/ 目录
---
```

## Tag Taxonomy
- 方法论: pattern, workflow, architecture, ingestion, query, lint
- 工具: tool, cli, search-engine, embedding
- 人物: person, team, org
- 概念: concept, framework, principle
- 实践: case-study, tip, pitfall, best-practice
- 比较: comparison, tradeoff, alternative
- 研究: paper, idea, history
- 执行: procedure, runbook, sop, deploy, automation, script

规则：每个页面上使用的 tag 必须出现在上方 taxonomy 中。如需新增 tag，先在此处添加，再使用。

## 建页阈值
- 当一个实体/概念在 **2 个以上来源中出现**，或在 **1 个来源中处于核心地位** 时，新建页面
- 当来源提到的内容已有对应页面时，**更新已有页面**，不新建
- **不新建页面**的情况：一次性提及、次要细节、超出领域范围的内容
- 当页面超过约 **200 行** 时，拆分为子主题页面并建立交叉链接
- 当内容被完全取代时，**归档页面**：移动到 `_archive/`，从 index 中移除

## Entity 页面（实体页）
每个值得记录的实体对应一个页面。包含：
- 概述：这是什么
- 关键事实和时间节点
- 与其他实体的关系（[[wikilinks]]）
- 来源引用

## Concept 页面（概念页）
每个概念或主题对应一个页面。包含：
- 定义与解释
- 当前知识状态
- 未解决的问题或争议
- 相关概念（[[wikilinks]]）

## Comparison 页面（对比页）
并列分析多个方案或概念。包含：
- 比较对象及比较原因
- 比较维度（推荐使用表格）
- 结论或综合判断
- 来源引用

## Procedure Pages
一个操作流程一个页面。包含：
- 目标：这个操作要达成什么
- 前提条件：执行前需要具备什么（环境、权限、依赖）
- 步骤概览：有几步、每步的意图（不复制 skill 命令，只写意图）
- 注意事项：已知风险、常见失败点、回滚方式
- 对应 Skill：指向可执行 skill 文件的路径
- 变更记录：每次流程有重大变化时追加一行说明和日期

Procedure 与 Skill 的分工：
- procedure 页面写"为什么这么做、有哪些坑、背景和演进"（人可读）
- skill 文件写"具体怎么执行、命令序列、参数"（机器可执行）
- 两者通过 procedure 页面的 skill 字段和 skill 文件的参考文档双向链接
- skill 有重大变更时，必须同步更新 procedure 页面的 updated 字段和变更记录
- skill 文件存放在知识库仓库内的 skills/ 目录，通过仓库链接可分发给其他 agent 使用

## 更新策略
当新信息与已有内容冲突时：
1. 核对日期——较新的来源通常优先于较旧的来源
2. 如果确实存在矛盾，同时保留两种说法并注明日期和来源
3. 在 frontmatter 中标记矛盾：`contradictions: [页面名]`
4. 在巡检报告中标记，提示人工复核
