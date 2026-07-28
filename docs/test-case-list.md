# 验收用例

## 整体理解

本次交付目标是把 `nexuspow` 改造成名为 **nexuspow** 的通用开源 CLI 工具。验收重点不是业务功能，而是确认 CLI 已脱离内部依赖，能够在无公司网络和内部 registry 的环境中完成 agent-ready workspace 初始化，并通过本地 catalog 支持交互式选择与 clone。

本验收契约覆盖：品牌与包元数据、运行时 assets 打包、配置加载、基础 workspace 初始化、已有文件保护、交互式 catalog、clone 失败隔离、内部关键词清理、测试与文档完整性。

## 测试用例列表

| # | 用例描述 | 类型 | 状态 |
|---|---------|------|------|
| 1 | 包元数据去内部化：`cli/package.json` 的 `name`、`description`、`bin`、`files`、`publishConfig` 不再指向 Bytedance / Marsol / bnpm，bin 命令为 `nexuspow`，npm `files` 仅包含 `bin/`、`src/`、`assets/` 等开源运行时内容 | 功能 | 待测 |
| 2 | CLI bootstrap 安全：`cli/bin/nexuspow.mjs` 存在，旧 `mdev` 用户入口不再作为主入口；bootstrap 不执行 `curl \| bash` 自动安装 Bun，不查询内部 npm 包，不访问内部 registry | 功能 | 待测 |
| 3 | 运行时 assets 归属：模板、skills、example catalog 均位于 `cli/assets/` 下，workspace engine 只从已打包 assets 路径读取资源，不依赖仓库根目录 `templates/` / `skills/` / `examples/` | 功能 | 待测 |
| 4 | npm pack 内容检查：执行 `npm pack --dry-run` 或等效命令时，打包内容包含 `bin/`、`src/`、`assets/templates/`、`assets/skills/`、`assets/examples/catalog.json`，且不包含 legacy 内部 catalog / publish 文件 | 功能 | 待测 |
| 5 | catalog schema 校验：合法 catalog 中 `repos` / `wikis` 使用 `name`、`url`、`type`、`description`、`tags` 通过校验；缺失必填 `name` 或 `url` 时返回明确错误 | 功能 | 待测 |
| 6 | config 加载优先级：当前目录 `nexuspow.config.json` 与用户级 `~/.config/nexuspow/catalog.json` 同时存在时，交互模式优先使用当前目录配置 | 功能 | 待测 |
| 7 | 当前目录非法配置处理：交互模式遇到非法 `./nexuspow.config.json` 时必须失败并提示该文件路径，不得静默 fallback 到用户级或 example catalog | 边界 | 待测 |
| 8 | 用户级非法配置处理：用户级 catalog 非法但当前目录无配置时，交互模式应提示用户级配置错误，并允许使用 `cli/assets/examples/catalog.json` 继续或退出 | 边界 | 待测 |
| 9 | 无配置 fallback：无当前目录配置和用户级配置时，交互模式使用 `cli/assets/examples/catalog.json`，并展示通用 repos/wikis 字段 | 功能 | 待测 |
| 10 | `nexuspow init <workspace_path>` 不读取 catalog：当前目录存在非法 `nexuspow.config.json` 时，基础初始化仍能执行，不受坏 catalog 阻断 | 边界 | 待测 |
| 11 | 基础 workspace 输出结构：执行 `nexuspow init <workspace_path>` 后生成 `AGENTS.md`、`MEMORY.md`、`docs/.gitkeep`、`.agents/skills/*/SKILL.md`，且不 clone repos/wikis | 功能 | 待测 |
| 12 | 已有核心文件保护：目标 workspace 已存在且包含 sentinel 内容的 `AGENTS.md` 或 `MEMORY.md` 时，初始化必须失败或跳过覆盖，并保留原内容不变 | 边界 | 待测 |
| 13 | MEMORY 渲染：交互式选择 repos/wikis 后，`MEMORY.md` 中写入通用 repo/wiki 信息，包括名称、Repo URL、Local directory、Purpose 占位，不出现 PSM/SCM/Goofy 等内部字段 | 功能 | 待测 |
| 14 | TUI 通用字段展示：`RepoSelectStep` / `WikiSelectStep` / `ConfirmStep` 展示 `name`、`url`、`type`、`description`、`tags` 等通用字段，不展示 PSM、SCM、Goofy、deployUnit、sub-app | 体验 | 待测 |
| 15 | TUI 搜索：repo/wiki 搜索应覆盖 `name`、`url`、`type`、`description`、`tags`，输入匹配任一字段均能定位条目 | 功能 | 待测 |
| 16 | 最近选择记录：交互式确认选择后，最近选择写入 `~/.config/nexuspow/recent-repos.json`，不再写入 `~/.config/mdev`，并能按通用 catalog key/url 读取 | 功能 | 待测 |
| 17 | clone 成功路径：使用本地 git repo mock 作为 catalog repo，交互式执行后成功 clone 到 workspace，并在任务结果中显示成功 | 功能 | 待测 |
| 18 | 重复 URL 去重 clone：catalog 中多个条目指向同一 URL 时，只 clone 一次，但选择项仍能在确认页和 MEMORY 中体现 | 边界 | 待测 |
| 19 | clone 失败不回滚：选择一个可 clone 的本地 repo 和一个不存在路径时，workspace 基础文件保留，成功 repo 存在，失败项在最终 task summary 中标出 | 边界 | 待测 |
| 20 | assets 缺失错误：缺失 `cli/assets/templates/AGENTS.md`、`MEMORY.md`、`cli/assets/skills/` 或某个 `SKILL.md` 时，初始化失败并指出缺失资源 | 边界 | 待测 |
| 21 | 内部关键词扫描：npm pack 内容、`nexuspow init` 生成 workspace、CLI 用户可见输出中不得包含 Bytedance、Marsol、bnpm、code.byted、PSM、Goofy、TCE、PPE、BOE、Bits、Feishu/飞书等内部关键词；docs 和测试断言允许说明性出现 | 功能 | 待测 |
| 22 | 默认路径无内部网络访问：运行 `nexuspow init` 和交互模式加载本地/example catalog 时，不调用内部 Git 服务、内部 npm registry、内部 skills 平台、内部 CLI 或其他内部服务 | 功能 | 待测 |
| 23 | 通用 skills 输出：生成 workspace 中包含当前 12 个 `nexuspow-*` workflow skills，并同时写入 `.agents/skills` 与 `.claude/skills`；不包含内部部署、飞书、Bits、PPE/BOE、Goofy/TCE 等流程要求 | 功能 | 待测 |
| 24 | README 与 CLI 文档：README / `cli/Cli.md` 包含 nexuspow 的 Features、Install、Quick start、Configuration、Catalog example、Workspace layout、Commands、Development，并说明 Bun 依赖和 MVP 限制 | 体验 | 待测 |
| 25 | 核心测试命令：项目提供并能运行核心测试命令，至少覆盖 catalog/config 单元测试、`nexuspow init` 临时目录集成测试、已有核心文件不覆盖测试、npm pack assets 检查、clone 失败不回滚集成测试 | 功能 | 待测 |

