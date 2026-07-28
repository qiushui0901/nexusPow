#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'USAGE'
Usage:
  init_workspace.sh <workspace_path>

Behavior:
  - delegates to `nexuspow init <workspace_path>` so the skill and CLI share one initialization implementation
  - creates the base workspace from bundled nexuspow runtime assets

Environment variables:
  NEXUSPOW_CLI Optional. Path to a nexuspow executable to use instead of auto-detection.
USAGE
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" || $# -lt 1 ]]; then
  usage
  exit 0
fi

TARGET_DIR="$1"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

run_nexuspow_init() {
  local repo_root

  if [[ -n "${NEXUSPOW_CLI:-}" ]]; then
    "$NEXUSPOW_CLI" init "$TARGET_DIR"
    return
  fi

  if repo_root="$(cd "$SCRIPT_DIR/../../../.." 2>/dev/null && pwd)"; then
    if [[ -f "$repo_root/cli/bin/nexuspow.mjs" ]]; then
      node "$repo_root/cli/bin/nexuspow.mjs" init "$TARGET_DIR"
      return
    fi
  fi

  if command -v nexuspow >/dev/null 2>&1; then
    nexuspow init "$TARGET_DIR"
    return
  fi

  npx -y nexuspow init "$TARGET_DIR"
}

run_nexuspow_init
