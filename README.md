# nexuspow

nexuspow 是一个本地优先的 CLI，用来创建适合 AI Agent 接手开发的工作区。

它可以帮你快速生成：

- 工作区长期记忆文件：`MEMORY.md`
- Agent 工作说明：`AGENTS.md`
- 用于需求、设计、计划、验收报告的 `docs/` 目录
- 内置 nexuspow 工作流 skills：`.agents/skills/`
- 可选：从本地 catalog 选择并 clone 代码仓库和文档仓库

nexuspow 默认不依赖公司内网、私有 npm registry 或远程 skill 市场。

## 功能特性

- 交互式 TUI 工作区初始化。
- 非交互式基础初始化：`nexuspow init <workspace_path>`。
- 支持本地 catalog：`nexuspow.config.json` 或 `~/.config/nexuspow/catalog.json`。
- 内置示例 catalog，方便首次体验。
- 模板和 skills 都随 CLI 包一起打包。
- 内置 nexuspow 工作流 skills，不包含部署自动化。

## 环境要求

- Node.js 18+
- Bun：运行前请先从 <https://bun.sh> 安装。
- Git：如果你需要让 nexuspow clone 选中的仓库。

## 安装

发布到 npm 后，可以这样安装：

```bash
npm install -g nexuspow
```

如果是在当前仓库里本地开发和试用：

```bash
cd nexuspow/cli
bun install
npm install -g .
```

安装后可以直接运行：

```bash
nexuspow
```

如果要卸载本地全局安装：

```bash
npm uninstall -g nexuspow
```

## 快速开始

创建一个不 clone 仓库的基础工作区：

```bash
nexuspow init ~/workspaces/my-project
```

生成结构如下：

```text
~/workspaces/my-project/
  AGENTS.md
  CLAUDE.md -> AGENTS.md
  MEMORY.md
  .cursor/
    mcp.json
  .codex/
    config.toml
  .opencode/
    opencode.json
  .mcp.json
  docs/
    .gitkeep
  .agents/
    skills/
      nexuspow-archive/
      nexuspow-brainstorm/
      nexuspow-design/
      nexuspow-fix-bugs/
      nexuspow-implement/
      nexuspow-init-workspace/
      nexuspow-plan/
      nexuspow-plan-review/
      nexuspow-test/
      nexuspow-wiki-ingest/
      nexuspow-wiki-init/
      nexuspow-write-case-list/
  .claude/
    skills/
      nexuspow-archive/
      nexuspow-brainstorm/
      nexuspow-design/
      nexuspow-fix-bugs/
      nexuspow-implement/
      nexuspow-init-workspace/
      nexuspow-plan/
      nexuspow-plan-review/
      nexuspow-test/
      nexuspow-wiki-ingest/
      nexuspow-wiki-init/
      nexuspow-write-case-list/
```

`nexuspow init` 是安全的基础初始化命令：

- 不读取 catalog 文件
- 不 clone 仓库
- 不覆盖已有的 `AGENTS.md`、`MEMORY.md`、`.agents/skills`、`.claude/skills`、`.cursor/mcp.json`、`.opencode/opencode.json`、`.mcp.json` 或 `CLAUDE.md`
- 已有 `.codex/config.toml` 时只追加缺失的 `[mcp_servers.nexus]`，保留其他配置
- 已有 `.opencode/opencode.json` 或 `.mcp.json` 时只合并缺失的 `mcp.nexus` / `mcpServers.nexus`，保留其他配置

## NEXUS 团队知识服务

`nexuspow init` 会同时为 Cursor、Codex、OpenCode 和 Claude Code 生成 NEXUS MCP 配置，让同一工作区中的 Agent 优先查询组内共享的需求、代码和 Wiki 证据。

初始化前配置环境变量：

```bash
export NEXUS_API_KEY='<your-key>'
export NEXUS_MCP_URL='https://nexus.internal/mcp' # 可选
export NEXUS_PROJECT_ID='example-service'        # 建议
export NEXUS_VERSION='2026.07'                   # 建议
```

API Key 不会写入工作区；Cursor、Codex、OpenCode 和 Claude Code 配置都只引用 `NEXUS_API_KEY` 环境变量。完整说明见：

- [NEXUS MCP 快速接入](./docs/nexus-mcp-quickstart.md)
- [nexuspow × NEXUS 集成方案](./docs/nexuspow-nexus-integration.md)
- [10 步团队试点手册](./docs/nexus-pilot-runbook.md)

### 代码双副本模型

业务代码始终在 nexuspow 创建的本机 clone 中编辑、测试、提交和推送。NEXUS 服务机维护另一份只读索引副本，用于 `nexus_search_code`、调用图和影响分析：

- `nexuspow init` 或 clone 仓库不会自动把代码注册进 NEXUS。
- NEXUS MCP 只提供代码知识，不会修改任何仓库文件。
- `MEMORY.md` 会记录 Code project ID、NEXUS 已索引 commit 和本地相对路径。
- 未 push 的本地修改不会出现在 NEXUS impact 中；commit 不一致时必须先提示索引滞后。
- `EXACT` / `SAME_FILE` 才算确定影响；`HEURISTIC`、`UNRESOLVED`、`NOT_AVAILABLE` 必须分别标注。

## 交互式创建工作区

如果你希望从 catalog 中选择仓库并 clone，运行：

```bash
nexuspow
```

TUI 会按顺序引导你完成：