## 测试执行计划

### 1. 静态检查

1. 检查包元数据：
   ```bash
   cd nexuspow/cli
   cat package.json
   ```
   重点确认：包名、bin、files、publishConfig、description、license。

2. 检查内部关键词残留，按 allowlist 分区执行：
   - 必须零残留：npm pack 内容、生成 workspace、CLI 用户可见输出。
   - 允许说明性出现：`docs/`、测试断言。
   - legacy 内部资料不得进入 npm `files`。

3. 检查 assets 位置：
   ```bash
   find cli/assets -maxdepth 4 -type f | sort
   ```

4. 检查 npm pack 内容：
   ```bash
   cd nexuspow/cli
   npm pack --dry-run
   ```

### 2. 单元测试

建议使用 Bun test，覆盖：

```bash
cd nexuspow/cli
bun test
```

重点用例：

- catalog schema 合法/非法。
- 当前目录配置优先于用户级配置。
- 当前目录非法配置在交互模式失败。
- `nexuspow init` 不读取当前目录非法配置。
- 无配置 fallback 到 `cli/assets/examples/catalog.json`。
- repo/wiki 目录名推导。
- MEMORY 渲染。
- assets 路径定位。
- clone target 去重。

### 3. 集成测试

使用临时目录，避免污染真实用户目录：

```bash
TMPDIR=$(mktemp -d /tmp/nexuspow-test-XXXXXX)
cd nexuspow/cli
# 根据实现后的实际命令执行，例如：
# bun run src/index.tsx init "$TMPDIR/workspace"
# 或 node bin/nexuspow.mjs init "$TMPDIR/workspace"
```

重点场景：

1. `nexuspow init <workspace_path>` 生成基础 workspace。
2. 当前目录存在非法 `nexuspow.config.json` 时，`init` 仍能完成。
3. 目标 workspace 预置 sentinel `AGENTS.md` / `MEMORY.md` 时不覆盖。
4. 用本地 git repo mock 验证 clone 成功、重复 URL 去重、clone 失败不回滚。
5. 生成 workspace 内部关键词零残留。

### 4. 手工体验验收

1. 运行交互式 CLI：
   ```bash
   cd nexuspow/cli
   bun run src/index.tsx
   ```
2. 观察：
   - banner 和文案是否为 nexuspow。
   - repos/wikis 是否展示通用字段。
   - Confirm 页是否无 PSM/SCM/Goofy 等内部字段。
   - 错误提示是否清晰。

## 通过条件

最终判定通过需要同时满足：

- 所有 `功能` 类型用例通过。
- 所有 `边界` 类型用例通过，尤其是：坏配置隔离、已有核心文件不覆盖、clone 失败不回滚、assets 缺失明确报错。
- 所有 `体验` 类型用例无阻断问题，CLI 文案和 README 能让新用户独立完成安装与初始化。
- npm pack 内容、生成 workspace、CLI 用户可见输出内部关键词零残留。
- 默认初始化路径不访问内部网络、内部 npm registry、内部 skills 平台或内部 CLI。
- 核心测试命令可运行，并覆盖 plan-review-notes 中列出的测试缺口。
