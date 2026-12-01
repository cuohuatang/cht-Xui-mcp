#!/usr/bin/env node
/**
 * cht-Xui-mcp V0.02 —— 「启动cht-Xui-mcp」一键启动脚本
 *
 * 用法:
 *   node scripts/start.mjs                         # 仅启动服务 + 输出连接信息
 *   node scripts/start.mjs --project <路径或URL>    # 同时给目标项目注册 .mcp.json
 */
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CLI = path.join(REPO, 'node_modules', 'agentation-mcp', 'dist', 'cli.js')
const PORT = 4747
const ENDPOINT = `http://localhost:${PORT}`

const args = process.argv.slice(2)
const projectIdx = args.findIndex((a) => a === '--project' || a === '-p')
const project = projectIdx >= 0 ? args[projectIdx + 1] : null
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function health() {
  try {
    const res = await fetch(`${ENDPOINT}/health`, { signal: AbortSignal.timeout(3000) })
    return res.ok
  } catch { return false }
}

async function ensureServer() {
  if (await health()) { console.log('[cht-Xui-mcp] 服务已在运行'); return }
  console.log('[cht-Xui-mcp] 正在启动 MCP server ...')
  const child = spawn(process.execPath, [CLI, 'server'], {
    cwd: REPO, detached: true, stdio: 'ignore',
    env: { ...process.env, AGENTATION_STORE: 'sqlite', AGENTATION_EVENT_RETENTION_DAYS: '7' },
  })
  child.unref()
  for (let i = 0; i < 30; i++) {
    await sleep(500)
    if (await health()) { console.log('[cht-Xui-mcp] 服务已就绪'); return }
  }
  console.error('[cht-Xui-mcp] 启动超时，请手动运行: node ' + CLI + ' server')
  process.exitCode = 1
}

function registerMcp(target) {
  if (!target) return null
  const dir = path.resolve(target)
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    console.warn('[cht-Xui-mcp] 项目路径不存在，跳过 .mcp.json 写入: ' + target)
    return null
  }
  const file = path.join(dir, '.mcp.json')
  let data = { mcpServers: {} }
  if (fs.existsSync(file)) {
    try { data = JSON.parse(fs.readFileSync(file, 'utf8')) }
    catch { console.warn('[cht-Xui-mcp] .mcp.json 非法 JSON，跳过写入'); return null }
  }
  data.mcpServers ||= {}
  if (data.mcpServers.agentation) {
    console.log('[cht-Xui-mcp] .mcp.json 已存在 agentation 配置，跳过')
  } else {
    data.mcpServers.agentation = {
      command: process.execPath, args: [CLI, 'server'],
      env: { AGENTATION_STORE: 'sqlite', AGENTATION_EVENT_RETENTION_DAYS: '7' },
    }
    fs.writeFileSync(file, JSON.stringify(data, null, 2) + String.fromCharCode(10))
    console.log('[cht-Xui-mcp] 已写入 ' + file)
  }
  return file
}

await ensureServer()
const mcpFile = registerMcp(project)

console.log('=== MCP 客户端配置片段 (.mcp.json) ===')
console.log(JSON.stringify({ mcpServers: { agentation: {
  command: process.execPath, args: [CLI, 'server'],
  env: { AGENTATION_STORE: 'sqlite', AGENTATION_EVENT_RETENTION_DAYS: '7' },
} } }, null, 2))

console.log('=== 实时在线状态链接 ===')
console.log('状态接口: ' + ENDPOINT + '/status')
console.log('健康检查: ' + ENDPOINT + '/health')
console.log('本地状态看板: file://' + path.join(REPO, 'docs', 'status.html'))

console.log('=== 下一步 ===')
console.log('1) 在目标 React 项目挂载 examples/ChtXuiWatch.tsx')
console.log('2) <Agentation endpoint="' + ENDPOINT + '" onSubmit={...} /> —— onSubmit 会显示发送图标')
console.log('3) 对 agent 说「watch mode」进入自动 ACK → 改代码 → RESOLVE 循环')
if (mcpFile) console.log('4) 目标项目已注册 MCP: ' + mcpFile)
