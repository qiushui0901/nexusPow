# 计划文档

## 原始意图

用户希望把当前项目改造成名为 **nexuspow** 的通用开源 CLI 工具。目标不是继续服务 Marsol / Bytedance 内部开发流程，而是保留“创建 agent-ready workspace、复制记忆模板和工作流 skills、按 catalog 选择并 clone 多仓库/文档仓库”的核心能力，移除所有内部平台、内部 registry、内部仓库目录和内部业务语义绑定。

## 约束与假设

- 已有设计文档：`docs/proposal.md` 与 `docs/design.md`。
- 开源版名称固定为 `nexuspow`。
- 第一版走开源 MVP，不保留 Bytedance 内部 adapter。
- 第一版保留交互式 catalog clone，但 catalog 来源改成本地配置：
  1. `./nexuspow.config.json`
  2. `~/.config/nexuspow/catalog.json`
  3. `examples/catalog.json`
- 第一版内置通用 skills，通过本地复制安装到 `.agents/skills/`，不调用内部 skills 平台。
- 第一版不实现远端 catalog URL、plugin/provider 平台化、多模板 profile。
- 第一版非交互 `nexuspow init <workspace_path>` 只初始化基础 workspace，不默认 clone repos/wikis，也不加载 catalog；只有交互式 `nexuspow` 或未来显式 clone 参数才加载 catalog。
- 不新增依赖，优先复用现有 Bun、React、OpenTUI、Node 标准库。
- 开源默认行为不得访问内部 Git 服务、内部 npm registry、内部 CLI 或其他内部服务。
- Bun 缺失时不默认执行 `curl | bash` 自动安装脚本，应提示用户手动安装。

## 解决方案设计

见 `docs/design.md`。核心方案摘要：

- 将用户可见品牌、包名、bin、README、CLI banner 和错误文案从 mdev / Marsol 改为 nexuspow。
- 新增通用 catalog 数据层，定义 `CatalogItem` 与 `NexuspowCatalog`，替换内部特化的 `Repo`、`Wiki`、`fetchRemoteData` 模型。
- TUI wizard 继续复用现有交互框架，但展示字段改为 `name`、`url`、`type`、`description`、`tags`，移除 PSM、SCM、Goofy、deployUnit 等内部字段。
- Workspace engine 保留创建目录、复制模板、clone 任务编排，但删除内部 skills 安装器，改成本地复制 `templates/` 和通用 `skills/`。
- 内置资源改造成通用模板和五个通用 workflow skills：`brainstorm`、`plan`、`implement`、`test`、`archive`。
- 通过单元测试、临时目录集成测试和关键词扫描验证开源可用性与内部依赖清理结果。

## 任务列表

