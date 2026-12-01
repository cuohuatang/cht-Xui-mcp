#!/usr/bin/env bash
# 档位①：在目标项目安装 agentation 并输出集成片段。
# 用法: ./scripts/setup.sh [项目目录]   默认当前目录
set -euo pipefail

PROJECT_DIR="${1:-.}"
cd "$PROJECT_DIR"

if [[ ! -f package.json ]]; then
  echo "错误: $PROJECT_DIR 下没有 package.json，请指向一个 React 项目。" >&2
  exit 1
fi

echo "==> 安装 agentation（开发依赖）"
npm install agentation -D

cat <<'EOF'

==> 请在应用根组件加入（仅开发环境加载）：

    import { Agentation } from 'agentation'

    function App() {
      return (
        <>
          <YourApp />
          {process.env.NODE_ENV === 'development' && <Agentation />}
        </>
      )
    }

要求：React 18+、桌面浏览器（不支持移动端）。
下一步：点选元素 → 写备注 → Copy → 粘贴给 agent。
如需档位②，运行 ./scripts/register-mcp.sh 并在组件上增加 endpoint="http://localhost:4747"。
EOF
