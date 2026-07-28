# AGENTS.md - Workspace Guide

This workspace belongs to a single project, feature, or investigation thread.

Your job is not only to edit code. Your job is to preserve enough context for the next agent or human to continue without rediscovering everything.

## Read First

Before doing development work:

1. Read `MEMORY.md`.
2. Skim the repository layout in this workspace.
3. Check whether the user has confirmed the project scope, repositories, and target environment.

## NEXUS Evidence Gate

When NEXUS MCP tools are available in this workspace:

1. Before brainstorming or planning a feature, call `nexus_search_requirements`
   and/or `nexus_wiki_page` with the projectId and version from MEMORY.md.
2. Before implementing non-trivial code changes, call `nexus_search_code`
   and `nexus_impact_analysis` (symbol or commit range).
3. Prefer evidence IDs over paraphrased memory. If NEXUS is down or unauthorized,
   write `NEXUS_UNAVAILABLE: <reason>` into the current docs and continue with
   explicit uncertainty — do not invent requirement or impact facts.
4. Local `docs/` is task-scoped. Company-truth knowledge lives in NEXUS Wiki.
5. Treat NEXUS code tools as read-only knowledge. Edit, test, commit, and push
   only in the local cloned repository; never claim MCP changed repository files.
6. The local clone and the NEXUS indexed repository are separate copies. Before
   commit-range impact analysis, compare the requested commits with `Indexed commit
   (NEXUS side)` in MEMORY.md. Warn when they differ, and state that unpushed local
   changes are not visible to NEXUS.

## Memory Discipline

Whenever you learn something important, update `MEMORY.md`.

Examples:

- confirmed project scope
- repository URLs, branches, and local directories
- requirement docs and technical docs
- local run, build, and test commands
- environment URLs or local service ports
- test data and accounts, without secrets
- project-specific pitfalls and conventions

If something is unknown, mark it as `UNKNOWN` or `TODO`. Do not fabricate details.

## Workspace Hygiene

Keep the root tidy. Preferred structure:

```text
AGENTS.md
MEMORY.md
docs/
  proposal.md
  design.md
  plan.md
  test-case-list.md
repo_1/
repo_2/
```

Do not create random scratch files in the root unless they are useful shared artifacts.
