# 档位①：React 组件集成

## 安装

```bash
npm install agentation -D
```

要求：React 18+、桌面浏览器（移动端不支持）。用 `-D` 装成开发依赖，不要进生产包。

## 挂载组件

在应用根组件挂一次即可。务必用 `NODE_ENV` 守卫，避免生产环境加载：

```tsx
import { Agentation } from 'agentation'

export default function App() {
  return (
    <>
      <MainApp />
      {process.env.NODE_ENV === 'development' && <Agentation />}
    </>
  )
}
```

Next.js 项目可放在 `app/layout.tsx` 或 `src/App.tsx`，同样加 `NODE_ENV` 判断。

## 标注操作

| 操作 | 方式 |
|---|---|
| 标注元素 | 点工具栏激活 → 点任意元素，自动识别 selector |
| 标注文本 | 切换到文本模式 → 拖选跨元素文本 |
| 多选 | Cmd/Ctrl + 点选多个元素；或拖拽框选 |
| 区域标注 | 拖拽空白处也能框选区域 |
| 冻结动画 | 暂停 CSS / Web Animations / 视频，捕获特定帧 |
| 导出 | 点 Copy，得到结构化 markdown |

## 输出内容

每条标注携带：CSS selector（如 `body > main > button.cta`）、元素路径 `elementPath`、标签名、坐标/包围盒、类名、选中文本、周边文本、计算样式。agent 拿到后直接 grep `elementPath` 定位代码，不再需要「那个蓝色按钮」这类模糊描述。

示例输出：

```markdown
## Issue: 提交按钮缺少 loading 状态
**Element:** `button.checkout-submit-btn`
**Selector:** `div > button.submit-btn`
**Position:** (x: 340, y: 120)
**Note:** 点击后没有 loading 态，用户可能重复提交
```

## 连接到 agent

复制的 markdown 可直接贴给 Claude Code、Codex、Gemini、Grok 或任意 AI 工具。零服务端、零配置。

## 常见问题

- **工具栏不出现**：确认 `NODE_ENV === 'development'`、组件已挂载、浏览器控制台无报错。
- **选不到元素**：动画元素先用冻结模式；直接点元素本身而非子文本；禁用冲突的浏览器扩展。
- **复制失败**：检查剪贴板权限，或从输出面板手动复制。

## 升级档位②

组件增加一个属性即可，无需改动其他代码：

```tsx
<Agentation endpoint="http://localhost:4747" />
```

然后运行 `scripts/register-mcp.sh` 注册 MCP server。
