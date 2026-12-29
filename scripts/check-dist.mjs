import { readFileSync, readdirSync, statSync } from 'node:fs'
import assert from 'node:assert/strict'

let bytes = 0
for (const path of readdirSync('dist', {recursive: true})) {
  const file = `dist/${path}`
  const stat = statSync(file)
  if (stat.isDirectory()) continue
  bytes += stat.size
  assert.match(path, /\.(html|js|css|svg)$/i)
  assert.doesNotMatch(readFileSync(file, 'utf8'), /Reference[/\\]|WBW_巫光|data:application\/pdf|data:image\/jpe?g/i)
}
console.log(`Static output: ${bytes} bytes, no private assets`)