| # | 任务描述 | 状态 |
|---|---------|------|
| 1 | 建立安全基线：记录当前结构，确认旧目录的 `.git` 已移除；检查是否存在未纳入计划的关键文件或脚本 | 已完成 |
| 2 | 品牌与包元数据改造：更新 `README.md`、`cli/Cli.md`、`cli/package.json`、bin 文件名和用户可见命令为 `nexuspow`，移除内部 registry / package / publish 配置，并明确将运行时 assets 统一迁入 `cli/assets/`，npm `files` 仅包含 `bin/`、`src/`、`assets/` | 已完成 |
| 3 | CLI bootstrap 改造：将 `cli/bin/mdev.mjs` 替换为 `cli/bin/nexuspow.mjs`，删除后台内部版本检查和自动安装 Bun 逻辑，改为安全提示 | 已完成 |
| 4 | 新增通用 catalog schema：创建 `cli/src/data/catalog.ts`，定义 `CatalogItem`、`NexuspowCatalog`、校验函数、目录名推导函数和稳定 key 函数 | 已完成 |
| 5 | 新增本地配置加载器：创建 `cli/src/data/loadCatalog.ts`，实现 `./nexuspow.config.json`、`~/.config/nexuspow/catalog.json`、`examples/catalog.json` 的加载优先级和错误语义 | 已完成 |
| 6 | 添加内置 example catalog：用通用 Git 示例替换 `repos.json` / `wikis.json` 的默认运行路径，创建 `cli/assets/examples/catalog.json` 并确保无内部字段 | 已完成 |
| 7 | 改造 CLI 主入口：更新 `cli/src/index.tsx`，交互模式使用 `loadCatalog()`，`init <workspace_path>` 不加载 catalog、只初始化基础 workspace，移除远端 sparse clone 依赖 | 已完成 |
| 8 | 改造 App 状态与数据流：更新 `cli/src/App.tsx` 使用 `NexuspowCatalog` / `CatalogItem`，移除 `RemoteData`、`remoteError` 和内部远端模板语义 | 已完成 |
| 9 | 改造 Repo/Wiki 选择组件：更新 `RepoSelectStep`、`WikiSelectStep`、`ConfirmStep`、`Header` 使用通用字段和 nexuspow 文案，删除 PSM、SCM、Goofy、sub-app 展示 | 已完成 |
| 10 | 改造最近选择记录：更新 `recentRepos.ts` 的配置路径为 `~/.config/nexuspow/recent-repos.json`，key/url 字段兼容通用 catalog | 已完成 |
| 11 | 改造 workspace engine：更新 `initWorkspace.ts` 使用 `CatalogItem` 并只做编排；删除 `installWorkspaceSkills()` 与 `npx skills`；拆出 `cli/src/workspace/assets.ts`（assets 定位与复制）、`cli/src/workspace/memory.ts`（MEMORY 渲染）、`cli/src/workspace/clone.ts`（clone 进度与目标去重）等可测模块 | 已完成 |
| 12 | 改造模板：在 `cli/assets/templates/` 重写 `AGENTS.md`、`MEMORY.md` 为通用 agent-ready workspace 模板，并支持注入 repos/wikis 记录 | 已完成 |
| 13 | 通用化 skills：在 `cli/assets/skills/` 创建或保留 12 个通用 workflow skills 作为初始化输出；旧 `mdev-*` 内部 skills 不逐个深改，改为删除、移入 legacy，或确保不参与初始化和打包 | 已完成 |
| 14 | 清理内部 catalog 与发布残留：删除或移入 legacy `repos.json`、`wikis.json`、`.agentbuddy/publish.yaml` 等内部文件，并确保它们不进入 npm `files` 和默认运行路径 | 已完成 |
| 15 | 补充核心单元测试：覆盖 catalog schema、目录名推导、MEMORY 注入；明确覆盖配置加载关键分支：当前目录配置优先于用户级配置、交互模式遇到当前目录非法配置必须失败、`nexuspow init` 不读取当前目录非法配置、无配置时 fallback 到 `cli/assets/examples/catalog.json`；clone target 去重作为增强项 | 已完成 |
| 16 | 补充核心集成测试：用临时目录验证 `nexuspow init <path>` 输出结构和 example catalog fallback；验证已有 `AGENTS.md` / `MEMORY.md` 时不覆盖 sentinel 内容；用本地 git repo mock 验证 clone 成功、重复 URL 去重，以及一个 clone 失败时 workspace 不回滚且结果标出失败 task | 已完成 |
| 17 | 执行验证：运行类型检查/核心测试，执行 `nexuspow init` 手工验收，按 allowlist 区分扫描内部关键词残留：npm pack 内容、生成 workspace、CLI 用户可见输出必须无内部关键词；docs 和测试断言允许说明性出现；legacy 内部资料不得进入打包 | 已完成 |
| 18 | 更新最终文档：完善 README 的 Features、Install、Quick start、Configuration、Catalog example、Workspace layout、Commands、Development，并记录已知限制 | 已完成 |

## Step 0 范围调整

