import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  normalise,
  operators,
  sizes,
  questions,
  validProblem,
  options,
  workings,
  expression,
  result,
  mark,
  roundValid,
  report,
  tableQuestions,
} from '../world/numbers.js'
import { prayers, prayerPath, verses, washing } from '../world/recitations.js'
import { diagram } from '../world/diagrams.js'
const { chapters } = JSON.parse(readFileSync('world/bank.json', 'utf8'))
function rng() {
  let seed = 793
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}
function evaluate(x) {
  const items = x.split(' ')
  let v = Number(items[0])
  for (let i = 1; i < items.length; i += 2)
    v = result({ a: v, op: items[i], b: Number(items[i + 1]) })
  return v
}
function verify(q) {
  assert.ok(validProblem(q))
  const choices = options(q)
  assert.equal(new Set(choices).size, 4)
  assert.ok(choices.includes(result(q)))
  assert.ok(choices.every((v) => Number.isInteger(v) && v >= 0 && v < 1e8))
  const { steps, check } = workings(q)
  assert.equal(steps.at(-1).rest, q.op === '÷' ? 0 : result(q))
  for (const line of [...steps.map((s) => s.line), ...check.split(' · ')]) {
    const [l, r] = line.split(' = ')
    assert.equal(evaluate(l), Number(r), line)
  }
}
test('every combination of operations, digit widths, set lengths and exact worked steps', () => {
  const rand = rng()
  for (let i = 0; i < 40; i++)
    assert.ok(
      options({ a: 9999, b: 9999, op: '×' }, rand).every((x) => x < 1e8),
    )
  for (let mask = 1; mask < 16; mask++)
    for (let left = 1; left <= 4; left++)
      for (let right = 1; right <= 4; right++)
        for (const count of sizes) {
          const ops = operators.filter((_, i) => mask & (1 << i))
          const c = normalise({ left, right, count, ops })
          assert.equal(c.left, left)
          assert.equal(
            c.right,
            ops.some((o) => ['−', '÷'].includes(o))
              ? Math.min(left, right)
              : right,
          )
          const qs = questions(c, rand)
          assert.equal(qs.length, count)
          const counts = ops.map((op) => qs.filter((q) => q.op === op).length)
          assert.ok(Math.max(...counts) - Math.min(...counts) <= 1)
          for (const q of qs) {
            assert.ok(ops.includes(q.op))
            assert.equal(String(q.a).length, c.left)
            assert.equal(String(q.b).length, c.right)
            if (q.op === '÷') assert.ok(q.b >= 2 && result(q) >= 2)
            verify(q)
          }
        }
  assert.equal(
    new Set(
      questions({ ops: ['÷'], left: 1, right: 1, count: 20 }, rand).map(
        expression,
      ),
    ).size,
    6,
  )
})
test('tables from 2 to 12 cover all twelve facts and both directions', () => {
  for (let n = 2; n <= 12; n++)
    for (const divide of [true, false]) {
      const list = tableQuestions(n, divide)
      assert.equal(new Set(list.map(expression)).size, 12)
      for (const q of list) {
        verify(q)
        assert.equal(q.b, n)
        assert.equal(q.op, divide ? '÷' : '×')
        assert.ok((divide ? result(q) : q.a) <= 12)
      }
    }
})
test('only the first submission counts, hints and retries survive serialisation', () => {
  const round = {
    id: 'set',
    qs: [
      { a: 11, b: 11, op: '−' },
      { a: 250, b: 5, op: '÷' },
    ],
    answers: [],
    hint: true,
    i: 0,
  }
  assert.ok(mark(round, 0).ok)
  assert.equal(mark(round, 1), null)
  round.i++
  round.hint = false
  assert.equal(mark(round, NaN), null)
  assert.equal(mark(round, 51).ok, false)
  const resumed = JSON.parse(JSON.stringify(round))
  assert.ok(roundValid(resumed))
  assert.deepEqual(report(resumed), {
    good: 1,
    helped: 1,
    total: 2,
    missed: [round.qs[1]],
  })
  resumed.qs[1].b = 0
  assert.equal(roundValid(resumed), false)
  assert.equal(roundValid({ ...round, complete: true, answers: [] }), false)
  assert.equal(validProblem({ a: 3, b: 2, op: '÷' }), false)
})
function reading([arab, rumi, ms]) {
  assert.match(arab, /\p{Script=Arabic}/u)
  assert.ok(rumi.length > 3 && ms.length > 3)
}
test('reading aids align with the original 31 ayat and wuduk has an illustration at every step', () => {
  assert.equal(chapters.length, 7)
  assert.equal(chapters.flatMap(verses).length, 31)
  for (const ch of chapters) {
    const lines = verses(ch)
    assert.deepEqual(
      lines.map((a) => a[0]),
      ch[3],
    )
    lines.forEach(reading)
  }
  assert.equal(washing.length, 11)
  assert.deepEqual(
    washing.map((x) => x.art),
    [
      'tap',
      'hands',
      'mouth',
      'nose',
      'face',
      'arm',
      'head',
      'ear',
      'foot',
      'order',
      'dua',
    ],
  )
  for (const step of washing) {
    assert.match(diagram(step.art, step.title), /role="img"/)
    step.lines.forEach(reading)
  }
})
test('each prayer has the correct rakaat sequence, two sujud per rakaat and ordered closing steps', () => {
  assert.deepEqual(
    prayers.map((p) => p[1]),
    [2, 4, 4, 3, 4],
  )
  prayers.forEach(([, count], i) => {
    const list = prayerPath(i, chapters)
    assert.equal(
      list.filter((s) => s.title === 'Doa qunut').length,
      i === 0 ? 1 : 0,
    )
    assert.equal(
      list.filter((s) => s.title === 'Tahiyat awal').length,
      count > 2 ? 1 : 0,
    )
    assert.deepEqual(
      list.slice(-4).map((s) => s.title),
      ['Tahiyat akhir', 'Selawat', 'Salam pertama', 'Salam kedua'],
    )
    for (let r = 1; r <= count; r++) {
      const steps = list.filter((s) => s.r === r)
      assert.deepEqual(
        steps.filter((s) => s.tag === 'Rukun').map((s) => s.title),
        [
          ...(r === 1 ? ['Takbiratul ihram'] : []),
          'Al-Fatihah',
          'Rukuk',
          'Iktidal',
          'Sujud pertama',
          'Duduk antara dua sujud',
          'Sujud kedua',
          ...(r === count ? ['Tahiyat akhir', 'Selawat', 'Salam pertama'] : []),
        ],
      )
      assert.equal(
        steps.filter((s) => s.title.startsWith('Surah ')).length,
        r <= 2 ? 1 : 0,
      )
    }
    for (const s of list) {
      assert.ok(s.lines.length > 0)
      s.lines.forEach(reading)
      assert.match(diagram(s.art, s.title), /role="img"/)
    }
  })
})
