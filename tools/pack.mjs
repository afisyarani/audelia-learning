import fs from 'node:fs'
import { createHash } from 'node:crypto'
import path from 'node:path'
const hash = (b) => createHash('sha256').update(b).digest('hex')
const list = [
  ...fs
    .readdirSync('.')
    .filter((f) => f.endsWith('.html') || f === 'app.webmanifest'),
]
for (const dir of ['assets', 'world']) {
  for (const item of fs.readdirSync(dir, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (item.isFile())
      list.push(path.join(item.parentPath, item.name).split(path.sep).join('/'))
  }
}
let bytes = 0
const files = list.sort().map((f) => {
  const b = fs.readFileSync(f)
  bytes += b.length
  return [f, hash(b)]
})
const id = hash(JSON.stringify(files)).slice(0, 16)
const source =
  'const PACK = ' + JSON.stringify({ id, bytes, files }, null, 2) + '\n'
if (process.argv.includes('--check')) {
  if (source !== fs.readFileSync('offline.js', 'utf8'))
    throw Error('Regenerate offline.js with node tools/pack.mjs')
} else fs.writeFileSync('offline.js', source)
console.log(id, files.length, 'files', bytes, 'bytes')
