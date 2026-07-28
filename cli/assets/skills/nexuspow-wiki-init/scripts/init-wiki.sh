#!/usr/bin/env bash
# init-wiki.sh — 从模板初始化一个 LLM Wiki 知识库
#
# 用法：
#   bash init-wiki.sh <WIKI_PATH> <DOMAIN>
#
# 示例：
#   bash init-wiki.sh ~/my-wiki "研究 LLM 应用架构与工程实践，涵盖 Agent、RAG、微调等主题"
#
# 说明：
#   - 脚本从与自身同级的 ../templates/ 目录读取模板文件
#   - 复制到目标目录后，将模板中的占位符替换为实际值
#   - 占位符：{{DOMAIN}} {{TODAY}}

set -euo pipefail

# ── 参数检查 ────────────────────────────────────────────────
if [[ $# -lt 2 ]]; then
  echo "Usage: bash init-wiki.sh <WIKI_PATH> <DOMAIN>"
  echo "  WIKI_PATH  目标知识库根目录（绝对或相对路径）"
  echo "  DOMAIN     领域描述，一两句话，建议用引号包裹"
  exit 1
fi

WIKI_PATH="$1"
DOMAIN="$2"
TODAY="$(date +%Y-%m-%d)"

# 脚本所在目录，用于定位 templates/
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEMPLATES_DIR="$SCRIPT_DIR/../templates"

# ── 辅助函数 ────────────────────────────────────────────────
# 复制模板文件到目标路径，并替换占位符
copy_template() {
  local src="$1"      # 模板文件名（相对于 TEMPLATES_DIR）
  local dst="$2"      # 目标完整路径

  # 确保父目录存在
  mkdir -p "$(dirname "$dst")"

  # 复制并替换占位符（sed -e 链式替换）
  sed \
    -e "s|{{DOMAIN}}|${DOMAIN}|g" \
    -e "s|{{TODAY}}|${TODAY}|g" \
    "$TEMPLATES_DIR/$src" > "$dst"

  echo "  [ok] $dst"
}

# ── Step 1：建立目录结构 ─────────────────────────────────────
echo "==> Step 1: 创建目录结构"
mkdir -p "$WIKI_PATH"/{raw/{articles,papers,transcripts,assets},entities,concepts,comparisons,procedures,skills,outputs/{qa,articles,memos,slides,social}}
echo "  [ok] 目录结构创建完成"

# ── Step 2–7：复制模板文件 ───────────────────────────────────
echo "==> Step 2-7: 复制并初始化模板文件"
copy_template "SCHEMA.md"            "$WIKI_PATH/SCHEMA.md"
copy_template "CLAUDE.md"            "$WIKI_PATH/CLAUDE.md"
copy_template "index.md"             "$WIKI_PATH/index.md"
copy_template "log.md"               "$WIKI_PATH/log.md"
copy_template "skills-README.md"     "$WIKI_PATH/skills/README.md"
copy_template "procedure-template.md" "$WIKI_PATH/procedures/_template.md"

# ── Step 8：创建 AGENTS.md 符号链接 ──────────────────────────
echo "==> Step 8: 创建 AGENTS.md 符号链接"
ln -sf "$WIKI_PATH/CLAUDE.md" "$WIKI_PATH/AGENTS.md"
echo "  [ok] $WIKI_PATH/AGENTS.md -> CLAUDE.md"

# ── Step 9：验证 ─────────────────────────────────────────────
echo "==> Step 9: 验证"
MISSING=0
for f in \
  "$WIKI_PATH/SCHEMA.md" \
  "$WIKI_PATH/CLAUDE.md" \
  "$WIKI_PATH/AGENTS.md" \
  "$WIKI_PATH/index.md" \
  "$WIKI_PATH/log.md" \
  "$WIKI_PATH/skills/README.md" \
  "$WIKI_PATH/procedures/_template.md"
do
  if [[ -e "$f" ]]; then
    echo "  [ok] $f"
  else
    echo "  [MISSING] $f"
    MISSING=$((MISSING + 1))
  fi
done

echo ""
if [[ $MISSING -eq 0 ]]; then
  echo "知识库初始化完成：$WIKI_PATH"
  echo ""
  echo "下一步："
  echo "  1. 按需调整 SCHEMA.md 中的 Tag Taxonomy（加入领域专属标签）"
  echo "  2. 摄入第一篇资料：把文章 URL 或文本发给 AI，说"帮我把这个加进来""
else
  echo "警告：有 $MISSING 个文件未能正确生成，请检查上方输出。"
  exit 1
fi
