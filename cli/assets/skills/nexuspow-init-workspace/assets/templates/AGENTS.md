# AGENTS.md - Development Workspace Guide

This workspace belongs to a single requirement / project thread.

Your job is not just to edit code. Your job is to preserve context so the next agent can continue without re-discovering everything.

## Read First

Before doing development work:
1. Read `MEMORY.md`
2. Skim the repository layout in this workspace
3. Check whether the user has already confirmed the service scope, repos, and target environment

## Memory Discipline

Whenever you learn something important, write it back to `MEMORY.md`.

Examples:
- newly confirmed service scope
- repo URLs / branches / ownership
- requirement docs and technical docs
- test environment URLs
- common test commands / parameters
- mock data and test accounts

If something is unknown, mark it explicitly as `UNKNOWN` or `TODO`.
Do not fabricate details.

## When to Update MEMORY.md

Update `MEMORY.md` when you:
- clone a new repo
- identify a new dependency service
- find or receive a requirement / design / API document
- confirm test environments or accounts

## Workspace Hygiene

Keep the root tidy. Preferred structure:

```text
AGENTS.md
CLAUDE.md -> AGENTS.md
MEMORY.md
docs/
.agents/skills/
.claude/skills/
repo_1/
repo_2/
...
```

Do not create random scratch files in the root unless they are genuinely shared project artifacts.

## Handoff Standard

Before handing off, make sure `MEMORY.md` is good enough for another agent to continue work with minimal rediscovery.

At minimum, preserve:
- what the task is
- which services/repos matter
- which docs matter
