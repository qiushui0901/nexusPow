# 工程评审笔记

<!-- 由 nexuspow-plan-review 自动生成，供 nexuspow-write-case-list 消费 -->

## 架构问题

1. 运行时 assets 未明确纳入 npm 打包边界。
   - 风险：源码运行正常，但 npm 安装后找不到模板、skills 或 example catalog。
   - 处理：已修改 plan，要求运行时 assets 进入 npm `files`。
2. CLI 包边界与 assets 目录边界不一致。
   - 风险：根目录 assets 在 npm 包中路径不可靠，legacy 内部文件也容易误打包。
   - 处理：已修改 plan，统一迁入 `cli/assets/`。
3. 非交互 `nexuspow init <workspace_path>` 不应强依赖 catalog。
   - 风险：坏 catalog 阻断基础初始化。
   - 处理：已修改 plan，`init` 不加载 catalog。
4. `docs/design.md` 与 `docs/plan.md` 在 assets 位置和 init 数据流上不一致。
   - 风险：实现者按旧 design 走错路径。
   - 处理：已修改 design，同步为 `cli/assets/` 和 `init` 不加载 catalog。

## 代码质量预警

1. `initWorkspace.ts` 职责过重。
   - 风险：文件继续膨胀，assets、memory、clone、任务编排互相耦合，测试困难。
   - 处理：已修改 plan，要求拆出 `cli/src/workspace/assets.ts`、`memory.ts`、`clone.ts`。
2. 内部关键词扫描边界不清。
   - 风险：验收误报或漏报，测试/文档中的说明性关键词与打包残留混淆。
   - 处理：已修改 plan，要求按 allowlist 区分 npm pack、生成 workspace、CLI 输出、docs、测试断言和 legacy。

## 测试覆盖缺口

```text
测试覆盖分析
===========================
[+] 功能：catalog schema 与配置加载
    │
    ├── [→单测] 合法 catalog: repos/wikis 正常通过
    ├── [→单测] 当前目录 nexuspow.config.json 非法 → 交互模式失败
    ├── [→单测] 用户级 catalog 非法 → 可 fallback 到 example
    ├── [→单测] 无配置 → 使用 cli/assets/examples/catalog.json
    ├── [→单测] init 命令不加载 catalog
    └── [缺口->已补] 当前目录合法配置优先于用户级配置

[+] 功能：workspace 初始化
    │
    ├── [→集成] nexuspow init 生成 AGENTS.md / MEMORY.md / docs/.gitkeep / .agents/skills
    ├── [→单测] MEMORY 渲染 repos/wikis 信息
    ├── [→单测] assets 路径定位到 cli/assets
    ├── [→集成] npm pack 内容包含 assets
    ├── [缺口->已补] 目标 workspace 已存在且有 AGENTS.md/MEMORY.md 时不覆盖
    └── [→单测] templates/skills 缺失时报错

[+] 功能：交互式选择和 clone
    │
    ├── [→单测] repo/wiki 搜索覆盖 name/url/type/description/tags
    ├── [→单测] 最近选择记录写入 ~/.config/nexuspow
    ├── [→集成] 本地 git repo mock clone 成功
    ├── [缺口->已补] clone 单项失败不回滚 workspace
    └── [→集成] 重复 URL 去重 clone

[+] 功能：内部依赖清理
    │
    ├── [→脚本] npm pack 内容关键词扫描
    ├── [→集成] 生成 workspace 关键词扫描
    ├── [→手工/脚本] CLI 用户可见输出关键词扫描
    └── [→脚本] package.json scripts / lockfile / npm pack 内容内部 registry 残留扫描
```

具体补充用例：

1. 配置优先级用例：当前目录 `nexuspow.config.json` 与用户级 catalog 同时存在时，应使用当前目录配置。
2. `init` 隔离用例：当前目录存在非法 `nexuspow.config.json` 时，`nexuspow init <path>` 仍能完成基础初始化。
3. 已有核心文件保护用例：目标 workspace 中预置 sentinel `AGENTS.md` / `MEMORY.md` 后执行初始化，内容不得被覆盖。
4. clone 失败隔离用例：一个本地 mock repo 可 clone、一个路径不存在；初始化后 workspace 保留，成功 repo 存在，失败 task 被报告。

## 严重缺口

无。评审中发现的测试缺口均已写入 plan，并有对应错误处理要求。

## 性能风险

1. 大 catalog 搜索可能卡顿。
   - 现状：`RepoSelectStep` 搜索会对 catalog 做全量过滤。
   - 影响：几百到几千 repo 时 TUI 输入可能延迟。
   - 处理：列入不在范围内；后续可做防抖、最大展示数、预计算 searchText 或虚拟列表。

## 不在范围内

- 超大 catalog 搜索优化：MVP 不做搜索防抖、虚拟列表或预计算 searchText；如用户 catalog 达到几百到几千项，再后续优化。
- 远端 catalog URL：本期只做本地配置，避免下载、缓存和信任边界复杂化。
- plugin/provider 平台化：本期只做固定 assets 和本地 catalog，避免过度设计。
- 多 Agent 输出目录：本期默认同时输出 `.agents/skills/` 与 `.claude/skills/`；其他目录后续配置化扩展。
- 完整内部 adapter：本期完全去内部化，不保留 Bytedance/Marsol adapter。
