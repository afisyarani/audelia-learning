// Whole-number maths for the daily trail and free practice. Widths are exact.
export const operators = ['+', '−', '×', '÷']
export const sizes = [5, 10, 15, 20]
export const presets = [
  { ops: ['+', '−'], left: 1, right: 1 },
  { ops: ['+', '−'], left: 2, right: 2 },
  { ops: ['×', '÷'], left: 2, right: 1 },
  { ops: [...operators], left: 3, right: 2 },
]
export function normalise(c = {}) {
  const defaults = presets[1]
  const ops = operators.filter(
    (k) => Array.isArray(c?.ops) && c.ops.includes(k),
  )
  const valid = (x) => Number.isInteger(x) && x >= 1 && x <= 4
  const left = valid(c?.left) ? c.left : 2
  let right = valid(c?.right) ? c.right : 2
  if (!ops.length) ops.push(...defaults.ops)
  if (ops.some((o) => o === '−' || o === '÷')) right = Math.min(right, left)
  return {
    ops,
    left,
    right,
    count: sizes.includes(c?.count) ? c.count : 10,
    mode: c?.mode === 'quiz' ? 'quiz' : 'practice',
    input: c?.input === 'pick' ? 'pick' : 'type',
    column: c?.column !== false,
  }
}
export const numberRange = (d) => [10 ** (d - 1), 10 ** d - 1]
export const result = ({ op, a, b }) =>
  ({ '+': a + b, '−': a - b, '×': a * b, '÷': a / b })[op]
