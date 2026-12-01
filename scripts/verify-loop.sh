#!/usr/bin/env bash
# 验证档位②的 watch-loop 是否就绪。
# 用法: ./scripts/verify-loop.sh
set -euo pipefail

echo "==> 检查 agentation-mcp 是否可执行"
if command -v npx >/dev/null 2>&1; then
  echo "  npx: OK ($(npx --version))"
else
  echo "  错误: 未找到 npx，请先安装 Node.js。" >&2
  exit 1
fi

echo "==> 检查 MCP server 是否可启动（超时 20s）"
if timeout 20 npx -y agentation-mcp server --help >/dev/null 2>&1; then
  echo "  agentation-mcp: OK"
else
  echo "  提示: 无法确认 server 启动，请手动运行 npx -y agentation-mcp server"
fi

echo "==> 检查 HTTP endpoint 4747"
if curl -s -o /dev/null -w '%{http_code}' --max-time 3 http://localhost:4747 2>/dev/null | grep -qE '^(200|204|301|302|400|401|404)$'; then
  echo "  endpoint: 可达"
else
  echo "  endpoint: 不可达（请确认 MCP server 正在运行，且组件已设 endpoint）"
fi

echo ""
echo "==> 手工验收清单"
echo "  1. 浏览器打开开发页面，右下角出现工具栏"
echo "  2. 点一个元素加标注，确认 agent 侧 agentation_get_all_pending 能看到"
echo "  3. agent acknowledge → 改代码 → resolve，确认标注状态更新"
echo "  4. watch_annotations 能在新标注到达时返回"
