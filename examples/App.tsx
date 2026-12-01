import { Agentation } from 'agentation'

/**
 * 档位①示例：开发环境挂载 agentation 标注工具栏。
 * 标注后点 Copy，把结构化 markdown 粘贴给任意编码 agent。
 */
function MainApp() {
  return (
    <main>
      <h1>示例页面</h1>
      <button className="primary">提交</button>
    </main>
  )
}

export default function App() {
  return (
    <>
      <MainApp />

      {/* 档位①：仅复制粘贴模式 */}
      {process.env.NODE_ENV === 'development' && <Agentation />}

      {/* 档位②：改用下面这行，连接本地 MCP server
      {process.env.NODE_ENV === 'development' && (
        <Agentation endpoint="http://localhost:4747" />
      )}
      */}
    </>
  )
}
