import { Agentation, type Annotation } from 'agentation'

/**
 * cht-Xui-mcp V0.02 —— 默认「watch mode」集成组件
 *
 * 把本文件复制到你的 React 项目（例如 src/ChtXuiWatch.tsx），
 * 在应用根组件挂载一次即可。仅在开发环境加载。
 *
 * 关键点：
 * - endpoint 指向本地 MCP server（启动指令会自动拉起）
 * - 提供 onSubmit 后，agentation 工具栏会显示「发送」图标（Send Annotations）
 * - 默认中性模式：不强制 intent/severity，发送即进入 watch-loop
 */
export default function ChtXuiWatch() {
  if (process.env.NODE_ENV !== 'development') return null

  return (
    <Agentation
      endpoint="http://localhost:4747"
      appName="cht-Xui-mcp"
      onSubmit={async (output: string, annotations: Annotation[]) => {
        console.log('[cht-Xui-mcp] watch mode: 已发送 ' + annotations.length + ' 条标注')
        console.log(output)
      }}
    />
  )
}
