---
name: nexuspow-init-workspace
description: 创建开发工作区并为后续 Codex、Claude Code、OpenCode 或其他代理接管开发做好准备。用户提到“创建开发工作区”“拉代码”“建个开发目录”“准备需求开发环境”“根据需求建 workspace / repo 目录”时使用。
---

# nexuspow-init-workspace

把“开始做一个需求”标准化：创建新的开发工作区、确认涉及的仓库、初始化长期记忆文件，并让后续代理可以接手。

## 何时使用

当用户要你做下面任一事情时，优先使用本技能：

- 创建新的开发工作区
- 根据需求拉取一个或多个相关仓库
- 让后续编码代理接手开发，但先把目录结构和上下文准备好
- 为某个需求建立专属 `MEMORY.md` 与 `AGENTS.md`
- 在 `~/workspaces` 或用户指定目录下创建需求工作区

## 默认约定

1. 工作区默认创建在 `~/workspaces` 下，除非用户明确指定别的目录。
2. 工作区目录名应与需求相关，优先使用简短、稳定、可读的 kebab-case 名称。
3. 一个需求一般只涉及 1-5 个仓库，不要不加判断地全量 clone。
4. clone 前先和用户确认本次需求真正涉及哪些仓库。
5. 初始化完成后，后续开发工作通常由 Codex、Claude Code、OpenCode 或其他代理接管。

## 标准流程

### 第 1 步：抽取需求并命名工作区

先从用户描述里提炼：

- 需求主题
- 预期要改的系统、服务或模块
- 是否已有明确仓库 URL
- 是否指定工作区目录

如果用户没给目录：

- 默认使用 `~/workspaces/<workspace-name>`
- 名称使用与需求相关的 kebab-case，例如：
  - `login-refactor`
  - `recommendation-ranking-fix`
  - `order-risk-rule-update`

### 第 2 步：确认涉及的仓库

优先读取用户项目中的 catalog 或文档：

- 当前目录 `nexuspow.config.json`
- 用户目录 `~/.config/nexuspow/catalog.json`
- 工作区 `MEMORY.md` 或 `docs/` 中记录的仓库信息
- 用户提供的仓库 URL 或协作文档

根据需求，从候选仓库中收敛出真正需要的 1-5 个仓库。如果无法判断，向用户询问。

目标是减少无效 clone，避免工作区过重。

### 第 3 步：初始化工作区

优先使用 CLI：

```bash
nexuspow init <workspace_path>
```

或使用本技能附带脚本：

```bash
scripts/init_workspace.sh <workspace_path>
```

CLI 会：

- 创建工作区目录
- 拷贝 `AGENTS.md` 模板
- 拷贝 `MEMORY.md` 模板
- 创建 `docs/.gitkeep`
- 拷贝 bundled workflow skills 到 `.agents/skills/`
- 拷贝同一批 workflow skills 到 `.claude/skills/`
- 创建 `CLAUDE.md -> AGENTS.md` 符号链接

注意：`nexuspow init` 不会在工作区根目录安装 `.opencode/` 命令或 agent 配置。若用户需要 OpenCode 专用 workflow，请明确告知需要手动复制或另行配置本 skill assets 中的示例模板。

初始化后，工作区最少应是：

```text
<workspace>/
  AGENTS.md
  CLAUDE.md -> AGENTS.md
  MEMORY.md
  docs/
    .gitkeep
  .agents/skills/
  .claude/skills/
```

如果用户选择了仓库，可以再把相关代码仓库 clone 进去，最终通常类似：

```text
<workspace>/
  AGENTS.md
  MEMORY.md
  docs/
  repo_1/
  repo_2/
```

### 第 4 步：填充工作区记忆

初始化时写入基础信息；未知项允许留空，后续逐步补充。

`MEMORY.md` 可以记录：

- 需求名称
- 背景和目标
- 涉及仓库
- 需求文档
- 技术文档
- 本地运行方式
- 测试环境
- 常用测试参数
- 测试账号或权限前提（不要记录密钥）

用户提供了什么，就先写什么；没有提供的字段保留占位，不要编造。

### 第 5 步：让其他代理能接管

`AGENTS.md` 要明确告诉后续代理：

- 这个工作区是面向某个需求的专用工作区
- 重要上下文要沉淀到 `MEMORY.md`
- 测试账号、联调信息、环境参数要脱敏记录
- 不确定的信息用 TODO / UNKNOWN 标记，不要伪造
- clone 新仓库、创建脚本、调整目录时，要同步更新 `MEMORY.md`

### 第 6 步：接管方式

工作区创建完成后：

- 如果用户明确要求交给某个代理，按用户指定方式继续
- 如果只是要求“准备好工作区”，则汇报已创建内容，并指出还缺哪些待确认信息

## 执行规则

### 目录规则

- 默认根目录：`~/workspaces`
- 除非用户明确指定，不要把需求工作区建在不相关项目目录里
- 若目录已存在：
  - 先检查是否为空或是否已有同名需求
  - 不要盲目覆盖
  - 与用户确认是复用、换目录，还是新建带后缀目录

### clone 规则

- 不要在未确认范围前批量 clone 大量仓库
- 不要假设私有仓库 URL
- 若仓库地址未知，先向用户确认
- clone 后在 `MEMORY.md` 记录仓库名、URL、本地目录、分支、用途

### 记忆规则

- `MEMORY.md` 是工作区的长期记忆，不是一次性说明书
- 任何代理在开发过程中得到的新上下文，都应持续写回
- 空字段可以保留，但不要删除模板结构

## 模板与脚本

初始化所需文件由 nexuspow CLI 的 runtime assets 提供：

- `cli/assets/templates/`
- `cli/assets/skills/`
- `cli/src/initWorkspace.ts`

如果需要手动初始化，也要保持与 CLI 一致：

- 优先执行 `nexuspow init <workspace_path>` 或 `scripts/init_workspace.sh <workspace_path>`
- 不要复制一份独立的 shell 初始化逻辑
- 新增初始化行为时先改 CLI 共享实现

## 参考资料

开始工作前按需阅读：

- `references/workspace-playbook.md`

如项目需要服务或仓库目录，应由用户提供 catalog、文档或仓库 URL，并记录到工作区 `MEMORY.md`。
