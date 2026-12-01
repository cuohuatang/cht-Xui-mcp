---
name: cht-Xui-mcp
description: (cht-Xui-mcp V0.02) One-command agentation visual UI feedback + MCP watch-loop. Trigger on "启动cht-Xui-mcp" / "start cht-Xui-mcp" to auto-start the MCP server, register .mcp.json, mount the toolbar with a Send icon (default neutral watch mode), and return live connection links. Also use for UI annotation delivery by copy-paste (tier 1) or auto ACK→RESOLVE watch-loop (tier 2).
---

# cht-Xui-mcp V0.02 —— agentation ①+② 一键封装

把 [agentation](https://github.com/benjitaylor/agentation) 的**浏览器视觉标注**和 **MCP 桥接**组装成一个开箱即用的两档工作流。本封装只做集成与自动化，不复制上游源码（上游许可证：PolyForm Shield 1.0.0）。

## 什么时候用

- 人能在浏览器里指着真实 UI 说「这里不对」，但描述不清是哪个元素。
- 需要把 CSS selector、元素路径、坐标、选中文本等结构化信息交给编码 agent。
- 档位①适合一次性反馈；档位②适合迭代式 UI review（agent 自动盯着标注、改完自动 resolve）。

**不要用**：全新会话的浏览器验证（用 `agent-browser`）、计划/diff 审批（用 `plannotator`）、移动端 UI（agentation 只支持桌面浏览器 + React 18+）。

## 启动指令（V0.02 新增）

当用户说 **「启动cht-Xui-mcp」**（或 "start cht-Xui-mcp"）时，自动完成：

1. 运行 `node scripts/start.mjs [--project <目标项目路径>]`：
   - 检查并拉起 `agentation-mcp server`（端口 4747，SQLite 持久化）
   - 若给了目标项目路径，自动写入/校验其 `.mcp.json`
2. 返回三类连接信息：
   - **MCP 客户端配置片段**（.mcp.json，可直接粘贴）
   - **实时在线状态链接**：`http://localhost:4747/status`、`http://localhost:4747/health`
   - **本地状态看板**：`docs/status.html`（浏览器打开即看在线状态）
3. 组件端使用 `examples/ChtXuiWatch.tsx` 挂载，默认进入中性 watch mode。

> 「开发智能体给出的修改项目连接」= 目标 React 项目的本地路径（或部署 URL），传给 `--project` 即可自动注册 MCP 并给出挂载提示。

## 发送图标与默认 watch mode（V0.02 新增）

上游 agentation v3.x 的控制栏已内置 **发送图标**（`aria-label="Send Annotations"`），但只有提供 `onSubmit` 或配置 webhook 时才显示。V0.02 通过 `examples/ChtXuiWatch.tsx` 提供 `onSubmit` 让图标出现，且默认中性（不强制 intent/severity）：

```tsx
import ChtXuiWatch from './ChtXuiWatch'

function App() {
  return (
    <>
      <YourApp />
      <ChtXuiWatch />
    </>
  )
}
```

点选元素 → 写备注 → 点控制栏的**发送图标** → 标注进入 MCP → agent 在 watch mode 下自动 ACK → 改代码 → RESOLVE。

## 两档模式

| 档位 | 组成 | 配置成本 | 适用 |
|---|---|---|---|
| ① 基础 | React 组件 + 复制粘贴 | 5 分钟 | 偶发 UI 反馈，零服务端 |
| ② 桥接 | ① + MCP server + watch-loop | 一次性 20–30 分钟 | 频繁来回磨一个页面 |

### 档位①：组件集成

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

要点：
- **务必用 `NODE_ENV` 包裹**，只在开发环境加载。
- 点选元素自动捕获 selector；支持文本选择、Cmd/Ctrl 多选、拖拽区域选择、动画暂停。
- 输出带 selector、位置、上下文的 markdown，直接粘贴给 Claude Code / Codex / Gemini 等任意 agent。

完整示例见 `examples/App.tsx`，逐步说明见 `references/react-integration.md`。

### 档位②：MCP 桥接

启动 MCP server：

```bash
npx -y agentation-mcp server
```

组件增加到 endpoint：

```tsx
<Agentation endpoint="http://localhost:4747" />
```

在 MCP 客户端注册（以 `.mcp.json` 为例）：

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

其他平台（Claude Code / Codex / Gemini CLI / OpenCode）的配置路径见 `references/mcp-watch-loop.md`。可用一键脚本 `scripts/register-mcp.sh` 写入当前项目的 `.mcp.json`。

## MCP 工具（agent 侧）

| 工具 | 用途 |
|---|---|
| `agentation_list_sessions` | 列出所有活跃标注会话 |
| `agentation_get_session` | 获取某会话及其全部标注 |
| `agentation_get_pending` | 获取某会话的待处理标注 |
| `agentation_get_all_pending` | 获取所有会话的待处理标注 |
| `agentation_acknowledge` | 标记标注为「处理中」 |
| `agentation_resolve` | 标记标注为「已解决」，可附摘要 |
| `agentation_dismiss` | 忽略标注（需给理由） |
| `agentation_reply` | 在标注线程中回复 |
| `agentation_watch_annotations` | **核心**：阻塞等待新标注（batchWindowSeconds 默认 10 / 最大 60，timeoutSeconds 默认 120 / 最大 300） |

## watch-loop 工作流

在 `CLAUDE.md` / `AGENTS.md` 加入 `references/claude-md-snippet.md` 的内容后，说「watch mode」即可启动循环：

1. `agentation_watch_annotations` 阻塞等待
2. 人在浏览器加标注 → agent 收到批次
3. `agentation_acknowledge(annotationId)`
4. 用 `elementPath` 作为 grep 目标定位代码
5. 做最小改动
6. `agentation_resolve(annotationId, "改动摘要")`
7. 回到第 1 步继续监听

用 `scripts/verify-loop.sh` 在启动前验证 MCP 可达性与 ACK→RESOLVE 流程。

## 脚本

- `scripts/setup.sh`：在目标项目安装 agentation 依赖并生成集成片段
- `scripts/register-mcp.sh`：注册 MCP server 到当前项目 `.mcp.json`
- `scripts/verify-loop.sh`：验证 watch-loop 健康状态

## 上游归属

agentation 由 Benji Taylor 开发，官网 agentation.com，仓库 `benjitaylor/agentation`，许可证 PolyForm Shield 1.0.0。本仓库仅为集成封装与自动化脚本，不修改、不重新分发上游源码。
