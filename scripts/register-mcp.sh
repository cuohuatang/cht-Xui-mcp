#!/usr/bin/env bash
# 档位②：把 agentation-mcp server 注册到当前项目的 .mcp.json。
# 用法: ./scripts/register-mcp.sh [项目目录]   默认当前目录
set -euo pipefail

PROJECT_DIR="${1:-.}"
cd "$PROJECT_DIR"

MCP_FILE=".mcp.json"

if [[ -f "$MCP_FILE" ]] && grep -q '"agentation"' "$MCP_FILE"; then
  echo "已存在 agentation MCP 配置，跳过写入。"
  exit 0
fi

python3 - "$MCP_FILE" <<'PY'
import json, sys
from pathlib import Path

path = Path(sys.argv[1])
data = {"mcpServers": {}}
if path.exists():
    try:
        data = json.loads(path.read_text())
    except json.JSONDecodeError:
        print(f"错误: {path} 不是合法 JSON，未覆盖。", file=sys.stderr)
        sys.exit(1)
    data.setdefault("mcpServers", {})

data["mcpServers"]["agentation"] = {
    "command": "npx",
    "args": ["-y", "agentation-mcp", "server"],
    "env": {
        "AGENTATION_STORE": "sqlite",
        "AGENTATION_EVENT_RETENTION_DAYS": "7",
    },
}
path.write_text(json.dumps(data, indent=2) + "\n")
print(f"已写入 {path}")
PY

echo ""
echo "可选环境变量："
echo "  AGENTATION_STORE=sqlite              标注持久化"
echo "  AGENTATION_EVENT_RETENTION_DAYS=7     事件保留天数"
echo "  AGENTATION_WEBHOOK_URL=...            标注变更 webhook"