1. 确认工作区路径
2. 选择代码仓库
3. 选择文档仓库
4. 确认执行计划
5. 执行初始化和 clone

常用按键：

```text
↑↓     上下移动
Space  选择 / 取消选择
Enter  确认
Tab    跳过可选选择
Esc    返回 / 清空搜索
```

代码仓库会 clone 到工作区根目录：

```text
<workspace>/<repo-name>/
```

文档仓库会 clone 到 `documentation/` 下，避免和 nexuspow 自己的 `docs/` 目录冲突：

```text
<workspace>/docs/                         # nexuspow 自己的需求/设计/验收文档
<workspace>/documentation/<docs-repo>/     # 你选择的文档仓库
```

## Catalog 配置

交互模式会按下面顺序读取 catalog：

1. 当前目录：`./nexuspow.config.json`
2. 用户目录：`~/.config/nexuspow/catalog.json`
3. CLI 内置示例：`cli/assets/examples/catalog.json`

当前目录的 `nexuspow.config.json` 被视为明确意图。如果它存在但格式错误，交互模式会直接失败并提示错误，不会静默 fallback。

用户级 catalog 出错时，交互模式可以警告后 fallback 到内置示例 catalog。

### Catalog 示例

```json
{
  "repos": [
    {
      "name": "API Service",
      "url": "https://github.com/example/api-service.git",
      "type": "service",
      "description": "Backend API service",
      "tags": ["backend", "api"]
    }
  ],
  "wikis": [
    {
      "name": "Project Docs",
      "url": "https://github.com/example/project-docs.git",
      "type": "docs",
      "description": "Project documentation",
      "tags": ["docs"]
    }
  ]
}
```

字段说明：

| 字段 | 是否必填 | 说明 |
|---|---:|---|
| `name` | 是 | TUI 中展示的名称 |
| `url` | 是 | Git clone URL，也可以是本地 Git 仓库路径 |
| `type` | 否 | `service`、`frontend`、`library`、`docs` 或 `other` |
| `description` | 否 | 展示和搜索用的简短描述 |
| `tags` | 否 | 搜索用标签 |

## 本地端到端测试

你可以不依赖 GitHub 网络，用本地 Git 仓库测试 clone 功能。

```bash
rm -rf /tmp/nexuspow-demo
mkdir -p /tmp/nexuspow-demo
cd /tmp/nexuspow-demo

mkdir api-repo
cd api-repo
git init
echo '# API Repo' > README.md
git add README.md
git -c user.name=Test -c user.email=test@example.com commit -m init
cd ..

mkdir docs
cd docs
git init
echo '# Docs Repo' > README.md
git add README.md
git -c user.name=Test -c user.email=test@example.com commit -m init
cd ..

cat > nexuspow.config.json <<EOF_CONFIG
{
  "repos": [
    {
      "name": "Local API",
      "url": "/tmp/nexuspow-demo/api-repo",
      "type": "service",
      "description": "Local API test repository",
      "tags": ["local", "api"]
    }
  ],
  "wikis": [
    {
      "name": "Local Docs",
      "url": "/tmp/nexuspow-demo/docs",
      "type": "docs",
      "description": "Local docs test repository",
      "tags": ["local", "docs"]
    }
  ]
}
EOF_CONFIG

nexuspow
```

在 TUI 中：

1. 输入工作区名，例如 `my-workspace`
2. 选择 `Local API`
3. 选择 `Local Docs`
4. 确认执行

预期结果：

```text
/tmp/nexuspow-demo/my-workspace/api-repo/README.md
/tmp/nexuspow-demo/my-workspace/documentation/docs/README.md
/tmp/nexuspow-demo/my-workspace/docs/.gitkeep
```

`MEMORY.md` 中应该包含：

```text
Local directory: documentation/docs
```

## 命令

```bash
nexuspow
nexuspow init <workspace_path>
```

## 开发命令

```bash
cd nexuspow/cli
bun install
bun test
bunx tsc --noEmit
bun run src/index.tsx
```

发布前检查打包内容：

```bash
npm pack --dry-run
```

打包内容应该只包含 CLI 运行时：

```text
assets/
bin/
src/
package.json
```

不应该包含：

```text
legacy/
docs/
node_modules/
*.test.ts
```

## 常见问题

### 提示 `nexuspow requires Bun to run`

先安装 Bun：<https://bun.sh>，然后重试。

### 提示 `AGENTS.md already exists; refusing to overwrite`

目标工作区已经有核心上下文文件。nexuspow 为了保护已有工作，不会覆盖它们。

你可以换一个新的 workspace 路径，或者手动检查并移动已有文件后再重试。

### 某个仓库 clone 失败

nexuspow 会保留已创建的 workspace 和已经 clone 成功的仓库，然后把失败的 clone 任务标记为 error。

你可以修正 URL 或权限后手动 clone，也可以换一个新 workspace 重新执行。

### 文档仓库也叫 `docs` 怎么办

这是支持的。nexuspow 会保留自己的 `docs/` 目录，并把文档仓库 clone 到：

```text
documentation/docs/
```

## 当前 MVP 限制

- 第一版不支持远程 catalog URL。
- 第一版不支持 plugin/provider 加载。
- 默认同时输出 workflow skills 到 `.agents/skills/` 与 `.claude/skills/`。
- 超大 catalog 的搜索优化暂缓。
- 不内置部署自动化。
