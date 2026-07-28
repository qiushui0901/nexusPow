# nexuspow Proposal

## 1. 背景与问题

用户原话是“想改造成个人项目”，后续确认目标是把现有 Marsol / Bytedance 强绑定的 mdev 工具改造成名为 **nexuspow** 的通用开源 CLI 工具。

真正要解决的问题是：把当前依赖公司内网、内部仓库目录、内部 skills 平台和 Marsol 业务语义的开发工作区初始化器，改造成一个脱离公司账号和网络也能运行的本地优先工具。它应保留“创建 agent-ready workspace、复制记忆模板和工作流 skills、按 catalog 选择并 clone 多仓库/文档仓库”的核心能力，同时移除 Bytedance、Marsol、bnpm、code.byted、飞书、Bits、PPE、BOE、Goofy、TCE 等内部绑定。

## 2. 目标(Goals)与非目标(Non-Goals)

### Goals

- 将项目品牌、包名、CLI 文案和用户可见命令改造为 **nexuspow**，不再暴露内部项目名或公司内部平台名。
- 提供一个开源可用的 workspace 初始化流程，生成 `AGENTS.md`、`MEMORY.md`、`docs/` 和 `.agents/skills/`。
- 保留 catalog 选择与 clone 能力，但把原 Marsol `repos.json` / `wikis.json` 改为用户自定义配置。
- 内置一套通用 Agent workflow skills，初始化时本地复制，不依赖内部 skills 平台或远端安装器。
- 保证默认路径不访问公司内网、不依赖公司 npm registry、不执行内部 CLI。

### Non-Goals

- 不在第一版实现 Bytedance 内部 adapter。
- 不在第一版接入飞书、Bits、PPE、BOE、Goofy、TCE 或 bytedcli 流程。
- 不在第一版实现远端 catalog URL 拉取。
- 不在第一版实现 plugin/provider 平台化机制。
- 不在第一版实现复杂多模板 profile。
- 第一版默认输出 `.agents/skills` 与 `.claude/skills`；其他多 Agent 目录可后续用配置扩展。

## 3. MVP 范围(must-have)

- M1: 品牌与内部依赖去除。包名、README、CLI banner、命令说明、默认 registry、默认 Git remote 和用户可见文案全部改为 nexuspow / open-source 语义。
- M2: 通用 workspace 初始化。`nexuspow` 和 `nexuspow init <workspace_path>` 能创建 agent-ready workspace，写入通用模板、`docs/` 和内置 skills。
- M3: 用户自定义 catalog clone。支持从 `nexuspow.config.json`、`~/.config/nexuspow/catalog.json` 或内置 example catalog 加载 repos/wikis，交互选择并 clone。

## 4. 验收契约(EARS 句式)

- WHEN 用户运行 `nexuspow init <workspace_path>` THEN the system SHALL create a workspace containing `AGENTS.md`, `MEMORY.md`, `docs/.gitkeep`, and `.agents/skills/*/SKILL.md` without accessing internal company services.
- WHEN 用户运行交互式 `nexuspow` THEN the system SHALL load catalog data from the configured local source and present selectable repositories and wikis using generic fields such as `name`, `url`, `type`, `description`, and `tags`.
- WHEN `./nexuspow.config.json` exists but is invalid THEN the system SHALL fail with a clear error pointing to that file instead of silently falling back.
- WHEN no user catalog exists THEN the system SHALL CONTINUE TO provide a usable first-run experience by loading the bundled example catalog.
- WHEN a selected repository clone fails THEN the system SHALL CONTINUE TO initialize the workspace and clone remaining selections, then report the failed item in the final summary.
- WHEN generated files and user-visible CLI output are inspected THEN the system SHALL NOT contain Bytedance, Marsol, bnpm, code.byted, PSM, Goofy, TCE, PPE, BOE, Bits, or Feishu-specific workflow requirements.

## 5. 风险与回滚降级

- 风险：一次性从 `mdev` / Marsol 改名到 `nexuspow` 可能遗漏用户可见文案。降级：内部函数名可暂时保留，先保证 README、package、bin、banner、模板和 generated output 无内部品牌残留。
- 风险：移除远端 sparse clone 后，新用户没有自己的 catalog。降级：提供 `examples/catalog.json`，确保首次运行可以体验完整流程。
- 风险：通用化 skills 时保留内部平台流程会污染开源定位。降级：第一版只保留 `brainstorm`、`plan`、`implement`、`test`、`archive` 五个通用 skill，其余内部技能不迁移。
- 风险：自动安装 Bun 会引发开源安全顾虑。降级：不默认执行远端安装脚本，改为提示用户安装 Bun 后重试。
- 风险：clone 网络失败影响验收。降级：集成测试使用本地 git repo mock，不依赖 GitHub 网络。

## 6. Push back 记录

- Agent 建议不要在第一版做 plugin 化平台。理由是 plugin/provider 会引入安全、缓存、版本兼容和配置边界问题，容易让开源 MVP 过度设计。用户接受方案 A，将 plugin 放入后续范围。
- Agent 建议不要在第一版支持远端 catalog URL。理由是本地配置已经能覆盖核心场景，远端 catalog 会引入下载与信任边界。用户接受先做本地配置驱动。
- Agent 建议不保留内部 adapter。理由是用户选择“完全去内部化”，开源 MVP 应在无公司网络、账号、registry 的环境中跑通。