export const expression = (q) => q.a + ' ' + q.op + ' ' + q.b
export function validProblem(q) {
  return (
    q &&
    operators.includes(q.op) &&
    [q.a, q.b].every((x) => Number.isInteger(x) && x >= 1 && x <= 9999) &&
    Number.isInteger(result(q)) &&
    result(q) >= 0
  )
}
function rnd(lo, hi, r) {
  return lo + Math.floor(r() * (hi - lo + 1))
}
function sample(op, c, r) {
  const [al, ah] = numberRange(c.left),
    [bl, bh] = numberRange(c.right)
  if (op === '÷') {
    // Pick a divisor that admits a non-trivial quotient, including equal widths.
    const b = rnd(Math.max(2, bl), Math.min(bh, Math.floor(ah / 2)), r)
    const ans = rnd(Math.max(2, Math.ceil(al / b)), Math.floor(ah / b), r)
    return { op, a: b * ans, b }
  }
  const a = rnd(al, ah, r)
  const b = rnd(bl, op === '−' ? Math.min(bh, a) : bh, r)
  return { op, a, b }
}
function mix(items, r) {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(0, i, r)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export function questions(config, r = Math.random) {
  const c = normalise(config),
    qs = [],
    seen = new Set()
  while (qs.length < c.count) {
    for (const op of mix(c.ops, r)) {
      let q
      for (let attempt = 0; attempt < 80; attempt++) {
        q = sample(op, c, r)
        if (!seen.has(expression(q))) break
      }
      // There are only six distinct nontrivial one-digit division questions.
      // Prefer the least repeated item when that tiny pool is exhausted.
      if (op === '÷' && c.left === 1) {
        const pool = [
          { op, a: 4, b: 2 },
          { op, a: 6, b: 2 },
          { op, a: 6, b: 3 },
          { op, a: 8, b: 2 },
          { op, a: 8, b: 4 },
          { op, a: 9, b: 3 },
        ]
        const count = (x) =>
          qs.filter((y) => expression(x) === expression(y)).length
        const choices = mix(pool, r).sort((x, y) => count(x) - count(y))
        q =
          choices.find(
            (x) =>
              count(x) === count(choices[0]) &&
              (!qs.length || expression(x) !== expression(qs.at(-1))),
          ) || choices[0]
      }
      seen.add(expression(q))
      qs.push(q)
      if (qs.length === c.count) break
    }
  }
  return qs
}
// A separate set covers each fact once, without the digit-width filter.
export function tableQuestions(table, divide = false, r = Math.random) {
  if (!Number.isInteger(table) || table < 2 || table > 12)
    throw RangeError('Choose a table from 2 to 12')
  return mix(
    Array.from({ length: 12 }, (_, i) =>
      divide
        ? { a: (i + 1) * table, b: table, op: '÷' }
        : { a: i + 1, b: table, op: '×' },
    ),
    r,
  )
}
export function options(q, r = Math.random) {
  const ans = result(q),
    d = [1, 2, 10, Math.max(3, Math.round(ans / 10)), q.b, 100]
  const alternatives = new Set(
    d
      .flatMap((n) => [ans + n, ans - n])
      .filter((n) => n >= 0 && n < 1e8 && n !== ans),
  )
  return mix([ans, ...mix([...alternatives], r).slice(0, 3)], r)
}
// Work left-to-right with the largest groups first. Each line is an exact identity.
export function workings(q) {
  const { a, b, op } = q,
    answer = result(q)
  const split = (n) =>
    [...String(n)]
      .map((d, i) => Number(d) * 10 ** (String(n).length - 1 - i))
      .filter(Boolean)
  if (op === '÷') {
    let rest = a
    const out = split(answer).map((n) => {
      const v = n * b
      rest -= v
      return { line: n + ' × ' + b + ' = ' + v, rest }
    })
    const parts = split(answer)
    return {
      steps: out,
      check:
        (parts.length > 1 ? parts.join(' + ') + ' = ' + answer + ' · ' : '') +
        answer +
        ' × ' +
        b +
        ' = ' +
        a,
    }
  }
  if (op === '×') {
    let total = 0
    const parts = split(b)
    const steps = parts.map((n) => {
      total += a * n
      return { line: a + ' × ' + n + ' = ' + a * n, rest: total }
    })
    if (parts.length > 1)
      return {
        steps,
        check: parts.map((n) => a * n).join(' + ') + ' = ' + answer,
      }
    if (b > 1 && b <= 9)
      return { steps, check: Array(b).fill(a).join(' + ') + ' = ' + answer }
    return { steps, check: answer + ' ÷ ' + b + ' = ' + a }
  }
  let prev = a
  const parts = split(b)
  const ones = a % 10,
    last = b % 10
  const bridge = op === '+' ? 10 - ones : ones
  if (bridge > 0 && bridge < last) parts.splice(-1, 1, bridge, last - bridge)
  const steps = parts.map((n) => {
    let before = prev
    prev += op === '+' ? n : -n
    return { line: before + ' ' + op + ' ' + n + ' = ' + prev, rest: prev }
  })
  return {
    steps,
    check:
      op === '+'
        ? answer + ' − ' + b + ' = ' + a
        : answer + ' + ' + b + ' = ' + a,
  }
}
export function roundValid(r) {
  return (
    !!r &&
    typeof r.id === 'string' &&
    r.id.length <= 60 &&
    Array.isArray(r.qs) &&
    r.qs.length >= 1 &&
    r.qs.length <= 20 &&
    r.qs.every(validProblem) &&
    Array.isArray(r.answers) &&
    r.answers.length <= r.qs.length &&
    r.answers.every(
      (e, i) =>
        e &&
        e.ok === (result(r.qs[i]) === e.value) &&
        Number.isInteger(e.value) &&
        e.value >= 0 &&
        e.value <= 99999999,
    ) &&
    Number.isInteger(r.i) &&
    r.i >= 0 &&
    r.i < r.qs.length &&
    [r.i, r.i + 1].includes(r.answers.length) &&
    (!r.complete || r.answers.length === r.qs.length)
  )
}
export function mark(round, value) {
  if (
    !roundValid(round) ||
    round.answers.length !== round.i ||
    !Number.isInteger(value) ||
    value < 0 ||
    value > 99999999
  )
    return null
  const q = round.qs[round.i]
  const entry = { value, ok: value === result(q), hint: !!round.hint }
  round.answers.push(entry)
  return entry
}
export function report(r) {
  let good = 0,
    helped = 0,
    missed = []
  r.answers.forEach((e, i) => {
    const q = r.qs[i]
    if (e.value === result(q)) {
      good++
      if (e.hint) helped++
    } else missed.push(q)
  })
  return { good, helped, missed, total: r.qs.length }
}
