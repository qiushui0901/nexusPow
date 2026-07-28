# nexuspow × NEXUS 团队试点手册

本手册用于让组员通过共享 NEXUS 服务，在 Cursor 和 Codex 中使用同一套可回查的需求、代码与 Wiki 证据。

## 前置条件

- 组内已有可访问的 NEXUS MCP 地址。
- 管理员已为每位试点成员签发独立 API Key，并绑定允许访问的项目。
- 本机已安装 Node.js 18+、Bun 和 Git。

## 12 步试点流程

1. 运维启动共享 NEXUS，确认 MCP 地址和健康检查可访问。
2. 管理员为试点成员创建独立 API Key，并配置项目白名单。
3. 在本机 shell 导出 `NEXUS_API_KEY`；不要把 Key 写入仓库或聊天记录。
4. 按需导出 `NEXUS_MCP_URL`、`NEXUS_PROJECT_ID` 和 `NEXUS_VERSION`。
5. 安装 CLI：`npm install -g nexuspow`，或在本仓库 `cli/` 下运行 `npm install -g .`。
6. 创建工作区：`nexuspow init ~/workspaces/my-feature`。
7. 检查工作区已生成 `.cursor/mcp.json`、`.codex/config.toml`，且 `MEMORY.md` / `AGENTS.md` 含 NEXUS 段。
8. 分别用 Cursor 和 Codex 打开工作区，批准 `nexus` MCP，并确认能看到 `nexus_search_requirements`、`nexus_search_code` 等工具。
9. 确认 NEXUS 已对 MEMORY 中的 Code project ID 完成代码索引，并把服务端 Indexed commit 写入 MEMORY；未索引时先联系运维执行全量索引。
10. 发起“帮我脑暴：xxx”，确认 Agent 先查 NEXUS，再在 `docs/proposal.md` 写证据 ID；不可用时应写 `NEXUS_UNAVAILABLE`。
11. 进入实现前确认 `docs/impact-notes.md` 已按 `EXACT` / `SAME_FILE`、`HEURISTIC`、`UNRESOLVED`、`NOT_AVAILABLE` 分类；代码只在本机 clone 中修改。push 后按需确认 webhook/增量索引已经跟上。
12. 任务结论回流 NEXUS 时必须走人工草稿审核，不得直接发布为正式 Wiki。

## 通过标准

- Cursor 和 Codex 都能连接同一个共享 NEXUS。
- proposal/plan 中包含 `requirement:*`、`code:*` 等稳定证据 ID，或明确的 `NEXUS_UNAVAILABLE`。
- 工作区文件中不存在 API Key 明文。
- NEXUS 的回归建议只有在实际执行后才能写成测试结果。
- 本机 clone 与 NEXUS 索引 commit 的差异已明确记录，未把 MCP 当成代码写入通道。

## 常见降级

- NEXUS 断网或服务不可用：记录 `NEXUS_UNAVAILABLE: <reason>`，带着显式不确定性继续。
- Key 无权限：联系管理员修正项目白名单，不尝试枚举其他项目。
- Cursor 未识别 MCP URL：确认 `NEXUS_MCP_URL` 在运行 `nexuspow init` 前已导出，然后重新生成一个新工作区或手动合并配置。
- 已有 `.cursor/mcp.json`：nexuspow 不覆盖，按初始化任务提示手动合并 `nexus` server。
- NEXUS 未挂载或未索引代码仓：`search/source/impact` 不可用；先让运维挂载并执行全量索引。
- 本地有未 push 修改：以本机测试结果为准，并明确 NEXUS impact 仍基于服务端旧快照。
