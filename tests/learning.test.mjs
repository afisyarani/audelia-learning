import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { randomBytes } from 'node:crypto'
import {
  today,
  shift,
  course,
  books,
  lab,
  blends,
  arithmetic,
  maze,
  status,
  merge,
} from '../world/course.js'
import {
  fresh,
  blank,
  legacy,
  validate,
  combine,
  logEntry,
} from '../world/store.js'
import { familyServer } from '../server/family.mjs'
const data = (file) =>
  JSON.parse(readFileSync('world/' + file + '.json', 'utf8'))
const { words, phrases, geo, chars, chapters, stories } = data('bank')
test('content coverage, references and unique identifiers', () => {
  const all = [...phrases, ...words]
  assert.equal(new Set(all.map((x) => x[0])).size, 333)
  for (const v of all) assert.ok(v.length === 5 && v.every(Boolean))
  assert.deepEqual(
    stories.map((ar) => ar.length),
    [50, 50],
  )
  assert.equal(new Set(books.map((x) => x[0])).size, 24)
  assert.equal(new Set(lab.map((x) => x[0])).size, 24)
  for (const b of books) assert.ok(b[3] !== b[4] && b.length === 5)
  assert.equal(course.length, 180)
  for (const [i, c] of course.entries()) {
    assert.equal(c.d, i)
    assert.equal(c.week, Math.floor(i / 5) + 1)
    assert.ok(phrases[c.phrase] && words[c.word] && books[c.book] && lab[c.lab])
  }
  assert.equal(phrases[course[2].phrase][0], '请拿出铅笔')
  assert.equal(geo.length, 50)
  assert.equal(new Set(geo.map((c) => c[0])).size, 50)
  for (const [code] of geo)
    assert.ok(data('flags')[code].startsWith('data:image/svg+xml;base64,'))
  assert.equal(chars.length, 100)
  const st = data('strokes')
  for (const [c] of chars)
    assert.ok(
      st[c].strokes.length > 0 && st[c].medians.length === st[c].strokes.length,
    )
  assert.deepEqual(
    chapters.map((c) => c[3].length),
    [7, 4, 5, 6, 3, 3, 3],
  )
  for (let row of blends) assert.equal(row.length, 20)
})
test('audio index has one complete, nonempty MP3 per entry', () => {
  for (const [name, rows] of [
    ['class', phrases],
    ['words', words],
  ]) {
    const idx = data('media/' + name)
    const raw = readFileSync('world/media/' + name + '.bin')
    let cursor = 0
    for (const [off, n] of Object.values(idx)) {
      assert.equal(off, cursor)
      assert.equal(raw.subarray(off, off + 3).toString(), 'ID3')
      assert.ok(n > 1000)
      cursor += n
    }
    assert.equal(cursor, raw.length)
    for (const [w] of rows) assert.ok(idx[w])
  }
})
test('30 unique solvable robot grids and 1600 arithmetic challenges', () => {
  const ids = new Set()
  for (let i = 0; i < 30; i++) {
    const { size, path, walls } = maze(i)
    ids.add([size, ...walls].join('/'))
    assert.equal(path[0], 0)
    assert.equal(path.at(-1), size * size - 1)
    for (let k = 1; k < path.length; k++) {
      assert.ok(!walls.includes(path[k]))
      assert.ok([1, size].includes(path[k] - path[k - 1]))
    }
  }
  assert.equal(ids.size, 30)
  for (let i = 0; i < 400; i++)
    for (let l = 0; l < 4; l++) {
      const { a, b, op, ans } = arithmetic(i, l)
      assert.equal(ans, { '+': a + b, '−': a - b, '×': a * b, '÷': a / b }[op])
      assert.ok(Number.isInteger(ans) && ans >= 0)
    }
})
test('Malaysia midnight, assisted answers and spaced retention', () => {
  assert.equal(today(Date.parse('2026-12-18T16:01:00Z')), '2026-12-19')
  const trial = (i) => ({
    kind: 'quiz',
    ok: true,
    at: i,
    variant: i % 2,
    date: shift('2026-12-19', i),
  })
  const attempts = Array.from({ length: 5 }, (_, i) => trial(i))
  assert.equal(status(attempts).stage, 'Independent')
  assert.equal(
    status(attempts.map((e) => ({ ...e, variant: 0 }))).stage,
    'Practising',
  )
  assert.equal(
    status(attempts.map((e) => ({ ...e, hint: true }))).stage,
    'Practising',
  )
  assert.equal(status([...attempts, trial(11)]).stage, 'Retained')
  assert.equal(
    status([...attempts, { ...trial(12), ok: false }]).stage,
    'Practising',
  )
})
test('repeat-safe legacy copy, invalid JSON structure, idempotent merges and deletion', () => {
  const saves = {
    audelia_story_done: '[1,2]',
    extra: '1',
    audelia_math_v1: 'broken',
  }
  const storage = {
    length: 3,
    key: (i) => Object.keys(saves)[i],
    getItem: (k) => saves[k],
  }
  assert.deepEqual(
    { ...legacy(storage), ...legacy(storage) },
    { audelia_story_done: [1, 2] },
  )
  assert.throws(() => validate({ version: 2, profiles: [] }))
  const a = blank(),
    b = structuredClone(a)
  const e = logEntry('Maths', '1+2', 'quiz', true, false, 'v1', 2)
  assert.equal(merge([e], [e]).length, 1)
  a.profiles[0].events.push(e)
  assert.deepEqual(combine(a, b), a)
  const c = blank()
  c.deleted.push(a.selected)
  assert.deepEqual(combine(c, a), c)
})
test('private sync rejects other origins and keys, merges two devices and retains deletions', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'world-server-')),
    token = randomBytes(32).toString('hex'),
    origin = 'https://example.test'
  const server = familyServer({
    origin,
    token,
    filename: join(dir, 'family.json'),
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => {
    server.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const send = (obj, key = token, site = origin) =>
    fetch('http://127.0.0.1:' + server.address().port + '/sync', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + key,
        Origin: site,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(obj),
    })
  const a = blank(),
    b = structuredClone(a)
  assert.equal((await send(a, 'another family')).status, 403)
  assert.equal((await send(a, token, 'https://bad.example')).status, 403)
  assert.equal((await send({})).status, 400)
  a.profiles[0].events.push(
    logEntry('Hanzi', '大', 'quiz', true, false, 'one', 5),
  )
  b.profiles[0].events.push(
    logEntry('Hanzi', '小', 'quiz', true, false, 'two', 5),
  )
  await Promise.all([send(a), send(b)])
  for (const obj of [b, a, b])
    assert.equal((await (await send(obj)).json()).profiles[0].events.length, 2)
  const c = blank()
  c.deleted.push(a.selected)
  await send(c)
  const next = await (await send(b)).json()
  assert.equal(next.profiles.length, 1)
  assert.equal(next.profiles[0].id, c.selected)
})
