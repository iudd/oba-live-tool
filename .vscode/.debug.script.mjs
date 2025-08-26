import { spawn } from 'node:child_process'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const pkg = createRequire(import.meta.url)('../package.json')
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// write .debug.env
const envContent = Object.entries(pkg.debug.env).map(([key, val]) => `${key}=${val}`)
fs.writeFileSync(path.join(__dirname, '.debug.env'), envContent.join('\n'))

// bootstrap
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const child = spawn(
  npmCommand,
  ['run', 'dev'],
  {
    stdio: 'inherit',
    env: Object.assign(process.env, { VSCODE_DEBUG: 'true' }),
    shell: true, // 在Windows上使用shell模式
    cwd: process.cwd(), // 设置工作目录
  },
)

child.on('error', (err) => {
  console.error('Failed to start npm:', err)
  process.exit(1)
})
