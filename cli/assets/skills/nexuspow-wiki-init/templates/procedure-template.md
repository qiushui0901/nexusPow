---
title: 操作名称
created: YYYY-MM-DD
updated: YYYY-MM-DD
type: procedure
tags: [procedure, deploy]   # 从 taxonomy 选：procedure / runbook / sop / deploy / automation / script
sources: []                 # 如果流程来自某篇文档，填写 raw/ 路径
skill: skills/skill-name/SKILL.md   # 仓库内相对路径，没有则删除此行
---

# 操作名称

一句话说明这个操作做什么，完成后系统处于什么状态。

## 目标

- 达成什么效果
- 适用场景（什么时候应该执行这个操作）

## 前提条件

- [ ] 需要的环境和工具（例：Docker 已安装、k8s context 已切换）
- [ ] 需要的权限（例：具有 deploy 权限的 token）
- [ ] 依赖的服务状态（例：数据库已运行、配置文件已就位）
- [ ] 执行前需要确认的事项

## 步骤概览

> 只写每步的意图，不写具体命令。命令见对应 skill。

1. 第一步：做什么、为什么这么做
2. 第二步：做什么
3. 第三步：做什么
4. 验证：如何确认操作成功

详细命令见对应 skill：`skills/skill-name/SKILL.md`

## 注意事项

- **已知风险**：哪些步骤容易出错，出错的后果是什么
- **常见失败原因**：什么情况会失败，怎么排查
- **回滚方式**：操作失败或出问题后如何恢复

## 变更记录

- YYYY-MM-DD：初始版本
<!-- 每次流程有重大变化时追加：- YYYY-MM-DD：变更说明 -->

## 相关页面

- [[相关 concept 页]]
- [[相关 procedure 页]]
