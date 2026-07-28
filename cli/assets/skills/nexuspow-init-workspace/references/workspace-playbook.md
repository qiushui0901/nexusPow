# Workspace Playbook

A nexuspow workspace is a project-specific directory that keeps code, docs, and agent memory together.

## Recommended layout

```text
AGENTS.md
MEMORY.md
CLAUDE.md -> AGENTS.md
docs/
  proposal.md
  design.md
  plan.md
  test-case-list.md
.agents/skills/
.claude/skills/
repo_1/
repo_2/
```

## Memory rules

- Update `MEMORY.md` when you clone a repo, identify an environment, find a useful command, or learn a project-specific convention.
- Use `UNKNOWN` or `TODO` for missing facts.
- Do not store secrets, tokens, passwords, cookies, or private keys.

## Repository selection

Use the user's catalog or explicit repo URLs. Clone only the repos needed for the current task.

## Handoff

After initialization, tell the next agent or engineer:

- workspace path
- cloned repos
- missing context
- suggested next workflow
