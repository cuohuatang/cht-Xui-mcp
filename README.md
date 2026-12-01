# angent-ui-mcp

把 [agentation](https://github.com/benjitaylor/agentation) 的**浏览器视觉标注**与 **MCP 桥接**组装成一个开箱即用的两档工作流。本仓库是集成封装与自动化脚本，不复制、不修改上游源码。

> 上游 agentation：Benji Taylor，官网 [agentation.com](https://agentation.com)，许可证 PolyForm Shield 1.0.0。

## 两档模式

| 档位 | 组成 | 配置成本 | 适用 |
|---|---|---|---|
| **① 基础** | React 组件 + 复制粘贴 | 5 分钟 | 偶发 UI 反馈，零服务端 |
| **② 桥接** | ① + MCP server + watch-loop | 一次性 20–30 分钟 | 频繁迭代同一个页面 |

## 快速开始

### 档位①

```bash
npm install agentation -D
```

```tsx
import { Agentation } from 'agentation'

function App() {
  return (
    <>
      <YourApp />
      {process.env.NODE_ENV === 'development' && <Agentation />}
    </>
  )
}
```

点选元素 → 写备注 → Copy → 粘贴给 agent。要求 React 18+、桌面浏览器。

### 档位②

```bash
# 1. 注册 MCP server 到当前项目
./scripts/register-mcp.sh .

# 2. 组件改用 endpoint
# <Agentation endpoint="http://localhost:4747" />

# 3. 启动 server（保持运行）
npx -y agentation-mcp server

# 4. 验证
./scripts/verify-loop.sh
```

把 `references/claude-md-snippet.md` 加入 `CLAUDE.md` / `AGENTS.md`，说「watch mode」即可让 agent 自动 ACK → 改代码 → RESOLVE → 继续等。

## 作为 Skill 安装

本仓库根目录的 `SKILL.md` 符合 skill 规范（`name: angent-ui-mcp`，含 `description`），全局安装：

```bash
cp -r . ~/.codebuddy/skills/angent-ui-mcp/
grep -rl "^name: angent-ui-mcp" ~/.codebuddy/skills/*/SKILL.md
```

## 目录结构

```
angent-ui-mcp/
├── SKILL.md                        # skill 主文件
├── README.md
├── LICENSE
├── scripts/
│   ├── setup.sh                    # 档位①：安装依赖 + 输出集成片段
│   ├── register-mcp.sh             # 档位②：写入 .mcp.json
│   └── verify-loop.sh              # 验证 watch-loop 就绪
├── references/
│   ├── react-integration.md        # 组件集成详述
│   ├── mcp-watch-loop.md           # MCP 配置、工具、annotation 结构
│   └── claude-md-snippet.md        # 可粘贴的 agent 指令片段
└── examples/
    └── App.tsx                     # 完整 React 示例
```

## 版本

- `V0.01`：初始版本，封装档位①+②。
