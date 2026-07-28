# nexuspow Design

## 1. 架构

nexuspow 是一个本地优先的 agent-ready workspace 初始化器。它由 CLI 入口、TUI wizard、配置加载层、workspace engine 和内置资源组成。

```text
nexuspow
├── CLI Entry
│   ├── cli/bin/nexuspow.mjs
│   └── cli/src/index.tsx
├── TUI Wizard
│   ├── Workspace step
│   ├── Repo select step
│   ├── Wiki select step
│   ├── Confirm step
│   └── Execute step
├── Config Layer
│   ├── ./nexuspow.config.json
│   ├── ~/.config/nexuspow/catalog.json
│   └── cli/assets/examples/catalog.json
├── Workspace Engine
│   ├── create workspace directory
│   ├── copy templates
│   ├── create docs directory
│   ├── copy built-in skills
│   └── clone selected repos and wikis
└── Built-in Assets
    ├── cli/assets/templates/AGENTS.md
    ├── cli/assets/templates/MEMORY.md
    └── cli/assets/skills/*/SKILL.md
```

### 关键架构决策

- 配置优先级为当前目录 `nexuspow.config.json` > 用户级 `~/.config/nexuspow/catalog.json` > 内置 `cli/assets/examples/catalog.json`。
- 默认完全离线可初始化 workspace，不再访问内部 Git、内部 npm registry 或内部 skills 平台。
- skills 通过本地复制同时进入 `.agents/skills/` 与 `.claude/skills/`，并创建 `CLAUDE.md -> AGENTS.md` 兼容入口；不通过远端安装器。
- 运行时 assets 统一放在 `cli/assets/`，并通过 `package.json` `files` 纳入 npm 包。
- 交互 clone 保留，但 catalog 从内部服务目录改为用户可配置的通用 schema。
- Bun 缺失时不默认执行远端安装脚本，而是提示用户安装后重试。

## 2. 组件拆分

### 2.1 CLI Entry

目标文件：

```text
cli/bin/nexuspow.mjs
cli/src/index.tsx
```

职责：

- 提供 `nexuspow` 可执行命令。
- 支持 `nexuspow` 进入交互式 wizard。
- 支持 `nexuspow init <workspace_path>` 进行非交互基础初始化。
- 检查运行时依赖，并用开源安全语义提示用户。

改造点：

- `cli/bin/mdev.mjs` 重命名或替换为 `cli/bin/nexuspow.mjs`。
- package bin 从 `mdev` 改为 `nexuspow`。
- 删除旧内部 CLI、内部 npm registry、自动后台全局升级内部包等逻辑。
- 将错误前缀、banner 和描述改为 nexuspow。

### 2.2 Config / Catalog Layer

目标文件：

```text
cli/src/data/catalog.ts
cli/src/data/loadCatalog.ts
cli/assets/examples/catalog.json
```

通用类型：

```ts
export interface CatalogItem {
  name: string;
  url: string;
  type?: "service" | "frontend" | "library" | "docs" | "other";
  description?: string;
  tags?: string[];
}

export interface NexuspowCatalog {
  repos: CatalogItem[];
  wikis?: CatalogItem[];
}
```

职责：

- 读取并校验 catalog。
- 实现配置优先级。
- 提供 repo/wiki 目录名推导。
- 替代内部 `repos.ts`、`wikis.ts` 和 `fetchRemoteData.ts` 的 Marsol 特化逻辑。

### 2.3 TUI Wizard

可复用现有组件，但改为通用字段：

```text
WorkspaceNameStep
RepoSelectStep
WikiSelectStep
ConfirmStep
ExecuteStep
Header
```

改造点：

- `RepoSelectStep` 输入从 `RepoGroup[]` 改为 `CatalogItem[]`。
- 搜索字段改为 `name`、`url`、`type`、`description`、`tags`。
- `WikiSelectStep` 复用 `CatalogItem`。
- `ConfirmStep` 删除 PSM、SCM、Goofy、deployUnit、sub-app 展示。
- `Header` 展示 `Nexuspow Workspace Initializer`。

