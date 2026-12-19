import {
  tableQuestions,
  operators,
  presets,
  sizes,
  normalise,
  roundValid,
  questions,
  result,
  expression,
  options,
  mark,
  report,
  workings,
  validProblem,
} from './numbers.js'

const cn = ['加', '减', '乘以', '除以']
const sample = { '+': [37, 26], '−': [72, 28], '×': [14, 6], '÷': [84, 7] }
function example(c, op) {
  const shrink = (v, n) => Number(String(v).repeat(4).slice(0, n))
  let [a, b] = sample[op]
  if (op === '÷') {
    const unit = 10 ** (c.left - c.right)
    b = shrink(3, c.right)
    a = b * 2 * unit
  } else {
    a = shrink(a, c.left)
    b = shrink(b, c.right)
  }
  return { a, b, op }
}
function attachInk(canvas) {
  const ctx = canvas.getContext('2d')
  let down = null,
    last = null
  function xy(e) {
    const box = canvas.getBoundingClientRect()
    return [
      ((e.clientX - box.left) * canvas.width) / box.width,
      ((e.clientY - box.top) * canvas.height) / box.height,
    ]
  }
  function stroke(e) {
    if (e.pointerId !== down) return
    const v = xy(e)
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#155d65'
    ctx.beginPath()
    ctx.moveTo(...last)
    ctx.lineTo(...v)
    ctx.stroke()
    last = v
  }
  canvas.onpointerdown = (e) => {
    if (down !== null) return
    canvas.setPointerCapture(e.pointerId)
    down = e.pointerId
    last = xy(e)
    stroke(e)
  }
  canvas.onpointermove = stroke
  canvas.onlostpointercapture = () => {
    down = null
  }
  return () => ctx.clearRect(0, 0, canvas.width, canvas.height)
}
export function numberLab(ui) {
  const {
    page,
    profile,
    tr,
    icon,
    esc,
    title,
    record,
    save,
    nav,
    say,
    finish,
    day,
    daily,
    quick,
    returnPath,
    level,
  } = ui
  const $ = (sel) => page.querySelector(sel)
  const pick = (en, bm, zh) => tr(en, bm, zh)
  const names = [
    pick('Add', 'Tambah', '加法'),
    pick('Subtract', 'Tolak', '减法'),
    pick('Multiply', 'Darab', '乘法'),
    pick('Divide', 'Bahagi', '除法'),
  ]
  const maths = pick('Maths', 'Matematik', '数学')

  const qz = pick('Quiz', 'Kuiz', '测验'),
    pr = pick('Practice', 'Latihan', '练习')
  const no = pick('Questions', 'Soalan', '题数')
  const mode = (s) => (s === 'quiz' ? qz : pr)
  const cfg = () =>
    normalise(
      profile().numbers || {
        ...presets[
          Math.min(3, Math.max(profile().levels.Maths === 0 ? 0 : 1, level))
        ],
        count: daily ? 5 : 10,
      },
    )
  const key = quick ? 'reviewNumbers' : daily ? 'trailNumbers' : 'freeNumbers'
  // Keep the latest keypad edit across an immediate reload, even before
  // IndexedDB finishes writing. Only restore it for the same question.
  const draftKey = 'aw-math-input:' + profile().id + ':' + key
  let c = cfg(),
    r = profile()[key],
    clearPad
  if (ui.quiz) c.mode = 'quiz'
  if (!roundValid(r) || (daily && r.day !== day)) r = null
  if (r) {
    r.c = normalise(r.c)
    try {
      const draft = JSON.parse(sessionStorage.getItem(draftKey))
      if (
        draft?.id === r.id &&
        draft.i === r.i &&
        !r.answers[r.i] &&
        typeof draft.value === 'string'
      )
        r.value = draft.value
    } catch {}
    r.value = /^\d{0,8}$/.test(r.value) ? String(r.value) : ''
  }
  const exit = returnPath || (daily ? 'home' : 'explore')
  const button = (key, label, cl = 'outline', extra = '') =>
    `<button type="button" data-num="${key}" class="${cl}" ${extra}>${label}</button>`
  const option = (prop, val, label, active, disabled = false, cl = '') =>
    button(
      prop + '/' + val,
      label,
      'option ' + cl + (active ? ' on' : ''),
      `aria-pressed="${active}" ${disabled ? 'disabled' : ''}`,
    )
  const line = (label, body) =>
    `<div class="num-line"><h3>${label}</h3><div class="num-options">${body}</div></div>`
  const digits = (key, name) =>
    line(
      name,
      [1, 2, 3, 4]
        .map((v) =>
          option(
            key,
            v,
            v,
            c[key] === v,
            key === 'right' &&
              v > c.left &&
              (c.ops.includes('−') || c.ops.includes('÷')),
          ),
        )
        .join(''),
    )
  function view(html, heading = maths, back = exit, extra = '') {
    page.innerHTML =
      title(heading, back, extra) + `<section id="numbers">${html}</section>`
    $('#numbers').onclick = (e) => {
      let target = e.target.closest('[data-num]')
      if (target && !target.disabled) {
        const [k, v] = target.dataset.num.split('/')
        action(k, v)
      }
    }
  }
  function equation(q, col = false, val = '?') {
    return col && q.op !== '÷'
      ? `<div class="num-column" aria-label="${expression(q)}"><span>${q.a}</span><span><b>${q.op}</b>${q.b}</span><span>${val}</span></div>`
      : `<div class="num-sum">${q.a} ${q.op} ${q.b} = ${val}</div>`
  }
  function settings() {
    const last = profile()
      .events.filter((e) => e.kind === 'round')
      .slice(-1)[0]
    const tables = `<details class="table-lab"><summary>${pick('Times tables', 'Sifir', '乘法表')} · 2–12</summary>
 <p>${pick('A separate set of 12 facts. Use the selected answer style and mode.', 'Set khas 12 soalan mengikut mod dan cara menjawab yang dipilih.', '独立的一组12题，使用所选模式和答题方式。')}</p>
 <div class="row gap"><select id="table-number" aria-label="${pick('Table', 'Sifir', '乘法表')}">${Array.from({ length: 11 }, (_, i) => `<option value="${i + 2}">${i + 2}</option>`).join('')}</select>${button('table/multiply', '× ' + names[2], 'soft')}${button('table/divide', '÷ ' + names[3], 'soft')}</div></details>`
    const opButtons = operators
      .map((op, i) =>
        option(
          'op',
          i,
          `<strong>${op}</strong><span>${names[i]}</span>`,
          c.ops.includes(op),
          false,
          'op-' + i,
        ),
      )
      .join('')
    const exampleText = c.ops.map((o) => expression(example(c, o))).join('　')
    const unfinished = r && !r.complete
    const presetsText = [
      pick('Starter', 'Asas', '基础'),
      pick('Two digits', 'Dua digit', '两位数'),
      pick('× and ÷', '× dan ÷', '乘除'),
      pick('Challenge', 'Cabaran', '挑战'),
    ]
    const left = pick('First number', 'Nombor pertama', '第一个数'),
      right = pick('Second number', 'Nombor kedua', '第二个数')
    view(
      `${unfinished ? `<div class="num-continue">${button('resume', icon('play') + pick('Resume', 'Sambung', '继续') + ' · ' + (r.i + 1) + ' / ' + r.qs.length, 'solid')}<small>${pick('Starting a new set replaces this one.', 'Set baharu menggantikan set ini.', '新练习将替换这组题。')}</small></div>` : ''}
 <div class="num-layout"><article class="panel stack">
 <div class="between"><h3>${pick('Pick one or more', 'Pilih satu atau lebih', '选择一种或多种运算')}</h3>${button('all', pick('Mix all', 'Campur semua', '全部混合'), 'chip ' + (c.ops.length === 4 ? 'active' : ''))}</div>
 <div class="op-grid">${opButtons}</div><div class="between"><h3>${pick('How many digits?', 'Berapa digit?', '选择位数')}</h3><small>${pick('Exact sizes', 'Saiz tepat', '固定长度')}</small></div>
 <div class="num-digits">${digits('left', left)}${digits('right', right)}</div>
 <div class="num-examples"><b>${exampleText}</b>${c.ops.includes('÷') && c.left === 1 && c.count > 6 * c.ops.length ? '<small>' + pick('Six different division facts. Pick two digits for more.', 'Enam soalan bahagi berbeza. Pilih dua digit untuk lebih variasi.', '一位数有六种除法题，可选两位数增加变化。') + '</small>' : ''}${c.ops.includes('÷') ? '<small>' + pick('Whole-number answers only', 'Jawapan nombor bulat sahaja', '整除，无余数') + '</small>' : ''}${c.ops.includes('−') || c.ops.includes('÷') ? '<small>' + pick('The first number needs at least as many digits.', 'Digit nombor pertama mesti sama banyak atau lebih.', '第一个数的位数不能少于第二个数。') + '</small>' : ''}</div>
 <div class="shelf">${presetsText.map((v, i) => button('preset/' + i, v, 'chip')).join('')}</div>
 </article>
 <aside class="panel stack">
 ${line(pick('How to play', 'Cara bermain', '模式'), ['practice', 'quiz'].map((v) => option('mode', v, mode(v), v === c.mode)).join(''))}
 <small>${c.mode === 'quiz' ? pick('See your score and corrections at the end.', 'Semak markah dan pembetulan pada akhir kuiz.', '完成后查看分数和订正。') : pick('Get a hint and check each answer.', 'Dapatkan petunjuk dan semak setiap jawapan.', '每题可看提示和解法。')}</small>
 ${line(no, sizes.map((n) => option('count', n, n, n === c.count)).join(''))}
 ${line(pick('Answer with', 'Cara menjawab', '作答方式'), option('input', 'type', pick('Keypad', 'Taip', '输入'), c.input === 'type') + option('input', 'pick', pick('Choices', 'Pilihan', '选项'), c.input === 'pick'))}
 ${button('start', (c.mode === 'quiz' ? pick('Start quiz', 'Mula kuiz', '开始测验') : pick('Start practice', 'Mula latihan', '开始练习')) + ' ' + icon('arrow-right'), 'sun')}
 ${button('paper', icon('printer') + pick('Print worksheet', 'Cetak latihan', '打印练习'), 'bare')}
 </aside></div>${tables}
 <div class="between gap">${button('stretch', icon('shapes') + pick('Fractions & puzzles', 'Pecahan dan teka-teki', '分数与思考题'), 'soft')}${last ? button('history', icon('chart-column') + pick('Last score', 'Markah terakhir', '上次成绩') + ' · ' + esc(last.item), 'chip') : ''}</div>`,
      maths,
      exit,
      buttonOutside(),
    )
  }
  function buttonOutside() {
    return daily
      ? '<small>' +
          pick('Today’s trail', 'Aktiviti hari ini', '今天的任务') +
          '</small>'
      : ''
  }
  function store() {
    profile()[key] = r
    save()
  }
  function begin(qs, config = c) {
    r = {
      id: crypto.randomUUID(),
      day,
      c: config,
      qs,
      i: 0,
      answers: [],
      hint: false,
      value: '',
    }
    prepare()
    store()
    show()
  }
  function prepare() {
    r.value = ''
    r.hint = false
    r.choices = options(r.qs[r.i])
  }
  function help(q) {
    const labels = [
      pick(
        'Break up the second number. Add one place at a time.',
        'Pecahkan nombor kedua. Tambah ikut nilai tempat.',
        '把第二个数拆开，按数位相加。',
      ),
      pick(
        'Subtract one place at a time, starting with the largest.',
        'Tolak mengikut nilai tempat, bermula dari kiri.',
        '从高位开始，按数位依次减。',
      ),
      pick(
        'Split the second number, multiply each part and add.',
        'Pecahkan nombor kedua, darab setiap bahagian dan tambah.',
        '把乘数拆开，分开乘再相加。',
      ),
      pick(
        'How many groups of ' +
          q.b +
          ' fit into ' +
          q.a +
          '? Check by multiplying.',
        'Berapa kumpulan ' + q.b + ' dalam ' + q.a + '? Semak dengan darab.',
        '把 ' + q.a + ' 平均分成 ' + q.b + ' 份，每份是多少？',
      ),
    ]
    return labels[operators.indexOf(q.op)]
  }
  function explain(q) {
    const { steps, check } = workings(q)
    return `<div class="num-solution"><p>${help(q)}</p>${steps.map((s) => `<strong>${s.line}${q.op === '÷' ? ' · ' + pick('left', 'baki', '剩') + ' ' + s.rest : ''}</strong>`).join('')}<b>${check}</b></div>`
  }
  function show() {
    if (!r || !roundValid(r)) return settings()
    if (r.complete) return summary()
    const q = r.qs[r.i],
      cfg = normalise(r.c),
      typed = cfg.input === 'type',
      graded = r.answers[r.i],
      isQuiz = cfg.mode === 'quiz'
    const choices =
      Array.isArray(r.choices) &&
      r.choices.length === 4 &&
      r.choices.every((x) => Number.isInteger(x) && x >= 0 && x <= 99999999) &&
      r.choices.includes(result(q))
        ? r.choices
        : options(q)
    const pad = typed
      ? `<div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⌫'].map((x) => button('key/' + x, x, 'outline', x === '⌫' ? 'aria-label="Backspace"' : '')).join('')}</div>`
      : `<div class="num-picks">${choices.map((v) => button('pick/' + v, v, 'outline ' + (String(v) === r.value ? 'selected' : ''))).join('')}</div>`
    const nextLabel =
      r.i + 1 === r.qs.length
        ? pick('See results', 'Lihat keputusan', '查看成绩')
        : pick('Next', 'Seterusnya', '下一题')
    view(
      `<div class="num-game panel stack">
 <div class="between"><strong>${mode(cfg.mode)} · ${r.i + 1} / ${r.qs.length}</strong><div class="bar"><i style="width:${(100 * (r.i + (graded ? 1 : 0))) / r.qs.length}%"></i></div>${button('config', icon('settings-2') + pick('Setup', 'Tetapan', '设置'), 'chip')}</div>
 <div class="num-question">
 <div class="num-prompt stack">
 <div class="row">${button('say', icon('volume-2') + ' ' + cn[operators.indexOf(q.op)] + ' · 中文', 'soft')}${q.op === '÷' ? '' : button('layout', cfg.column ? pick('In a row', 'Melintang', '横式') : pick('Stack', 'Bentuk lazim', '竖式'), 'chip')}</div>
 ${equation(q, cfg.column, graded ? result(q) : '?')}
 ${!graded && !isQuiz ? (r.hint ? '<div class="hint">' + help(q) + '</div>' : button('help', icon('lightbulb') + pick('Hint', 'Petunjuk', '提示'), 'bare')) : ''}
 </div>
 <section class="stack">
 ${graded ? `<div role="status" class="${graded.ok ? 'good' : 'hint'}">${graded.ok ? pick('Correct!', 'Betul!', '答对了！') : pick('Your answer', 'Jawapan kamu', '你的答案') + ' · ' + graded.value + ' → ' + result(q)}</div>${!graded.ok || r.hint ? explain(q) : ''}${button('next', nextLabel + ' ' + icon('arrow-right'), 'solid')}` : `<output id="num-entry" aria-live="polite">${esc(r.value || '…')}</output>${pad}${button('check', (isQuiz ? nextLabel : pick('Check', 'Semak', '检查')) + ' ' + icon('arrow-right'), 'solid', r.value === '' ? 'disabled' : '')}`}
 </section></div>
 <details class="scratch"><summary>${icon('pencil')} ${pick('Work it out here', 'Ruang mengira', '草稿纸')}</summary><canvas width="1200" height="540" aria-label="Scratchpad"></canvas>${button('clear', pick('Clear', 'Padam', '擦除'), 'chip')}</details></div>`,
      maths,
      exit,
    )
    clearPad = attachInk($('.scratch canvas'))
    if (matchMedia('(max-width: 660px)').matches)
      $('.num-game').scrollIntoView({ block: 'start' })
    else window.scrollTo(0, 0)
  }
  function input(v) {
    if (!r || r.complete || r.answers[r.i]) return
    if (v === 'C') r.value = ''
    else if (v === '⌫') r.value = r.value.slice(0, -1)
    else if (/^\d+$/.test(v) && r.value.length < 8)
      r.value = String(Number(r.value + v))
    try {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify({ id: r.id, i: r.i, value: r.value }),
      )
    } catch {}
    $('#num-entry').textContent = r.value || '…'
    $('[data-num=check]').disabled = !r.value
    store()
  }
  function submit() {
    if (!r || r.complete || r.value === '' || r.answers[r.i]) return
    const q = r.qs[r.i],
      ans = mark(r, Number(r.value))
    if (!ans) return
    try {
      sessionStorage.removeItem(draftKey)
    } catch {}
    const label = expression(q)
    record('Maths ' + q.op, label, 'quiz', ans.ok, ans.hint, label, {
      mathProblem: q,
      setId: r.id,
      response: String(ans.value),
      expected: String(result(q)),
      format: r.c.mode,
    })
    if (r.c.mode === 'quiz') next()
    else {
      store()
      show()
    }
  }
  function next() {
    if (r.complete || !r.answers[r.i]) return
    if (r.i === r.qs.length - 1) {
      r.complete = true
      const s = report(r)
      record(
        'Maths ' + r.c.mode,
        s.good + '/' + s.total,
        'round',
        s.good === s.total,
        !!s.helped,
        r.id,
        {
          setId: r.id,
          correct: s.good,
          total: s.total,
          ops: r.c.ops,
          assisted: s.helped,
        },
      )
      if (
        daily &&
        !profile().events.some(
          (e) => e.kind === 'finish' && e.day === day && e.slot === 1,
        )
      )
        record('Maths', 'Daily maths', 'finish')
    } else {
      r.i++
      prepare()
    }
    store()
    show()
  }
  function summary() {
    window.scrollTo(0, 0)
    const { good, missed, total } = report(r)
    const wrong = missed.length
    const review = r.qs
      .map((q, i) => {
        const e = r.answers[i]
        return `<details><summary>${e.ok ? '✓' : '↻'} ${expression(q)} = ${result(q)} ${e.ok ? '' : '<small>' + pick('You wrote', 'Jawapan kamu', '你写了') + ' ' + e.value + '</small>'}</summary>${explain(q)}</details>`
      })
      .join('')
    view(
      `<div class="num-game"><div class="panel center stack"><h2>${pick('Your results', 'Keputusan kamu', '你的成绩')}</h2><div class="focus">${good} / ${total}</div><p>${Math.round((100 * good) / total)}% · ${pick('Hints used', 'Petunjuk digunakan', '使用提示')} ${r.answers.filter((e) => e.hint).length}</p>
 <div class="row">${wrong ? button('retry', pick('Retry mistakes', 'Cuba semula', '错题重练') + ' (' + wrong + ')', 'sun') : button('harder', pick('Next challenge', 'Cabaran seterusnya', '下一关'), 'sun')}${button('config', pick('New set', 'Set baharu', '新题组'), 'outline')}${button('end', daily ? pick('Finish', 'Selesai', '完成') : pick('Done', 'Siap', '完成'), 'solid')}</div></div>
 <h3 class="gap">${pick('Tap a sum for the steps', 'Tekan soalan untuk langkah kiraan', '点算式查看解法')}</h3>${review}</div>`,
      maths,
      exit,
    )
  }
  function printSet() {
    window.scrollTo(0, 0)
    const qs = questions(c)
    view(
      `<article class="num-print"><div class="between"><h2>${maths} · ${qs.length}</h2>${button('print', icon('printer') + ' ' + pick('Print', 'Cetak', '打印'), 'solid') + button('config', pick('Back', 'Kembali', '返回'), 'outline')}</div>
 <div class="paper-grid">${qs.map((q, i) => `<p>${i + 1}.　${expression(q)} = ______</p>`).join('')}</div>
 <div class="pagebreak"><h2>${pick('Answer key', 'Jawapan', '答案')}</h2><div class="paper-grid">${qs.map((q, i) => `<p>${i + 1}.　${expression(q)} = ${result(q)}</p>`).join('')}</div></div></article>`,
      maths,
      exit,
    )
  }
  function action(k, v) {
    if (k === 'config') {
      settings()
      window.scrollTo(0, 0)
      return
    }
    if (k === 'resume') return show()
    if (k === 'table') {
      const divide = v === 'divide'
      const qs = tableQuestions(Number($('#table-number').value), divide)
      return begin(qs, { ...c, ops: divide ? ['÷'] : ['×'] })
    }
    if (k === 'start') {
      profile().numbers = { ...c }
      return begin(questions(c))
    }
    if (k === 'retry')
      return begin(report(r).missed, { ...r.c, mode: 'practice' })
    if (k === 'harder') {
      window.scrollTo(0, 0)
      c = normalise({
        ...r.c,
        left: Math.min(4, r.c.left + 1),
        right: r.c.left === 4 ? Math.min(4, r.c.right + 1) : r.c.right,
      })
      return settings()
    }
    if (k === 'end') return daily ? finish() : nav(exit)
    if (k === 'stretch') return nav('stretch')
    if (k === 'history') return nav('mathscores')
    if (k === 'key') return input(v)
    if (k === 'check') return submit()
    if (k === 'help') {
      r.hint = true
      store()
      return show()
    }
    if (k === 'next') return next()
    if (k === 'layout') {
      r.c.column = !r.c.column
      c.column = r.c.column
      profile().numbers = { ...c }
      store()
      return show()
    }
    if (k === 'clear') return clearPad()
    if (k === 'paper') return printSet()
    if (k === 'print') return window.print()
    if (k === 'pick') {
      r.value = ''
      input(v)
      page
        .querySelectorAll('.num-picks button')
        .forEach((b) =>
          b.classList.toggle('selected', b.dataset.num === 'pick/' + v),
        )
      return
    }
    if (k === 'say') {
      const q = r.qs[r.i]
      return say(q.a + cn[operators.indexOf(q.op)] + q.b + '等于多少')
    }
    if (k === 'op') {
      const op = operators[+v]
      if (c.ops.includes(op))
        c.ops = c.ops.length === 1 ? [op] : c.ops.filter((x) => x !== op)
      else c.ops.push(op)
    }
    if (k === 'all') c.ops = [...operators]
    if (k === 'preset') c = { ...c, ...presets[+v] }
    if (['left', 'right', 'count'].includes(k)) c[k] = +v
    if (['mode', 'input'].includes(k)) c[k] = v
    c = normalise(c)
    profile().numbers = { ...c }
    save()
    settings()
  }
  const keyboard = (e) => {
    if (
      !$('#numbers .num-game') ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.repeat ||
      document.querySelector('dialog[open]')
    )
      return
    if (e.key === 'Enter' && $('#numbers [data-num=next]')) {
      e.preventDefault()
      return next()
    }
    if (!$('#num-entry')) return
    if (e.key === 'Enter') {
      e.preventDefault()
      return submit()
    }
    if (
      r.c.input === 'type' &&
      (/^\d$/.test(e.key) || ['Backspace', 'Delete'].includes(e.key))
    ) {
      e.preventDefault()
      input(e.key === 'Backspace' ? '⌫' : e.key === 'Delete' ? 'C' : e.key)
    }
  }
  document.addEventListener('keydown', keyboard, { signal: ui.signal })
  if (quick && validProblem(quick))
    begin([quick], { ...c, ops: [quick.op], mode: 'practice' })
  else if (r && !r.complete && (!ui.quiz || r.c.mode === 'quiz')) show()
  else settings()
}
