// Watches this folder and, a few seconds after you stop editing, commits and pushes to GitHub.
// GitHub Actions then rebuilds and redeploys the website. Run with: npm run sync
import { watch } from 'node:fs'
import { execSync } from 'node:child_process'

const IGNORE = /(^|[\/])(\.git|node_modules|dist)([\/]|$)/
const DELAY = 8000
let timer = null
let busy = false

const run = (cmd) => execSync(cmd, { stdio: 'pipe', encoding: 'utf8' }).trim()

function sync() {
  if (busy) return void (timer = setTimeout(sync, DELAY))
  busy = true
  try {
    run('git add -A')
    if (!run('git status --porcelain')) return
    const files = run('git diff --cached --name-only').split('\n')
    const stamp = new Date().toLocaleString('en-IN')
    run(`git commit -m "Auto-update ${stamp} (${files.length} file${files.length > 1 ? 's' : ''})"`)
    run('git push')
    console.log(`[${stamp}] pushed: ${files.slice(0, 5).join(', ')}${files.length > 5 ? ' …' : ''}`)
  } catch (e) {
    console.error('sync failed:', (e.stderr || e.message || '').toString().trim())
  } finally {
    busy = false
  }
}

watch('.', { recursive: true }, (_, file) => {
  if (!file || IGNORE.test(file)) return
  clearTimeout(timer)
  timer = setTimeout(sync, DELAY)
})
console.log('Auto-sync on: changes are pushed to GitHub ~8s after you stop editing. Ctrl+C to stop.')
sync()