### 2.4 Workspace Engine

目标文件：

```text
cli/src/initWorkspace.ts
```

保留执行编排，但通用化语义。

新增或替换函数：

```text
copyBuiltInSkills()
ensureDocsDir()
formatCatalogItemMemory()
cloneCatalogItem()
```

删除逻辑：

```text
SKILLS_COLLECTION_UID
SKILLS_REGISTRY
installWorkspaceSkills()
npx skills@latest collection add
PSM / SCM / Goofy memory formatting
remote sparse clone of the old internal template repository
```

输出结构：

```text
<workspace>/
  AGENTS.md
  MEMORY.md
  docs/
    .gitkeep
  .agents/
    skills/
      brainstorm/SKILL.md
      plan/SKILL.md
      implement/SKILL.md
      test/SKILL.md
      archive/SKILL.md
  <selected-repo>/
  <selected-wiki>/
```

### 2.5 Built-in Assets

目标目录：

```text
cli/assets/templates/
cli/assets/skills/
cli/assets/examples/
```

模板需要移除内部语义，改成通用 workspace 规则：

- `AGENTS.md`：说明 agent 如何读取 `MEMORY.md`、更新上下文、保持 workspace 整洁。
- `MEMORY.md`：记录项目目标、仓库、文档、环境、命令、测试数据、经验。
- `cli/assets/skills/brainstorm`：将粗略想法转为 proposal/design。
- `cli/assets/skills/plan`：生成实现计划。
- `cli/assets/skills/implement`：按计划实现。
- `cli/assets/skills/test`：生成并执行验收检查。
- `cli/assets/skills/archive`：归档项目经验到本地 docs 或用户配置的知识库。

### 2.6 Documentation

需要更新：

```text
README.md
cli/Cli.md
cli/package.json
.agentbuddy/publish.yaml
```

README 结构：

```text
# nexuspow
Features
Install
Quick start
Configuration
Catalog example
Workspace layout
Commands
Development
```

`.agentbuddy/publish.yaml` 如仅服务内部发布，应删除或移到非默认路径；如保留，应去除内部平台目标。

## 3. 数据流

### 3.1 交互式初始化

```text
用户运行 nexuspow
  -> CLI Entry 解析当前目录和命令
  -> Config Loader 加载 catalog
  -> TUI Wizard 确认 workspace、选择 repos、选择 wikis、确认计划
  -> Workspace Engine 创建目录、复制模板、复制 skills、clone 选择项
  -> 输出初始化结果和失败摘要
```

### 3.2 非交互初始化

```text
nexuspow init <workspace_path>
  -> 校验 workspace_path
  -> 不加载 catalog
  -> 创建 workspace 目录
  -> 复制模板和 skills
  -> 创建 docs/.gitkeep
  -> 复制 cli/assets/templates 和 cli/assets/skills
  -> 输出结果
```

第一版非交互模式不默认 clone repos/wikis。命令参数 clone 可作为后续增强。

### 3.3 配置加载

```text
Config Loader
  -> read ./nexuspow.config.json
  -> else read ~/.config/nexuspow/catalog.json
  -> else read cli/assets/examples/catalog.json
```

当前目录配置非法时直接失败。用户级配置非法时，交互模式提示错误并允许使用 example catalog 继续。无配置时使用内置 `cli/assets/examples/catalog.json`。

### 3.4 Catalog Schema

示例：

```json
{
  "repos": [
    {
      "name": "API Service",
      "url": "https://github.com/example/api.git",
      "type": "service",
      "description": "Backend API service",
      "tags": ["backend", "node"]
    }
  ],
  "wikis": [
    {
      "name": "Project Docs",
      "url": "https://github.com/example/docs.git",
      "description": "Project documentation"
    }
  ]
}
```

MVP 不保留 `psm`、`scm`、`gitlabUrl`、`goofy`、`deployUnitId`、`appId`、`deprecated`、`category`、`section` 等内部字段。