- 已接受范围缩减：不逐个深改全部旧 `mdev-*` skills，只保证初始化输出和 npm 打包范围内存在当前 12 个通用 workflow skills。
- 已接受范围明确：内部 catalog / publish 文件必须删除或移入 legacy，且不得进入默认运行路径或 npm `files`。
- 已接受测试优先级：先保证 catalog/config、`nexuspow init` 输出结构、内部关键词扫描；clone 失败不回滚属于验收目标，必须作为核心集成测试覆盖。
- 架构评审已接受：运行时 assets（templates、skills、examples）必须统一迁入 `cli/assets/` 并进入 npm 打包边界，workspace engine 不得依赖仅源码仓库存在的相对路径。
- 架构评审已接受：`nexuspow init <workspace_path>` 是基础初始化命令，不加载 catalog；catalog 仅用于交互选择或未来显式 clone 参数。
- 代码质量评审已接受：`initWorkspace.ts` 只保留编排职责，assets、memory、clone 逻辑拆成独立可测模块，避免巨型文件继续膨胀。
- 代码质量评审已接受：内部关键词扫描必须区分 allowlist，npm pack 内容、生成 workspace、CLI 用户可见输出零残留；docs 和测试断言可说明性出现。
- 测试覆盖评审已接受：clone 失败不回滚不得作为增强项，必须用本地 git mock 纳入核心集成测试。
- 测试覆盖评审已接受：workspace 已存在且包含 `AGENTS.md` / `MEMORY.md` 时不得覆盖，必须用 sentinel 内容测试保护。
- 测试覆盖评审已接受：配置加载测试必须覆盖当前目录优先、当前目录非法配置失败、`nexuspow init` 不读取坏 catalog、无配置 fallback 到 `cli/assets/examples/catalog.json`。

## 验收目标

- `cli/package.json` 中包名、description、bin 和 publish 配置不再指向 Bytedance / Marsol / bnpm。
- `nexuspow init <workspace_path>` 能在无公司网络的情况下生成：
  - `AGENTS.md`
  - `MEMORY.md`
  - `docs/.gitkeep`
  - `.agents/skills/*/SKILL.md`
- 交互式 `nexuspow` 能从本地配置或 `cli/assets/examples/catalog.json` 加载 repos/wikis，并用通用字段展示选择项。
- 交互模式下当前目录 `nexuspow.config.json` 非法时明确失败，不静默 fallback；`nexuspow init <workspace_path>` 不读取 catalog，因此不受坏 catalog 配置影响。
- clone 单项失败时不回滚整个 workspace，最终结果能标出失败项。
- 当目标 workspace 已存在且包含 `AGENTS.md` 或 `MEMORY.md` 时，初始化不得覆盖已有核心文件，必须失败或跳过并保留原内容。
- 默认初始化路径不访问内部 Git 服务、内部 npm registry、内部 skills 平台、内部 CLI 或其他内部服务。
- npm pack 内容、生成 workspace 和 CLI 用户可见输出中不得包含内部关键词；仅 docs 与测试断言允许说明性出现。
- 生成的 workspace 模板和通用 skills 不要求飞书、Bits、PPE、BOE、Goofy、TCE、PSM 等内部平台能力。
- 关键测试通过，至少包括 catalog/config 单元测试、`nexuspow init` 临时目录集成测试、已有核心文件不覆盖测试、npm pack assets 检查，以及 clone 失败不回滚集成测试。

## 评审报告

<!-- 由 nexuspow-plan-review 自动生成 -->

| 评审段 | 发现数 | 已修改 | 待决事项 |
|--------|--------|--------|----------|
| 架构评审 | 4 | 4 | 0 |
| 代码质量 | 2 | 2 | 0 |
| 测试覆盖 | 3（缺口 3 处） | 3 | 0 |
| 性能评审 | 1 | 0 | 0 |

**结论**：建议批准

**待决事项**：
- 无

**不在范围内**：
- 超大 catalog 搜索优化：MVP 不做搜索防抖、虚拟列表或预计算 searchText；如用户 catalog 达到几百到几千项，再后续优化。
- 远端 catalog URL：本期只做本地配置，避免下载、缓存和信任边界复杂化。
- plugin/provider 平台化：本期只做固定 assets 和本地 catalog，避免过度设计。
- 多 Agent 输出目录：本期默认同时输出 `.agents/skills/` 与 `.claude/skills/`；其他目录后续配置化扩展。
- 完整内部 adapter：本期完全去内部化，不保留 Bytedance/Marsol adapter。
