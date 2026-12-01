# 档位②：MCP 桥接与 watch-loop

## 启动 MCP server

```bash
npx -y agentation-mcp server
```

保持 agent 会话运行。组件端设 `endpoint="http://localhost:4747"`。

## 注册到各平台

### Claude Code / 通用 `.mcp.json`

```json
{
  "mcpServers": {
    "agentation": {
      "command": "npx",
      "args": ["-y", "agentation-mcp", "server"],
      "env": {
        "AGENTATION_STORE": "sqlite",
        "AGENTATION_EVENT_RETENTION_DAYS": "7"
      }
    }
  }
}
```

### OpenCode（`~/.config/opencode/opencode.json`）

```json
{
  "mcp": {
    "agentation": {
      "type": "local",
      "command": ["npx", "-y", "agentation-mcp", "server"],
      "environment": {
        "AGENTATION_STORE": "sqlite",
        "AGENTATION_EVENT_RETENTION_DAYS": "7"
      }
    }
  }
}
```

修改后重启客户端，`agentation_*` 工具立即可用。Codex / Gemini CLI 参照各自 MCP 配置格式，命令与参数相同。

可用脚本 `scripts/register-mcp.sh` 自动写入当前项目 `.mcp.json`。

## 环境变量

| 变量 | 说明 |
|---|---|
| `AGENTATION_STORE=sqlite` | 标注持久化（sqlite） |
| `AGENTATION_EVENT_RETENTION_DAYS=7` | 事件保留天数 |
| `AGENTATION_WEBHOOK_URL` | 标注变更时推送 webhook |

## MCP 工具

| 工具 | 参数 | 说明 |
|---|---|---|
| `agentation_list_sessions` | 无 | 列出活跃会话 |
| `agentation_get_session` | `sessionId` | 取会话全部标注 |
| `agentation_get_pending` | `sessionId` | 取会话待处理标注 |
| `agentation_get_all_pending` | 无 | 取所有会话待处理标注 |
| `agentation_acknowledge` | `annotationId` | 标记处理中 |
| `agentation_resolve` | `annotationId`, `summary?` | 标记已解决 |
| `agentation_dismiss` | `annotationId`, `reason` | 忽略（需理由） |
| `agentation_reply` | `annotationId`, `message` | 线程回复 |
| `agentation_watch_annotations` | `sessionId?`, `batchWindowSeconds?`(10/60), `timeoutSeconds?`(120/300) | **核心**：阻塞等待新标注 |

## Annotation 结构

```ts
type Annotation = {
  id: string
  x: number          // 视口宽度百分比 0-100
  y: number          // 距文档顶部像素
  comment: string    // 用户反馈文本
  element: string    // 标签名，如 "button"
  elementPath: string// CSS selector，grep 目标
  timestamp: number
  selectedText?: string
  boundingBox?: { x: number; y: number; width: number; height: number }
  nearbyText?: string
  cssClasses?: string
  nearbyElements?: string
  computedStyles?: string
  fullPath?: string
}
```

## 四种工作流模式

1. **复制粘贴**：人标注 → Copy → 粘贴给 agent。最简单，无服务端。
2. **MCP watch-loop（推荐）**：agent 阻塞等待 → 标注到达 → ACK → 按 `elementPath` 定位 → 改 → RESOLVE → 继续等。适合迭代 review。
3. **平台 Hook 被动注入**：用 hook 把待处理标注自动追加到每条 agent 消息，无需显式 watch mode。
4. **自驱动 critique**：双 agent——一个用浏览器自动加标注，另一个 watch 并修复，形成全自动 UI review 循环。

## watch-loop 指令

把 `references/claude-md-snippet.md` 加入 `CLAUDE.md` / `AGENTS.md`，然后说「watch mode」启动。启动前用 `scripts/verify-loop.sh` 验收。