## 4. 错误处理

### 4.1 配置错误

| 场景 | 行为 |
|---|---|
| `./nexuspow.config.json` JSON 解析失败 | 直接失败，提示文件路径和解析错误 |
| `./nexuspow.config.json` schema 不合法 | 直接失败，列出缺失或非法字段 |
| 用户级 catalog 不合法 | 交互模式提示错误，可选择 example catalog 继续 |
| 无任何配置 | 使用 `cli/assets/examples/catalog.json` |

### 4.2 模板和 skills 错误

| 场景 | 行为 |
|---|---|
| `cli/assets/templates/AGENTS.md` 缺失 | 初始化失败 |
| `cli/assets/templates/MEMORY.md` 缺失 | 初始化失败 |
| `cli/assets/skills/` 缺失 | 初始化失败 |
| 某个 skill 缺 `SKILL.md` | 初始化失败并指出 skill 名 |

### 4.3 workspace 已存在

- 目录不存在时创建。
- 目录存在且为空时继续。
- 目录存在且已有 `AGENTS.md` 或 `MEMORY.md` 时，MVP 不覆盖，提示用户换目录或后续使用覆盖参数。

### 4.4 clone 失败

- 单个 repo/wiki clone 失败不回滚整个 workspace。
- 继续执行其他 clone 任务。
- 最终 summary 标记失败项。
- `MEMORY.md` 可记录 clone 状态，便于用户手动重试。

### 4.5 Bun 缺失

- 不默认运行 `curl | bash`。
- 提示用户安装 Bun 后重试。
- README 明确运行时依赖。

## 5. 测试策略

### 5.1 单元测试

使用 Bun test，覆盖：

- catalog schema 校验。
- config 加载优先级。
- 当前目录配置非法时失败。
- repo/wiki 目录名推导。
- `MEMORY.md` repo/wiki 注入。
- workspace 已存在处理。
- clone target 去重。

建议测试文件：

```text
cli/src/data/catalog.test.ts
cli/src/data/loadCatalog.test.ts
cli/src/initWorkspace.test.ts
```

### 5.2 集成测试

使用临时目录，例如 `/private/tmp/nexuspow-test-*`，覆盖：

- 无配置时使用 `cli/assets/examples/catalog.json`。
- 当前目录存在合法 `nexuspow.config.json`。
- `nexuspow init <path>` 生成 `AGENTS.md`、`CLAUDE.md -> AGENTS.md`、`MEMORY.md`、`docs/.gitkeep`、`.agents/skills/*/SKILL.md` 和 `.claude/skills/*/SKILL.md`。
- clone 使用本地 git repo mock，不依赖公网网络。
- clone 失败时 workspace 保留且报告失败项。

### 5.3 手工验收

命令：

```bash
cd cli
bun run src/index.tsx
nexuspow init /tmp/my-workspace
```

检查：

- TUI 文案没有内部品牌残留。
- 默认流程不访问内部网络。
- workspace 结构正确。
- `cli/assets/examples/catalog.json` 可用。
- 失败提示清晰。

## 6. 实施复杂度与里程碑

选定方案为方案 A：开源 MVP，配置驱动，保留交互 clone。

复杂度：M。

复杂度信号：

- touch 文件数：约 10-20 个。
- 是否动数据库：否。
- 是否动协议：无网络协议变更，但会定义新的本地配置 schema。
- 是否新增依赖：不建议新增。

建议里程碑：

1. 品牌与包名改造：package、bin、README、banner、CLI 文案改为 nexuspow。
2. Config layer 改造：新增通用 catalog schema 和本地加载优先级，移除远端 sparse clone。
3. TUI 通用化：repo/wiki 选择组件改用通用字段。
4. Workspace engine 改造：本地复制 templates 与 skills，创建 docs，删除内部 skills 安装器。
5. Assets 通用化：模板和五个通用 skill 去内部平台语义。
6. 测试与验收：补充单元/集成测试，验证无内部网络访问和无内部品牌残留。
