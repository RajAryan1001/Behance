// Starts the API and the website together: `npm run dev` from the project root.
// No extra packages needed. Ctrl+C stops both.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'

const apps = [
  { name: 'api', dir: 'backend', color: '\x1b[34m' },
  { name: 'web', dir: 'frontend', color: '\x1b[35m' },
]

for (const { dir } of apps) {
  if (!existsSync(`${dir}/node_modules`)) {
    console.error(`\n${dir}/node_modules is missing — run "npm run setup" first.\n`)
    process.exit(1)
  }
}

const children = apps.map(({ name, dir, color }) => {
  const child = spawn('npm', ['run', 'dev'], { cwd: dir, shell: true, env: { ...process.env, FORCE_COLOR: '1' } })
  const prefix = `${color}[${name}]\x1b[0m `
  const pipe = (stream, out) => {
    let buf = ''
    stream.on('data', (d) => {
      buf += d
      const lines = buf.split(/\r?\n/)
      buf = lines.pop()
      for (const line of lines) out.write(prefix + line + '\n')
    })
  }
  pipe(child.stdout, process.stdout)
  pipe(child.stderr, process.stderr)
  child.on('exit', (code) => {
    console.log(`${prefix}stopped${code ? ` (exit code ${code})` : ''}`)
    if (name === 'api' && code) console.log(`${prefix}The API crashed — read the [api] lines above for the reason.`)
  })
  return child
})

const stop = () => {
  for (const c of children) c.kill()
  process.exit(0)
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
