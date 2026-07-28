---
name: nexuspow
description: Local-first CLI for initializing agent-ready development workspaces.
---

# nexuspow CLI

`nexuspow` prepares local development workspaces from local catalog configuration and bundled runtime assets.

The CLI does not require a private package registry, private Git server, or remote skill marketplace.

## Commands

- `nexuspow`: opens the interactive workspace setup flow.
- `nexuspow init <workspace_path>`: initializes a base workspace with templates, docs, and bundled workflow skills. It does not load catalog files or clone repositories.

## Catalog configuration

Interactive mode loads catalog data from:

1. `./nexuspow.config.json`
2. `~/.config/nexuspow/catalog.json`
3. bundled `assets/examples/catalog.json`

## Package

The CLI package is `nexuspow`, and the executable command is `nexuspow`.
