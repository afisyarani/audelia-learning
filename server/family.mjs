// Optional, single-family sync service. Run outside the public web server.
// Bind only to loopback and place behind your own HTTPS reverse proxy.
import { createServer } from 'node:http'
import { timingSafeEqual } from 'node:crypto'
import {
  readFileSync,
  writeFileSync,
  renameSync,
  existsSync,
  mkdirSync,
} from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { combine, validate } from '../world/store.js'
export function familyServer({ origin, token, filename }) {
  if (
    !origin ||
    new URL(origin).origin !== origin ||
    !token ||
    token.length < 32 ||
    !filename
  )
    throw Error(
      'Set FAMILY_ORIGIN, FAMILY_TOKEN (32+ random characters) and FAMILY_FILE',
    )
  filename = resolve(filename)
  const auth = Buffer.from('Bearer ' + token)
  mkdirSync(dirname(filename), { recursive: true, mode: 0o700 })
  let state = existsSync(filename)
    ? validate(JSON.parse(readFileSync(filename, 'utf8')))
    : null
  return createServer(async (req, res) => {
    const send = (code, msg = '') => {
      res.writeHead(code, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      })
      res.end(msg)
    }
    if (req.url !== '/sync' || req.headers.origin !== origin) return send(403)
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type')
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
    if (req.method === 'OPTIONS') return send(204)
    const key = Buffer.from(req.headers.authorization ?? '')
    if (
      req.method !== 'POST' ||
      key.length !== auth.length ||
      !timingSafeEqual(key, auth)
    )
      return send(403)
    if (!req.headers['content-type']?.startsWith('application/json'))
      return send(415)
    try {
      const chunks = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > 16000000) return send(413)
        chunks.push(chunk)
      }
      const incoming = validate(JSON.parse(Buffer.concat(chunks)))
      // Complete the read/merge/replace synchronously to serialize concurrent updates.
      const next = state ? combine(state, incoming) : incoming
      const payload = JSON.stringify(next)
      if (Buffer.byteLength(payload) > 16000000) return send(413)
      writeFileSync(filename + '.tmp', payload, { mode: 0o600 })
      renameSync(filename + '.tmp', filename)
      state = next
      send(200, payload)
    } catch {
      send(400)
    }
  })
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const {
    FAMILY_ORIGIN: origin,
    FAMILY_TOKEN: token,
    FAMILY_FILE: filename,
  } = process.env
  if (
    !filename ||
    resolve(filename).startsWith(resolve('.') + '/') ||
    resolve(filename).startsWith(resolve('.') + '\\')
  )
    throw Error('Store family data outside your working directory')
  familyServer({ origin, token, filename }).listen(8790, '127.0.0.1', () =>
    console.log('Family sync on 127.0.0.1:8790'),
  )
}
