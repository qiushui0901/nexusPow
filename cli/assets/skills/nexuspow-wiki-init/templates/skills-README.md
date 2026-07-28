# Skills

这个目录存放由 procedure 页面产生的可执行 skill 文件。

## 结构

每个 skill 一个子目录：

    skills/
      skill-name/
        SKILL.md        # 可执行 skill 主文件（供 Hermes Agent 加载）
        scripts/        # 可选：辅助脚本
        references/     # 可选：参考资料

## 用途

- **本地使用**：Hermes Agent 通过路径直接加载
- **分发**：通过仓库链接分享给其他 agent，克隆仓库后即可使用

## 与 procedure 页面的关系

- `procedures/xxx.md` — 人可读的知识背景（为什么、有哪些坑）
- `skills/xxx/SKILL.md` — 机器可执行的步骤序列（具体命令）
- procedure 页面的 `skill` 字段指向对应 skill 路径
- skill 有重大变更时必须同步更新 procedure 页面的 `updated` 字段和变更记录

## 导入到 Hermes Agent

其他 agent 克隆本仓库后，可用以下方式导入 skill：

    skill_manage(action="create", name="xxx", content=<skills/xxx/SKILL.md 内容>)
