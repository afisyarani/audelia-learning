import { numberLab } from './maths.js'
import { validProblem, operators } from './numbers.js'
import { faithMenu, guideLesson, surahReader, matchPictures } from './faith.js'
import { icons } from './icons.js'
import {
  themes,
  tasks,
  books,
  lab,
  blends,
  languageTasks,
  levels,
  order,
  course,
  arithmetic,
  maze,
  status,
  today,
  shift,
} from './course.js'
import {
  fresh,
  blank,
  read,
  persist,
  validate,
  combine,
  legacy,
  logEntry,
} from './store.js'
const $ = (s) => document.querySelector(s),
  page = $('#page'),
  sheet = $('#sheet')
const esc = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  )
const icon = (n) =>
  icons[n]
    ? `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`
    : esc(n)
const button = (action, label, cls = 'outline', attr = '') =>
  `<button type="button" class="${cls}" data-do="${esc(action)}" ${attr}>${label}</button>`
const ib = (a, i, title, cls = 'bare round') =>
  button(a, icon(i), cls, `aria-label="${esc(title)}" title="${esc(title)}"`)
const go = (path, label, cls) => button('go:' + path, label, cls)
const item = (path, i, title, sub = '', color = 'mint') =>
  go(
    path,
    `<span class="pic">${icon(i)}</span><span class="stretch"><span class="title">${title}</span><small class="sub">${sub}</small></span>${icon('chevron-right')}`,
    'item ' + color,
  )
const row = (x) => `<div class="row">${x}</div>`,
  grid = (x, c = '') => `<div class="grid ${c}">${x}</div>`,
  panel = (x) => `<div class="panel stack">${x}</div>`
const sub = (title, right = '') =>
  `<div class="section between"><h2>${title}</h2>${right}</div>`
const json = async (path) => {
  const r = await fetch('world/' + path + '.json')
  if (!r.ok) throw Error(path)
  return r.json()
}
const colors = ['mint', 'peach', 'blue', 'lilac', 'butter']
function shuffle(arr) {
  arr = [...arr]
  for (let i = arr.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
const choose = (n, max) =>
  shuffle(Array.from({ length: max }, (_, i) => i)).slice(0, n)
let data,
  p,
  bank,
  flags,
  strokes,
  muted = false,
  soundURL,
  serial = 0,
  clock = Date.now(),
  activeSeconds = 0,
  gate = false,
  route,
  params,
  session,
  mode,
  slot,
  quiz,
  offset = 0,
  tipTimer,
  offline = false,
  storeOK = true,
  wordList = [],
  packs = {},
  arabFile = null
const audio = new Audio()
const tr = (en, ms, zh) => [en, ms, zh][p.lang] || en
const textAt = (v) => v[p.lang] || v[0]
const dict = () => [...bank.phrases, ...bank.words]
const getLevel = (skill) => {
  if (Number.isInteger(p.levels[skill])) return p.levels[skill]
  const base = Math.min(3, Math.floor(p.day / 45))
  const attempts = p.events
    .filter((e) => e.kind === 'quiz' && e.skill.startsWith(skill))
    .slice(-8)
  if (attempts.length < 5) return base
  const independent = attempts.filter((e) => e.ok && !e.hint).length
  if (independent <= 2) return Math.max(0, base - 1)
  // A learner can move up a band before the next term. New work gets its own evidence.
  if (independent >= 7 && new Set(attempts.map((e) => e.date)).size > 1)
    return Math.min(3, base + 1)
  return base
}
const done = (d, i) =>
  p.events.some((e) => e.kind === 'finish' && e.day === d && e.slot === i)
const slots = () => ({ 5: 1, 10: 2, 20: 4, 30: 4 })[p.minutes]
const nextSlot = (d) =>
  Array.from({ length: slots() }, (_, i) => i).find((i) => !done(d, i)) ?? -1
function notify(s) {
  clearTimeout(tipTimer)
  $('#toast').textContent = s
  tipTimer = setTimeout(() => ($('#toast').textContent = ''), 3900)
}
let dirty = 0
function save(touch = true) {
  if (touch) {
    p.modified = Date.now()
    dirty++
    queueSync()
  }
  if (!storeOK)
    return notify('Storage unavailable. Export a backup before closing.')
  persist(data).catch(() => notify('Unable to save. Please export a backup.'))
  try {
    localStorage.setItem('aw-profile-v2', p.id)
  } catch {}
}
function record(
  skill,
  item,
  kind = 'practice',
  ok = true,
  hint = false,
  variant = '',
  extra = {},
) {
  const e = logEntry(
    skill,
    item,
    kind,
    ok,
    hint,
    variant,
    Math.floor(activeSeconds),
    { day: session?.d ?? p.day, slot, ...extra },
  )
  activeSeconds = 0
  p.events.push(e)
  save()
  return e
}
for (const name of ['pointerdown', 'keydown', 'touchstart'])
  document.addEventListener(name, () => (clock = Date.now()), { passive: true })
setInterval(() => {
  if (!document.hidden && Date.now() - clock < 60000 && learning())
    activeSeconds++
}, 1000)
const learning = () =>
  ![
    'home',
    'parents',
    'explore',
    'play',
    'garden',
    'weeks',
    'help',
    'finish',
  ].includes(route)
function stopAudio() {
  serial++
  audio.pause()
  if (soundURL) {
    URL.revokeObjectURL(soundURL)
    soundURL = null
  }
  window.speechSynthesis?.cancel()
}
async function say(s, l = 'zh-CN', slow = false, onPlayed = () => {}) {
  stopAudio()
  const token = serial
  if (!s) return
  if (l === 'zh-CN') {
    const pack = ['class', 'words'].find((k) => packs[k]?.idx[s])
    if (pack)
      try {
        const { idx, bytes } = packs[pack],
          [at, size] = idx[s]
        const buf = await bytes
        if (token !== serial) return
        soundURL = URL.createObjectURL(
          new Blob([buf.slice(at, at + size)], { type: 'audio/mpeg' }),
        )
        audio.src = soundURL
        audio.playbackRate = slow ? 0.78 : 1
        await audio.play()
        if (token === serial) onPlayed()
        return
      } catch {}
  }
  if (!window.speechSynthesis) return notify('Please read along with an adult.')
  const u = new SpeechSynthesisUtterance(s)
  u.lang = l
  u.rate = slow ? 0.6 : 0.83
  const vs = speechSynthesis.getVoices(),
    v =
      vs.find((x) => x.lang === l) ||
      vs.find((x) => x.lang.startsWith(l.slice(0, 2)))
  if (v) u.voice = v
  if (!v && vs.length)
    return notify(
      tr(
        'Read with an adult. Voice unavailable.',
        'Baca bersama ibu atau ayah.',
        '请和家人一起读。',
      ),
    )
  u.onstart = () => {
    if (serial === token) onPlayed()
  }
  u.onerror = () => {
    if (token === serial) notify('Read with an adult. Audio unavailable.')
  }
  speechSynthesis.speak(u)
}
function speakButton(text, lang = 'zh-CN', label = 'Listen') {
  return button(
    'say',
    icon('volume-2') + ' ' + label,
    'soft',
    `data-text="${esc(text)}" data-lang="${lang}"`,
  )
}
function title(t, back = 'explore', extra = '') {
  return `<div class="between gap"><div class="align">${ib('go:' + back, 'chevron-left', 'Back', 'round outline')}<h2>${t}</h2></div>${extra}</div>`
}
function modal(h, body) {
  sheet.innerHTML = `<div class="between"><h2>${h}</h2>${ib('close', 'x', 'Close')}</div><div class="stack gap">${body}</div>`
  if (!sheet.open) sheet.showModal()
}
function nav(path) {
  stopAudio()
  sheet.close()
  if (location.hash === '#' + path) render()
  else location.hash = path
}
function head() {
  const links = [
    ['home', 'house', 'Today', 'Hari ini', '今天'],
    ['explore', 'compass', 'Explore', 'Teroka', '探索'],
    ['play', 'gamepad-2', 'Play', 'Main', '游戏'],
    ['garden', 'sprout', 'My garden', 'Taman saya', '花园'],
  ]
  $('#header').innerHTML =
    `${go('home', '<img src="world/panda.svg" alt=""><span>Audelia<small>Learning World</small></span>', 'logo bare')}<nav aria-label="Main">${links.map(([id, i, ...names]) => go(id, icon(i) + textAt(names), route === id ? 'active' : '')).join('')}</nav><div class="tools">${button('lang', icon('languages') + ['EN', 'BM', '中'][p.lang], 'chip') + button('parents', '<span class="parent-icon">' + icon('users-round') + '</span><span>' + tr('Parents', 'Ibu bapa', '家长') + '</span>', 'chip') + button('profiles', esc(p.face), 'round avatar', 'aria-label="Profiles"')}</div>`
}
// Copy only recognised legacy keys. Never expose unrelated same-origin browser storage.
function collectClassic() {
  try {
    const prefix = 'aw-classic:' + p.id + ':',
      keys = Object.keys(localStorage).filter((k) => k.startsWith(prefix))
    const saved = legacy({
      length: keys.length,
      key: (i) => keys[i].slice(prefix.length),
      getItem: (k) => localStorage.getItem(prefix + k),
    })
    p.old = { ...p.old, ...saved }
  } catch {}
}
function restoreClassic() {
  try {
    const keys = Object.keys(p.old)
    const safe = legacy({
      length: keys.length,
      key: (i) => keys[i],
      getItem: (k) => JSON.stringify(p.old[k]),
    })
    for (const [k, v] of Object.entries(safe)) {
      const key = 'aw-classic:' + p.id + ':' + k
      if (localStorage.getItem(key) !== null) continue
      if (
        k.startsWith('audelia-scene-') &&
        !Object.values(v || {}).every((color) =>
          /^(#[a-f0-9]{3,8}|white|rgb\([0-9 ,]+\))$/i.test(color),
        )
      )
        continue
      if (k === 'audelia-mandarin-learned' && !Array.isArray(v)) continue
      if (
        [
          'audelia_story_done',
          'audelia-surat-doa-v1',
          'audelia-malay-stories-v1',
        ].includes(k) &&
        !Array.isArray(v)
      )
        continue
      localStorage.setItem(key, JSON.stringify(v))
    }
  } catch {}
}
function selectProfile() {
  modal(
    tr('Who is learning?', 'Siapa yang belajar?', '谁在学习？'),
    data.profiles
      .map((x) =>
        button(
          'profile:' + x.id,
          esc(x.face + ' ' + x.name),
          p === x ? 'selected' : 'outline',
        ),
      )
      .join('') + button('parents', 'Manage profiles', 'soft'),
  )
}
function parentGate() {
  if (gate) return nav('parents')
  let a = 12 + Math.floor(Math.random() * 9),
    b = 4 + Math.floor(Math.random() * 8)
  modal(
    'For parents',
    `<form id="adult" class="stack"><p>Please solve this sum to enter.</p><label>${a} × ${b} = <input inputmode="numeric" pattern="[0-9]+" required autocomplete="off" style="width:100px" autofocus></label><button class="solid">Open dashboard</button><span role="alert"></span></form>`,
  )
  $('#adult').onsubmit = (e) => {
    e.preventDefault()
    if (Number($('#adult input').value) === a * b) {
      gate = true
      nav('parents')
    } else $('#adult span').textContent = 'Try again.'
  }
}
function home() {
  const s = course[p.day],
    n = nextSlot(p.day),
    count = order.slice(0, slots()).filter((_, i) => done(p.day, i)).length
  const names = [
    tr('Mandarin', 'Mandarin', '华语'),
    tr('Maths', 'Matematik', '数学'),
    p.day % 2 ? 'Bahasa Melayu' : 'English',
    tr('Discovery', 'Penemuan', '发现'),
  ]
  const desc = [
    bank.phrases[s.phrase][0],
    tr('＋ − × ÷ · Quiz', '＋ − × ÷ · Kuiz', '＋ − × ÷ · 测验'),
    p.day % 2 ? 'Jom baca' : 'Blend & read',
    {
      lab: 'Little scientist',
      maze: 'Robot adventure',
      flag: 'Flag detective',
      faith: 'Solat & surah',
      family: 'Family project',
      habitat: 'Animal homes',
      book: 'Story time',
      shop: 'Canteen shop',
      art: 'Art studio',
    }[s.mode],
  ]
  const icons = ['book-open', 'calculator', 'pencil', 'flask-conical']
  const greet = tr('Hi, ', 'Hai, ', '你好，') + esc(p.name) + '!'
  const repeat = n === -1,
    final = repeat && p.day === 179
  const start = repeat
    ? final
      ? 'go:weeks'
      : 'newday'
    : 'go:daily/' + p.day + '/' + n
  const daily = repeat
    ? final
      ? 'Review'
      : tr('Next day', 'Hari seterusnya', '下一天')
    : n === 0
      ? tr('Start today', 'Mula', '开始学习')
      : tr('Continue', 'Teruskan', '继续')
  page.innerHTML = `<section class="hero"><div class="coast"></div><div class="tint"></div><img class="guide" src="world/panda.svg" alt="A red panda waving on the beach"><div class="intro"><div class="eyebrow">${icon('calendar-days')} ${tr('Week', 'Minggu', '周')} ${s.week} &nbsp;·&nbsp; ${tr('Day', 'Hari', '天')} ${s.day}</div><h1>${greet}</h1><p>${repeat ? tr('You finished your trail!', 'Selesai untuk hari ini!', '今天完成了！') : tr('Ready for a little adventure?', 'Jom belajar bersama!', '准备好一起探险了吗？')}</p><div class="row">${button(start, daily + icon('arrow-right'), 'sun')}${ib('intro', 'volume-2', 'Hear instructions', 'round')}</div></div></section>
 ${sub(tr('Today’s trail', 'Aktiviti hari ini', '今天的任务'), `<div class="row"><div class="bar"><i style="width:${(100 * count) / slots()}%"></i></div><small>${count} / ${slots()}</small></div>`)}
 <div class="cards">${names
   .slice(0, slots())
   .map((name, i) =>
     go(
       'daily/' + p.day + '/' + i,
       `<span class="pic">${icon(icons[i])}</span><span class="index">${done(p.day, i) ? '✓' : i === n ? tr('Up next', 'Seterusnya', '下一项') : '0' + (i + 1)}</span><span class="title">${name}</span><span class="desc">${desc[i]}</span><span class="foot">${icon('clock-3')} ${{ 5: [5], 10: [6, 4], 20: [8, 4, 4, 4], 30: [12, 6, 6, 6] }[p.minutes][i]} min<span style="flex:1"></span>${icon('chevron-right')}</span>`,
       'card ' +
         colors[i] +
         (done(p.day, i) ? ' done' : i === n ? ' next' : ''),
     ),
   )
   .join('')}</div>
 <div class="quick-study">${item('math', 'calculator', tr('Maths lab', 'Makmal matematik', '数学乐园'), tr('1–4 digits · Practice & quizzes', '1–4 digit · Latihan & kuiz', '1–4 位数 · 练习和测验'), 'peach')}${item('faith', 'moon', 'Solat & wuduk', 'Gambar · Arab · Rumi · Maksud', 'lilac')}</div>
 <section class="strip"><div class="row"><span class="pic butter">${icon('speech')}</span><div><h3>${tr('Talk like a classmate', 'Jom berbual', '一起说华语')}</h3><span class="sub">${esc(bank.phrases[s.phrase][0])} · ${esc(bank.phrases[s.phrase][p.lang === 1 ? 2 : 1])}</span></div></div>${go('help', tr('School phrases', 'Ayat di sekolah', '校园用语') + icon('arrow-right'), 'chip')}</section>
 <div class="between gap">${go('weeks', icon('map') + ' ' + tr('My learning path', 'Jadual saya', '学习计划'), 'bare')}<small id="ready">${offline ? icon('cloud-check') + ' Offline ready' : 'This device'}</small></div>`
}
const catalogue = [
  [
    'review',
    'repeat',
    'My review',
    'Skills to practise again',
    'Ulang kaji',
    '复习',
  ],
  [
    'stretch',
    'shapes',
    'Maths challenges',
    'Fractions, graphs and reasoning',
    'Cabaran matematik',
    '数学挑战',
  ],
  [
    'dictionary',
    'book-open',
    'Mandarin',
    '333 words & phrases',
    'Kamus Mandarin',
    '华语词典',
  ],
  [
    'help',
    'speech',
    'School phrases',
    'Ask for help • 求助',
    'Ayat di sekolah',
    '校园用语',
  ],
  [
    'practice',
    'headphones',
    'Teacher says',
    'Listen and choose',
    'Dengar dan pilih',
    '听一听',
  ],
  [
    'write',
    'pencil-line',
    'Write Hanzi',
    '100 characters · 田字格',
    'Tulis Hanzi',
    '写汉字',
  ],
  [
    'tones',
    'audio-lines',
    'Pinyin & tones',
    'mā · má · mǎ · mà',
    'Pinyin dan nada',
    '拼音与声调',
  ],
  [
    'book',
    'library-big',
    'Mandarin stories',
    '24 little books',
    'Cerita Mandarin',
    '华文故事',
  ],
  [
    'blend/0',
    'pencil',
    'English',
    'Blend and spell',
    'Bahasa Inggeris',
    '英语',
  ],
  [
    'book/1',
    'book-open-text',
    'English stories',
    '50 stories',
    'Cerita Inggeris',
    '英文故事',
  ],
  [
    'blend/1',
    'pencil',
    'Bahasa Melayu',
    'Gabung suku kata',
    'Bahasa Melayu',
    '马来语',
  ],
  [
    'book/2',
    'book-open',
    'Cerita Melayu',
    '50 cerita pendek',
    'Cerita Melayu',
    '马来文故事',
  ],
  [
    'math',
    'calculator',
    'Mathematics',
    '＋ − × ÷ · Digits & quizzes',
    'Matematik',
    '数学',
  ],
  [
    'flag',
    'earth',
    'Countries & flags',
    '50 countries',
    'Negara dan bendera',
    '世界国旗',
  ],
  [
    'lab',
    'flask-conical',
    'Science lab',
    '24 family experiments',
    'Sains',
    '科学',
  ],
  [
    'faith',
    'moon',
    'Solat & surah',
    'Wuduk · Solat · Al-Quran',
    'Solat dan surah',
    '伊斯兰学习',
  ],
  ['maze', 'bot', 'Coding', '30 robot puzzles', 'Pengekodan', '编程'],
  [
    'family',
    'heart',
    'Life skills',
    'Practise with family',
    'Kemahiran hidup',
    '生活技能',
  ],
  [
    'custom',
    'notebook-pen',
    'My word list',
    'Spelling · ejaan · 听写',
    'Senarai saya',
    '我的生词',
  ],
  [
    'weeks',
    'calendar-days',
    '36-week path',
    'Choose any lesson',
    'Jadual 36 minggu',
    '学习计划',
  ],
]
const games = [
  [
    'math/quiz',
    'calculator',
    'Maths quiz',
    '＋ − × ÷ · 5–20',
    'Kuiz matematik',
    '数学测验',
  ],
  ['practice', 'headphones', 'Teacher says', 'Match the classroom command'],
  [
    'pictures',
    'moon',
    'Find the picture',
    'Wuduk & solat',
    'Cari gambar',
    '看图练习',
  ],
  ['pairs', 'puzzle', 'Hanzi memory', 'Find the matching pairs'],
  ['blend/0', 'train-front', 'Sound train', 'Build a word'],
  ['blend/1', 'book-open', 'Suku kata', 'Gabungkan perkataan'],
  ['shop', 'coins', 'Canteen shop', 'Pay in ringgit'],
  ['flagquiz', 'flag', 'Flag detective', 'Name the country'],
  ['maze', 'bot', 'Robot rescue', 'Code a path'],
  ['habitat', 'fish', 'Animal homes', 'Match a habitat'],
  ['sentence', 'speech', 'Sentence builder', 'Put Mandarin in order'],
  ['dictate', 'pencil', 'Listen & write', '听写 · dictation'],
]
const classics = [
  'mandarin',
  'math',
  'stories',
  'cerita-bm',
  'alif-ba-ta',
  'phonics',
  'suku-kata',
  'clock',
  'science',
  'money',
  'logic',
  'handwriting',
  'geography',
  'islamic',
  'art',
  'memory',
  'animals',
  'music',
  'coding',
  'coloring-book',
  'surah-doa',
  'daily',
]
const labels = [
  'Mandarin garden',
  'Maths adventure',
  'English library',
  'Cerita BM',
  'Alif Ba Ta',
  'Phonics',
  'Suku kata',
  'Tell the time',
  'Little scientist',
  'Malaysian money',
  'Logic puzzles',
  'Handwriting',
  'Geography',
  'Adab',
  'Art studio',
  'Memory match',
  'Animal world',
  'Make music',
  'Robot adventure',
  'Colouring book',
  'Surah & doa',
  'Daily challenge',
]
function explore(play = false) {
  let list = play ? games : catalogue
  const content = (s = '') =>
    list
      .map(([path, i, name, desc, ms, zh], idx) =>
        [name, desc, ms, zh].join(' ').toLowerCase().includes(s.toLowerCase())
          ? item(
              path,
              i === 'train-front' ? 'pencil' : i,
              tr(name, ms, zh),
              desc,
              colors[idx % 5],
            )
          : '',
      )
      .join('') || 'No activities found.'
  page.innerHTML =
    sub(
      play
        ? tr('Let’s play', 'Jom main', '一起玩')
        : tr('Explore', 'Teroka', '探索'),
      play
        ? ''
        : `<input id="search" type="search" placeholder="${tr('Find a subject', 'Cari subjek', '搜索')}" aria-label="Search">`,
    ) +
    `<div class="grid" id="tiles">${content()}</div>` +
    (play
      ? ''
      : sub(tr('Activity library', 'Koleksi aktiviti', '活动库')) +
        grid(
          classics
            .map(
              (f, i) =>
                `<a class="btn outline" href="${f}.html">${labels[i]} ${icon('chevron-right')}</a>`,
            )
            .join(''),
          'small',
        ))
  if (!play)
    $('#search').oninput = (e) =>
      ($('#tiles').innerHTML = content(e.target.value))
}
function weeks() {
  page.innerHTML =
    title('36 weeks · 180 days', 'home') +
    themes
      .map(
        (t, j) =>
          `<details ${j === course[p.day].t ? 'open' : ''}><summary>${j * 3 + 1}–${j * 3 + 3} · ${t}</summary><p>${tasks[j]}</p>${[
            0, 1, 2,
          ]
            .map(
              (n) =>
                sub(['Discover', 'Practise', 'Use it'][n]) +
                grid(
                  course
                    .slice(j * 15 + 5 * n, j * 15 + 5 * n + 5)
                    .map((s) =>
                      button(
                        'pick:' + s.d,
                        `<span>${nextSlot(s.d) < 0 ? '✓ ' : ''}Week ${s.week} · ${s.day}<small class="sub">${bank.phrases[s.phrase][0]}</small></span>`,
                        p.day === s.d ? 'selected' : 'outline',
                      ),
                    )
                    .join(''),
                  'small',
                ),
            )
            .join('')}</details>`,
      )
      .join('')
}

let after,
  advance,
  original,
  missed,
  heard,
  revealed,
  round = 0,
  writer,
  attempt,
  steps = [],
  step = 0
const complete = (label = tr('Done', 'Siap', '完成')) =>
  button('continue', label + icon('arrow-right'), 'solid')
function study(h, content, back = 'explore') {
  page.innerHTML =
    title(
      session ? session.theme + ' · ' + (slot + 1) + '/' + slots() : h,
      session ? 'home' : back,
      session
        ? button('leave', tr('Save & exit', 'Simpan', '保存'), 'chip')
        : '',
    ) + `<section class="study">${panel(content)}</section>`
}
function finish() {
  if (!session) return nav('explore')
  if (!done(session.d, slot)) record(order[slot], session.theme, 'finish')
  delete p.active[session.d + '-' + slot]
  save()
  const n = nextSlot(session.d),
    d = session.d
  study(
    'Well done!',
    `<div class="object">🌻</div><h1>${tr('Well done!', 'Syabas!', '真棒！')}</h1><p>${n < 0 ? 'Your trail is complete. Time for a break!' : 'You grew a flower in your garden.'}</p>${row(go('home', 'Home', 'outline') + (n >= 0 ? go('daily/' + d + '/' + n, 'Next activity ' + icon('arrow-right'), 'solid') : go('garden', 'My garden', 'solid')))}`,
  )
}
function run(list) {
  steps = list
  step = session
    ? Math.min(p.active[session.d + '-' + slot] || 0, list.length - 1)
    : 0
  advance = () => {
    stopAudio()
    if (++step >= steps.length) return finish()
    if (session) {
      p.active[session.d + '-' + slot] = step
      save()
    }
    steps[step]()
  }
  steps[step]()
}
function lesson(h, content, skill, item, buttons = '', next = advance) {
  after = () => {
    record(skill, item)
    next()
  }
  study(h, content + row(buttons + complete()))
}
function ask(q, next = advance) {
  quiz = q
  after = next
  heard = !q.listen
  missed = false
  revealed = false
  attempt = 0
  const choices = shuffle([...new Set([q.answer, ...q.wrong])])
  const listen = q.listen
    ? row(
        button(
          'hear',
          icon('volume-2') + ' ' + tr('Listen', 'Dengar', '听一听'),
          'solid',
        ) + button('slow', '0.75×', 'outline'),
      )
    : ''
  study(
    q.skill,
    `<span class="eyebrow" style="justify-content:center">${esc(q.skill)}</span><h2>${q.title}</h2>${q.prompt || ''}${listen}<div id="question-hint" class="hint" hidden>${q.help || esc(q.answer)}</div><div class="choices">${choices.map((x) => button('answer', q.label ? q.label(x) : esc(x), 'answer', `data-value="${esc(x)}"`)).join('')}</div><div role="status" id="response">${button('hint', icon('lightbulb') + ' ' + tr('Help', 'Bantuan', '提示'), 'bare')}</div>`,
  )
  if (q.listen) playPrompt()
}
function playPrompt(slow = false) {
  const q = quiz
  say(q.listen, 'zh-CN', slow, () => {
    if (q === quiz) heard = true
  })
}
function answer(b) {
  if (b.disabled || !quiz) return
  let ok = b.dataset.value === String(quiz.answer)
  if (!heard && !revealed) {
    $('#response').innerHTML =
      'Play the audio or ' + button('hint', 'show the words', 'soft')
    return
  }
  if (!attempt++)
    record(
      quiz.skill,
      quiz.item,
      'quiz',
      ok,
      revealed || !heard,
      quiz.variant || quiz.item,
      {
        response: b.dataset.value,
        expected: String(quiz.answer),
        review: quiz.review,
      },
    )
  if (!ok) {
    b.disabled = true
    missed = true
    $('#response').innerHTML =
      `<div class="hint">${tr('Try again.', 'Cuba lagi.', '再试一次。')} ${button('hint', 'Show me', 'soft')}</div>`
    if (quiz.listen) playPrompt(true)
    return
  }
  stopAudio()
  document.querySelectorAll('.answer').forEach((el) => (el.disabled = true))
  b.classList.add('active')
  $('#response').innerHTML =
    `<div class="good">${missed ? 'You found it!' : tr('Well done!', 'Bagus!', '答对了！')} ${quiz.explain || ''}</div><div class="gap">${complete(tr('Next', 'Seterusnya', '下一个'))}</div>`
  quiz = null
}
function mandarin(v, show = true) {
  return `<div class="object">${v[3]}</div><div class="focus zh" lang="zh-Hans">${esc(v[0])}</div>${p.hidePinyin ? '' : `<div class="pinyin">${v[4]}</div>`}${show ? `<p>${esc(v[p.lang === 1 ? 2 : 1])}</p>` : ''}${row(speakButton(v[0], 'zh-CN', tr('Listen', 'Dengar', '听一听')) + button('slowsay', '0.75×', 'outline', `data-text="${esc(v[0])}"`) + button('meaning', tr('BM', 'English', 'BM'), 'outline', `data-text="${esc(v[p.lang === 1 ? 1 : 2])}"`))}`
}
function showWord(i) {
  const v = dict()[i]
  if (!v) return
  const fav = p.favourites.includes(i)
  modal(
    'Mandarin',
    `<div class="study stack">${mandarin(v)}${row(button('favourite:' + i, icon('heart') + (fav ? ' Saved' : ' Save'), fav ? 'selected' : 'outline') + button('learn:' + i, 'Practised', 'solid'))}</div>`,
  )
  say(v[0])
}
function dictionary(help = false) {
  let current = help ? 'school' : 'all'
  page.innerHTML =
    title(
      help ? tr('School phrases', 'Ayat di sekolah', '校园用语') : 'Mandarin',
      'home',
      button('py', p.hidePinyin ? 'Show pinyin' : 'Hide pinyin', 'chip'),
    ) +
    `<div class="between gap"><input id="query" type="search" placeholder="Hanzi, pinyin, BM, English" aria-label="Search words"><div class="shelf" id="filters"></div></div><div id="results" class="grid"></div>`
  const normalize = (s) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f\s]/g, '')
  function fill() {
    $('#filters').innerHTML = ['all', 'school', 'phrases', 'words', 'saved']
      .map((f) =>
        button(
          'filter',
          f,
          'chip ' + (current === f ? 'active' : ''),
          `data-f="${f}"`,
        ),
      )
      .join('')
    let ids =
      current === 'school'
        ? [11, 3, 22, 26, 27, 4, 10, 75, 86, 0, 1, 2, 5, 6, 7, 8, 9]
        : dict()
            .map((v, i) => i)
            .filter(
              (i) =>
                current === 'all' ||
                (current === 'saved' && p.favourites.includes(i)) ||
                (current === 'phrases' && i < 89) ||
                (current === 'words' && i >= 89),
            )
    const all = dict()
    $('#results').innerHTML =
      ids
        .filter((i) =>
          normalize(all[i].join(' ')).includes(normalize($('#query').value)),
        )
        .map((i) => {
          let v = all[i]
          return button(
            'word:' + i,
            `<span class="pic">${v[3]}</span><span class="stretch">${v[0]}<small class="sub">${p.hidePinyin ? '' : v[4] + ' · '}${esc(v[p.lang === 1 ? 2 : 1])}</small></span>${icon('volume-2')}`,
            'item mint',
          )
        })
        .join('') || '<p>No matches yet.</p>'
  }
  $('#filters').onclick = (e) => {
    if (e.target.dataset.f) {
      current = e.target.dataset.f
      fill()
    }
  }
  $('#query').oninput = fill
  fill()
}
function teach(v) {
  lesson('Mandarin', mandarin(v), 'Mandarin practice', v[0])
  say(v[0])
}
function teacher(i, next = advance, dictation = false) {
  const v = bank.phrases[i],
    pencil = i === 2
  const options =
    pencil && !dictation
      ? ['📖', '📏']
      : shuffle([
          ...new Set(
            bank.phrases
              .filter((x) => x[3] !== v[3])
              .map((x) => (dictation ? x[0] : x[p.lang === 1 ? 2 : 1])),
          ),
        ])
          .filter((x) => x !== v[1] && x !== v[2])
          .slice(0, 2)
  let answer = dictation ? v[0] : pencil ? '✏️' : v[p.lang === 1 ? 2 : 1]
  ask(
    {
      skill: dictation ? 'Mandarin dictation' : 'Mandarin listening',
      title: dictation
        ? '听写 · Which words did you hear?'
        : tr('What did you hear?', 'Apa yang kamu dengar?', '你听到什么？'),
      item: v[0],
      listen: v[0],
      answer,
      wrong: options,
      help: `${v[0]} · ${v[4]}<br>${esc(v[1])} · ${esc(v[2])}`,
      label: (x) =>
        pencil && !dictation ? '<strong>' + x + '</strong>' : esc(x),
      explain: v[0],
    },
    next,
  )
}
function observe(v, next = advance) {
  study(
    'Play teacher',
    `<h2>${tr('Play teacher', 'Main cikgu', '当老师')}</h2>${mandarin(v)}<p>${v[0] === '请拿出铅笔' ? 'Place a pencil, ruler and book on a table. Give the command. Swap their positions and try again.' : 'Say the phrase with an adult. Swap roles and act it out.'}</p><small>Adult observation</small>${row(['Did it', 'Needed help', 'Try later'].map((x, i) => button('observe:' + i, x, i ? 'outline' : 'solid')).join(''))}`,
  )
  after = next
  original = v[0]
}
function recognize(v, next = advance) {
  const target = v[p.lang === 1 ? 2 : 1]
  ask(
    {
      skill: 'Hanzi recognition',
      item: v[0],
      title: 'What does this mean?',
      prompt: `<div class="focus zh">${v[0]}</div>`,
      answer: target,
      wrong: shuffle(
        bank.words
          .map((x) => x[p.lang === 1 ? 2 : 1])
          .filter((x) => x !== target),
      ).slice(0, 2),
      help: v[3] + ' ' + v[4] + ' · ' + target,
    },
    next,
  )
}
function daily() {
  session = course[+params[0]]
  slot = +params[1]
  if (!session || ![0, 1, 2, 3].includes(slot)) return nav('home')
  const s = session,
    v = bank.phrases[s.phrase],
    w = bank.words[s.word],
    k = s.d % 2
  if (slot === 0) {
    const rev = reviews().find(
        (e) => e.skill === 'Mandarin listening' && e.item !== v[0],
      ),
      idx = rev ? bank.phrases.findIndex((x) => x[0] === rev.item) : -1
    let list = [
      () => teach(v),
      () => teacher(s.phrase),
      () => observe(v),
      () => teach(w),
      () => recognize(w),
    ]
    if (s.stage > 0 && s.d % 5 === 3)
      list.push(() => readBook(0, s.book, advance))
    if (idx >= 0) list.push(() => teacher(idx))
    if (s.d === 2)
      list.push(
        () => math(2, 0, advance, true),
        () => readBook(0, 0, advance),
      )
    if (s.d === 1)
      list.push(
        () => teach(bank.phrases[5]),
        () => teacher(5),
      )
    if (s.d === 4) list.push(() => teach(bank.phrases[10]))
    if (s.stage === 2 || p.minutes === 30 || getLevel('Mandarin') > 1)
      list.push(() => teacher(s.phrase, advance, true))
    run(list)
  } else if (slot === 1) openNumbers(true)
  else if (slot === 2)
    run([
      () => blend(k, s.d >> 1),
      () => readBook(k + 1, (s.d >> 1) % 50, advance),
    ])
  else {
    let activities = {
      lab: () => experiment(s.lab),
      family: () => family(s.t),
      maze: () => robot(s.t * 2 + s.stage),
      faith: () => guide(s.t % 2 ? 'solat' : 'wudu'),
      habitat: () => habitat(s.t),
      flag: () => flagQuiz(s.d % 50),
      book: () => readBook(0, s.book, advance),
      shop: () => shop(s.d),
      art: () =>
        lesson(
          'Create',
          '<h2>Draw your idea</h2><p>' +
            tasks[s.t] +
            ' Use paper and crayons. Tell someone about your drawing.</p>',
          'Art',
          s.theme,
        ),
    }
    run([activities[s.mode]])
  }
}
let routeLife = new AbortController()
function openNumbers(daily = false, quick = null) {
  numberLab({
    page,
    profile: () => p,
    tr,
    icon,
    esc,
    title,
    record,
    save,
    nav,
    say,
    finish,
    day: session?.d ?? p.day,
    daily,
    quick,
    quiz: mode === 'quiz',
    returnPath: quick ? 'review' : null,
    level: getLevel('Maths'),
    signal: routeLife.signal,
  })
}
function mathsReport(events) {
  const sets = events
    .filter((e) => e.kind === 'round')
    .slice(-10)
    .reverse()
  const answers = events.filter(
    (e) => e.kind === 'quiz' && validProblem(e.mathProblem),
  )
  const heading = tr('Maths results', 'Keputusan matematik', '数学成绩')
  const skills = operators
    .map((op) => {
      const group = answers.filter((e) => e.mathProblem.op === op)
      return group.length
        ? `<span class="rule required">${op}　${group.filter((e) => e.ok && !e.hint).length} / ${group.length}</span>`
        : ''
    })
    .join('')
  const rows = sets
    .map((e) => {
      const set = answers.filter((a) => a.setId === e.setId)
      const label =
        e.skill === 'Maths quiz'
          ? tr('Quiz', 'Kuiz', '测验')
          : tr('Practice', 'Latihan', '练习')
      const ops = operators
        .filter((op) => set.some((a) => a.mathProblem.op === op))
        .join(' ')
      return `<details><summary>${esc(e.date)} · ${label} ${ops} · ${esc(e.item)}</summary>${set.map((a) => `<p>${a.ok ? '✓' : '↻'} ${esc(a.item)} = ${esc(a.expected)} ${!a.ok ? '· ' + tr('Answered', 'Jawapan', '作答') + ' ' + esc(a.response) : ''} ${a.hint ? '· ' + tr('Hint', 'Petunjuk', '提示') : ''}</p>`).join('')}</details>`
    })
    .join('')
  return panel(
    `<h3>${heading}</h3>${skills ? `<p>${tr('Correct without a hint, including retries', 'Betul tanpa petunjuk, termasuk ulangan', '独立答对，包括重试')}</p>${row(skills)}` : ''}<div class="score-list">${rows || tr('Complete a set to see results.', 'Selesaikan satu set untuk melihat keputusan.', '完成一组练习即可查看成绩。')}</div>`,
  )
}
function math(seed, l, next = advance, pencil = false) {
  const { a, b, op, ans } = pencil
    ? { a: 3, b: 2, op: '+', ans: 5 }
    : arithmetic(seed, l)
  const explain = `${a} ${op} ${b} = ${ans}${pencil ? ' · 五支铅笔' : ''}`,
    title = pencil ? '一共有几支铅笔？' : tr('How many?', 'Berapa?', '算一算')
  const cn = { '+': '加', '−': '减', '×': '乘以', '÷': '除以' }[op]
  const challenge =
    l > 0 && seed % 3 === 0
      ? {
          '+': `I have ${a} stickers. I get ${b} more. How many now?`,
          '−': `There are ${a} fish. ${b} swim away. How many are left?`,
          '×': `There are ${a} baskets with ${b} apples each. How many apples?`,
          '÷': `Share ${a} pencils equally between ${b} pupils. How many each?`,
        }[op]
      : ''
  const show = `${challenge ? '<p>' + challenge + '</p>' : ''}<div class="focus">${a} ${op} ${b} = ?</div>${l === 0 ? '<div class="gap" style="font-size:1.6rem">' + (pencil ? '✏️' : '🍎').repeat(a) + ' + ' + (pencil ? '✏️' : '🍏').repeat(b) + '</div>' : ''}${speakButton(pencil ? title : a + cn + b + '等于多少', 'zh-CN', '中文')}`
  ask(
    {
      skill: 'Maths ' + op,
      review: [seed, l, pencil],
      item: a + op + b,
      title,
      prompt: show,
      answer: ans,
      wrong: shuffle(
        [ans + 1, ans + 2, ans - 1, ans - 2].filter((n) => n >= 0),
      ).slice(0, 2),
      help: explain,
      explain,
    },
    next,
  )
}
function sequence(h, prompt, parts, skill, goal, next = advance, join = '') {
  let used = [],
    ops = shuffle(parts.map((_, i) => i)),
    mistake = false
  function draw() {
    study(
      h,
      `<h2>${h}</h2>${prompt}<div class="hint focus">${used.map((i) => esc(parts[i])).join(join) || '…'}</div>${row(ops.map((i) => button('piece', esc(parts[i]), 'outline letter', `data-id="${i}" ${used.includes(i) ? 'disabled' : ''}`)).join(''))}<div id="result">${row(button('undo', icon('rotate-ccw') + ' Undo', 'bare') + button('check', 'Check', 'solid'))}</div>`,
    )
    page.querySelectorAll('[data-id]').forEach(
      (el) =>
        (el.onclick = () => {
          used.push(+el.dataset.id)
          draw()
        }),
    )
    $('[data-do=undo]').onclick = () => {
      used.pop()
      draw()
    }
    $('[data-do=check]').onclick = () => {
      let ok = used.map((i) => parts[i]).join(join) === goal
      if (!mistake) record(skill, goal, 'quiz', ok, false, goal)
      if (!ok) {
        mistake = true
        used = []
        draw()
        $('#result').insertAdjacentHTML(
          'afterbegin',
          '<div class="hint">' + esc(goal) + ' · Try again</div>',
        )
        return
      }
      page.querySelectorAll('[data-id]').forEach((el) => (el.disabled = true))
      $('#result').innerHTML =
        '<div class="good">✓ ' + esc(goal) + '</div>' + complete()
      after = next
    }
  }
  draw()
}
function blend(k, n, next = advance) {
  let l = k + (getLevel(k ? 'BM' : 'English') >= 2 ? 2 : 0),
    w = blends[l][n % 20],
    parts = w.includes('-') ? w.split('-') : [...w],
    word = parts.join('')
  const lang = k ? 'ms-MY' : 'en-GB',
    label = k ? 'Gabung suku kata' : 'Sound train'
  lesson(
    label,
    `<h2>${label}</h2><p>${languageTasks[l]}</p><div class="focus">${parts.map((x) => '<span>' + x + '</span>').join(' · ')}</div><p>${word}</p>${row(speakButton(word, lang, k ? 'Dengar' : 'Listen'))}`,
    label,
    word,
    '',
    () =>
      sequence(
        k ? 'Bina perkataan' : 'Build the word',
        speakButton(word, lang),
        parts,
        k ? 'BM blending' : 'English blending',
        word,
        next,
      ),
  )
}
function library(k) {
  const rows = k ? bank.stories[k - 1] : books
  page.innerHTML =
    title(['Mandarin stories', 'English stories', 'Cerita Melayu'][k]) +
    grid(
      rows
        .map(([name, emoji], i) =>
          item(
            'read/' + k + '/' + i,
            k ? emoji : 'book-open',
            esc(name),
            [
              i < 8 ? 'Starter' : i < 16 ? 'Growing' : 'Stretch',
              'Read together',
              'Baca bersama',
            ][k],
            colors[i % 5],
          ),
        )
        .join(''),
    )
}
function readBook(k, n, next) {
  const b = k ? bank.stories[k - 1][n] : books[n]
  const [name] = b,
    t = k ? b[2] : b[1],
    l = ['zh-CN', 'en-GB', 'ms-MY'][k],
    prompt =
      k === 1
        ? 'Who was in the story? What happened first? Why do you think it happened? Tell the ending in your own words.'
        : 'Siapakah watak dalam cerita ini? Apa yang berlaku? Mengapa? Ceritakan semula.'
  const body = k
    ? esc(t)
    : t
        .split('。')
        .filter(Boolean)
        .map((x) => esc(x) + '。')
        .join('<br>')
  lesson(
    name,
    `<h2>${k ? b[1] : '📚'} ${esc(name)}</h2><p class="story" lang="${l}">${body}</p>${row(speakButton(t, l, k === 2 ? 'Dengar' : 'Read aloud') + ib('stop', 'pause', 'Stop'))}${k ? '<p class="hint">' + prompt + '</p>' : ''}`,
    ['Mandarin reading', 'English stories', 'Cerita BM'][k],
    name,
    '',
    k
      ? next
      : () =>
          ask(
            {
              skill: 'Mandarin comprehension',
              item: name,
              title: b[2],
              answer: b[3],
              wrong: [b[4]],
              help: body,
            },
            next,
          ),
  )
}

async function writing(n) {
  n = (n + 100) % 100
  const [c, py] = bank.chars[n]
  study(
    'Write Hanzi',
    `<h2>${c} · ${py}</h2><p>Watch the strokes. Then trace the character.</p><div id="hanzi" class="tracing"></div><div id="traceStatus" aria-live="polite"></div>${row(button('watch', 'Watch', 'soft') + button('trace', 'Trace', 'solid') + button('free', 'No outline', 'outline'))}${row(go('write/' + ((n + 99) % 100), '←', 'outline') + `<select aria-label="Character" id="selectChar">${bank.chars.map(([x], i) => `<option value="${i}" ${n === i ? 'selected' : ''}>${i + 1} · ${x}</option>`).join('')}</select>` + go('write/' + ((n + 1) % 100), '→', 'outline'))}`,
  )
  $('#selectChar').onchange = (e) => nav('write/' + e.target.value)
  strokes ??= await json('strokes')
  if (!$('#hanzi')) return
  const width = $('#hanzi').clientWidth
  $('#hanzi').style.height = width + 4 + 'px'
  writer = HanziWriter.create('hanzi', c, {
    width,
    height: width,
    padding: 12,
    strokeColor: '#0a7768',
    outlineColor: '#dae7df',
    drawingColor: '#245a68',
    highlightColor: '#e78636',
    charDataLoader: (x) => Promise.resolve(strokes[x]),
  })
  $('[data-do=watch]').onclick = () => {
    writer.cancelQuiz()
    writer.showOutline()
    writer.animateCharacter()
  }
  for (let act of ['trace', 'free'])
    $('[data-do=' + act + ']').onclick = () => {
      writer.cancelQuiz()
      if (act === 'trace') writer.showOutline()
      else writer.hideOutline()
      $('#traceStatus').textContent = 'Try stroke 1'
      writer.quiz({
        showHintAfterMisses: 2,
        onCorrectStroke: (s) =>
          ($('#traceStatus').textContent = '✓ ' + (s.strokeNum + 1)),
        onComplete: () => {
          record('Hanzi writing', c, 'practice', true, act === 'trace')
          $('#traceStatus').textContent = 'All strokes complete!'
        },
      })
    }
}
function tones() {
  const vv = ['妈', '麻', '马', '骂', '吗']
  study(
    'Tones',
    `<h2>Four tones & a light tone</h2><p>Follow the pitch with your finger. Tap to hear the whole syllable.</p>${grid(vv.map((s, i) => button('say', `<strong>${s} · ${['mā →', 'má ↗', 'mǎ ↘↗', 'mà ↘', 'ma ·'][i]}</strong>${icon('volume-2')}`, 'answer', `data-text="${s}"`)).join(''), 'small')}<p>Initial m + final a → ma</p>${button('tonequiz', 'Try listening', 'solid')}`,
  )
}
function toneQuiz() {
  let i = choose(1, 4)[0],
    v = ['妈', '麻', '马', '骂'],
    tones = ['mā', 'má', 'mǎ', 'mà']
  ask(
    {
      skill: 'Mandarin tones',
      title: 'Which tone?',
      item: v[i],
      listen: v[i],
      answer: tones[i],
      wrong: tones.filter((_, n) => i !== n),
    },
    toneQuiz,
  )
}
function experiment(n, next = advance) {
  const [name, how, test] = lab[n]
  lesson(
    'Science lab',
    `<div class="object">🔎</div><h2>${name}</h2><p>With an adult, make a prediction first.</p><div class="hint">${how}</div><h3>${test}</h3><p>Draw what happened. How did it compare with your guess?</p>`,
    'Science',
    name,
    '',
    next,
  )
}
function family(n, next = advance) {
  lesson(
    'Family time',
    `<div class="object">🏡</div><h2>${themes[n]}</h2><p>${tasks[n]}</p>${mandarin(bank.phrases[course[n * 15].phrase])}`,
    'Life skills',
    themes[n],
    '',
    next,
  )
}
function browse(f, items, start = 0) {
  page.innerHTML =
    title(f === 'lab' ? 'Science lab' : 'Family projects') +
    grid(
      items
        .map((x, i) =>
          item(
            f + '/' + (i + start),
            f === 'lab' ? 'flask-conical' : 'heart',
            esc(x),
            f === 'lab' ? 'With an adult' : tasks[i],
            colors[i % 5],
          ),
        )
        .join(''),
    )
}
function faith() {
  faithMenu({ page, title, icon, grid, item, sub, bank, colors, go })
}
function guide(which, next = advance) {
  guideLesson(
    {
      page,
      title,
      bank,
      icon,
      button,
      record,
      save,
      profile: () => p,
      daily: !!session,
    },
    which,
    next,
  )
}
function verse(n) {
  function localAudio() {
    if (arabFile) {
      URL.revokeObjectURL(arabFile)
      arabFile = null
    }
    $('#localAudio').onchange = (e) => {
      if (!e.target.files[0]) return
      if (arabFile) URL.revokeObjectURL(arabFile)
      arabFile = URL.createObjectURL(e.target.files[0])
      $('#recite').src = arabFile
      $('#recite').hidden = false
    }
  }
  surahReader({ page, bank, title, record, button, icon, nav, localAudio }, n)
}
const country = (v) => v[p.lang + 1]
async function geography() {
  flags ??= await json('flags')
  if (route !== 'flag') return
  page.innerHTML =
    title(
      tr('Countries & flags', 'Negara dan bendera', '国家和国旗'),
      'explore',
      go('flagquiz', 'Play quiz', 'solid'),
    ) +
    grid(
      bank.geo
        .map((v) =>
          button(
            'say',
            `<img width="68" style="border-radius:6px;border:1px solid #eee" src="${flags[v[0]]}" alt=""><span>${country(v)}<small class="sub">${v[4]} · ${v[5]}<br>${v[3]}</small></span>`,
            'item',
            `data-text="${v[3]}"`,
          ),
        )
        .join(''),
    )
}
async function flagQuiz(n, next = advance) {
  flags ??= await json('flags')
  let v = bank.geo[n],
    key = getLevel('Geography') > 1 ? 4 : p.lang + 1
  ask(
    {
      skill: 'Geography',
      title:
        key === 4
          ? 'Which capital?'
          : tr('Which country?', 'Negara mana?', '哪个国家？'),
      item: v[1],
      prompt: `<img class="flag" src="${flags[v[0]]}" alt="Flag to identify">`,
      answer: v[key],
      wrong: shuffle(bank.geo.filter((x) => x !== v))
        .slice(0, 2)
        .map((x) => x[key]),
      help: country(v) + ' · ' + v[4],
      explain: v[3] + ' · ' + v[4],
    },
    next,
  )
}
function habitat(n, next = advance) {
  const sets = [
      ['🐠', '🐬', '🐙', '🪼', '🐳'],
      ['🐪', '🦂', '🦎'],
      ['🐒', '🦧', '🐅'],
      ['🐄', '🐑', '🐓'],
    ],
    names = ['Sea', 'Desert', 'Rainforest', 'Farm'],
    i = n % 4,
    x = sets[i][Math.floor(n / 4) % sets[i].length]
  ask(
    {
      skill: 'Habitats',
      title: 'Which home fits best?',
      item: x,
      prompt: '<div class="object">' + x + '</div>',
      answer: names[i],
      wrong: names.filter((_, j) => j !== i),
    },
    next,
  )
}
function shop(seed, next = advance) {
  let paid = 0,
    goal = [150, 230, 80, 420, 310, 170, 250, 330, 470, 50][seed % 10]
  const money = (n) => 'RM ' + (n / 100).toFixed(2)
  study(
    'Canteen shop',
    `<h2>${['🍎', '🥪', '🍌', '🍜', '🥛'][seed % 5]} ${money(goal)}</h2><p>Tap coins and notes to pay the exact price.</p><div class="focus" id="paid">RM 0.00</div>${row([100, 50, 20, 10].map((n) => button('coin', n === 100 ? 'RM 1' : n + ' sen', 'outline', `data-sen="${n}"`)).join(''))}<div id="cash" role="status"></div>${row(button('clearcash', 'Start again', 'bare'))}`,
    'play',
  )
  let failed = false
  page.querySelectorAll('[data-sen]').forEach(
    (el) =>
      (el.onclick = () => {
        paid += Number(el.dataset.sen)
        $('#paid').textContent = money(paid)
        if (paid === goal) {
          record('Money', money(goal), 'quiz', true, failed, '' + goal)
          page
            .querySelectorAll('[data-sen],[data-do=clearcash]')
            .forEach((b) => (b.disabled = true))
          $('#cash').innerHTML = 'Exact amount! ' + complete()
          after = next
        } else if (paid > goal) {
          failed = true
          $('#cash').textContent = 'Too much. Try again.'
        } else $('#cash').textContent = money(goal - paid) + ' left'
      }),
  )
  $('[data-do=clearcash]').onclick = () => {
    paid = 0
    $('#paid').textContent = money(0)
    $('#cash').textContent = ''
  }
}
function robot(n, next = advance) {
  let { size, walls } = maze(n),
    moves = [],
    visited = [0],
    cursor = 0,
    busy = false,
    won = false,
    fail = false
  const dir = ['↑', '→', '↓', '←'],
    end = size * size - 1
  function draw() {
    let pos = visited.at(-1)
    study(
      'Robot rescue',
      `<div class="between">${session ? '' : go('maze/' + ((n + 29) % 30), '←', 'outline')}<h3>Level ${n + 1} / 30</h3>${session ? '' : go('maze/' + ((n + 1) % 30), '→', 'outline')}</div><p>Give the robot directions to the star. Avoid the rocks.</p><div class="maze" style="grid-template-columns:repeat(${size},1fr)">${Array.from({ length: end + 1 }, (_, i) => `<span class="${walls.includes(i) ? 'wall' : visited.includes(i) ? 'visited' : ''}">${i === pos ? '🤖' : i === end ? '⭐' : walls.includes(i) ? '🪨' : ''}</span>`).join('')}</div><div class="hint">${moves.map((m, i) => (i === cursor ? '[' + dir[m] + ']' : dir[m])).join(' ') || '…'}</div>${won ? '<h2>You did it!</h2>' + complete() : row(dir.map((x, i) => button('dir', x, 'outline letter', `data-dir="${i}"`)).join('') + button('twice', 'Repeat ×2', 'soft')) + row(button('run', 'Run', 'solid') + button('onestep', 'Step', 'soft') + button('undo', 'Undo', 'outline') + button('reset', 'Reset', 'outline')) + (fail ? '<p>Blocked! Change the route and try again.</p>' : '')}`,
      'play',
    )
    if (won) {
      after = next
      return
    }
    const reset = () => {
      cursor = 0
      visited = [0]
      fail = false
    }
    page.querySelectorAll('[data-dir]').forEach(
      (b) =>
        (b.onclick = () => {
          if (!busy && moves.length < 30) {
            reset()
            moves.push(+b.dataset.dir)
            draw()
          }
        }),
    )
    $('[data-do=twice]').onclick = () => {
      if (!busy && moves.length && moves.length < 30) {
        reset()
        moves.push(moves.at(-1))
        draw()
      }
    }
    $('[data-do=undo]').onclick = () => {
      if (!busy) {
        reset()
        moves.pop()
        draw()
      }
    }
    $('[data-do=reset]').onclick = () => {
      if (!busy) {
        reset()
        moves = []
        draw()
      }
    }
    function walk() {
      if (cursor >= moves.length || won || fail) return
      let i = visited.at(-1),
        d = moves[cursor++],
        j = i + [-size, 1, size, -1][d]
      if (
        j < 0 ||
        j > end ||
        walls.includes(j) ||
        (d === 1 && i % size === size - 1) ||
        (d === 3 && i % size === 0)
      ) {
        fail = true
        draw()
        return
      }
      visited.push(j)
      if (j === end) {
        won = true
        record('Coding', 'Maze ' + (n + 1))
      }
      draw()
    }
    $('[data-do=onestep]').onclick = () => {
      if (!busy) walk()
    }
    const key = location.hash
    $('[data-do=run]').onclick = async () => {
      if (busy) return
      busy = true
      reset()
      while (cursor < moves.length && !won && !fail && location.hash === key) {
        walk()
        await new Promise((r) => setTimeout(r, 320))
      }
      busy = false
    }
  }
  draw()
}
function pairs() {
  let vals = shuffle(bank.words.slice(40, 60)).slice(0, 4),
    cells = shuffle(
      vals.flatMap((v, i) => [
        [v[0], i],
        [v[3], i],
      ]),
    ),
    picked = [],
    found = [],
    busy = false
  function draw() {
    study(
      'Hanzi memory',
      `<h2>Match the word and picture</h2><p>Tap two cards. Listen for the same word.</p><div class="maze" style="grid-template-columns:repeat(4,1fr)">${cells.map(([x, i], j) => button('pair', picked.includes(j) || found.includes(i) ? x : '?', found.includes(i) ? 'visited' : '', `data-pair="${j}" style="font-size:1.23rem"`)).join('')}</div>${found.length === 4 ? go('pairs', 'Play again', 'solid') : ''}`,
      'play',
    )
    page.querySelectorAll('[data-pair]').forEach(
      (el) =>
        (el.onclick = () => {
          let j = +el.dataset.pair,
            i = cells[j][1]
          if (busy || picked.includes(j) || found.includes(i)) return
          say(vals[i][0])
          picked.push(j)
          draw()
          if (picked.length === 2) {
            busy = true
            if (cells[picked[0]][1] === i) found.push(i)
            if (found.length === 4) record('Hanzi memory', 'Four pairs')
            setTimeout(() => {
              picked = []
              busy = false
              if (route === 'pairs') draw()
            }, 900)
          }
        }),
    )
  }
  draw()
}

function skillGroups(ev = p.events) {
  const by = new Map()
  for (let e of ev)
    if (e.kind === 'quiz') {
      if (!by.has(e.skill)) by.set(e.skill, [])
      by.get(e.skill).push(e)
    }
  return [...by].map(([k, all]) => ({ skill: k, all, ...status(all, p.need) }))
}
function reviews() {
  const m = new Map()
  for (const e of p.events)
    if (e.kind === 'quiz') {
      const key = e.skill + ' ' + e.item,
        prior = m.get(key)
      const streak = e.ok && !e.hint ? (prior?.streak || 0) + 1 : 0
      m.set(key, {
        ...e,
        streak,
        due: shift(e.date, [1, 1, 3, 7, 14, 30][Math.min(5, streak)]),
      })
    }
  return [...m.values()]
    .filter((e) => !e.ok || e.hint || e.due <= today())
    .sort(
      (a, b) =>
        Number(a.ok && !a.hint) - Number(b.ok && !b.hint) || a.at - b.at,
    )
}
function garden() {
  let f = p.events.filter((e) => e.kind === 'finish'),
    count = f.length
  page.innerHTML =
    title(tr('My garden', 'Taman saya', '我的花园'), 'home') +
    `<div class="panel stack center"><h2>${count} ${count === 1 ? 'flower' : 'flowers'}</h2><p>Grow a flower for each part of your daily trail.</p><div class="garden">${
      count
        ? f
            .slice(-42)
            .map(
              (x, i) => '<span>' + ['🌼', '🌷', '🌻', '🌺'][x.slot] + '</span>',
            )
            .join('')
        : '🌱'
    }</div></div>` +
    sub('My saved words') +
    grid(
      p.favourites
        .map((i) =>
          dict()[i]
            ? button('word:' + i, dict()[i][0] + ' ' + dict()[i][3])
            : '',
        )
        .join('') || go('dictionary', 'Save your first word', 'soft'),
    ) +
    sub('Recently practised') +
    grid(
      [
        ...new Set(
          p.events
            .filter((e) => e.kind !== 'finish' && !e.skill.startsWith('Bacaan'))
            .map((e) => e.item),
        ),
      ]
        .reverse()
        .slice(0, 10)
        .map((t) => '<span class="item">' + esc(t) + '</span>')
        .join('') || go('home', 'Explore today’s trail', 'soft'),
    )
}
let startDate, endDate
const input = (id, name, v, type = 'text', extra = '') =>
  `<label>${name} <input id="${id}" type="${type}" value="${esc(v)}" ${extra}></label>`
const select = (id, arr, current) =>
  `<select id="${id}" aria-label="${esc(id)}">${arr.map((v) => `<option ${v == current ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>`
const skills = ['Mandarin', 'Maths', 'English', 'BM', 'Geography']
function parent() {
  if (!gate) {
    nav('home')
    return
  }
  let prior = 0
  try {
    prior = Object.keys(legacy(localStorage)).length
  } catch {}
  startDate ??= shift(today(), -6)
  endDate ??= today()
  const ev = p.events.filter((x) => x.date >= startDate && x.date <= endDate),
    scores = ev.filter((e) => e.kind === 'quiz'),
    fin = ev.filter((e) => e.kind === 'finish'),
    groups = skillGroups(),
    acc = (all) =>
      all.length
        ? Math.round(
            (100 * all.filter((e) => e.ok && !e.hint).length) / all.length,
          ) + '%'
        : '—'
  const stats = [
    ['Trail steps', fin.length],
    ['Active minutes', Math.round(ev.reduce((a, e) => a + e.sec, 0) / 60)],
    ['Unaided · ' + scores.length + ' tries', acc(scores)],
    ['Used a hint', scores.filter((e) => e.hint).length],
  ]
  const review = reviews().slice(0, 3),
    last = p.events
      .filter((e) => e.kind === 'observation')
      .reverse()
      .slice(0, 8)
  const report = `<div class="between gap"><h2>${esc(p.name)}’s progress</h2>${button('print', icon('printer') + ' Print report', 'soft')}</div><p>${startDate} – ${endDate} · Last 7 days: ${new Set(p.events.filter((e) => e.date >= shift(today(), -6) && e.kind === 'finish').map((e) => e.date)).size} of ${p.goal} days</p>
 <div class="cards gap">${stats.map(([k, v]) => `<div class="panel"><small>${k}</small><span class="stat">${v}</span></div>`).join('')}</div>
 ${panel(`<h3>Skills over time</h3>${groups.length ? `<div class="scroll"><table><thead><tr><th>Skill</th><th>First try, unaided</th><th>Level</th><th>Review</th></tr></thead><tbody>${groups.map((g) => `<tr><td>${esc(g.skill)}</td><td>${acc(g.all)} (${g.all.length})</td><td>${g.all.length < 5 ? 'Needs more evidence' : g.stage}</td><td>${g.due <= today() ? 'Today' : g.due}</td></tr>`).join('')}</tbody></table></div>` : '<p>Try a listening or maths activity to see first attempts here.</p>'}<small>Activities and adult observations are separate from scored answers. Mastery uses the most recent five questions over multiple days.</small>`)}
 ${ev.some((e) => e.kind === 'round') ? mathsReport(ev) : ''}
 ${sub('What to practise next')}${grid(
   Array.from({ length: 3 }, (_, i) => {
     let x = review[i]
     return (
       '<div class="panel">' +
       (x
         ? '<h3>' +
           esc(x.item) +
           '</h3><p class="sub">' +
           esc(x.skill) +
           ' · ' +
           (x.hint ? 'Used a hint' : x.ok ? 'Review' : 'First try missed') +
           '</p><p>' +
           (/Mandarin/.test(x.skill)
             ? 'Say it once without a picture. Swap the objects, then try again.'
             : /Maths|Money/.test(x.skill)
               ? 'Model this with counters, then ask for the answer without them.'
               : 'Try it together. Ask for a fresh example tomorrow.') +
           '</p>'
         : '<p>' +
           [
             tasks[course[p.day].t],
             'Play teacher. Ask for a pencil and then a book.',
             'Read a story together. Ask what happened first.',
           ][i] +
           '</p>') +
       '</div>'
     )
   }).join(''),
 )}
 ${sub('Family observations')}${last.map((e) => '<p class="line">' + e.date + ' · ' + esc(e.item) + ' · ' + esc(e.response || 'Practised') + '</p>').join('') || '<small>No observations yet</small>'}`
  const section = (t, c) =>
    `<details><summary>${t}</summary><div class="stack">${c}</div></details>`
  const pick = skills
    .map(
      (v, i) =>
        '<label>' +
        v +
        ' ' +
        select('lvl' + i, ['Auto', ...levels], levels[p.levels[v]] || 'Auto') +
        '</label>',
    )
    .join('')
  const cfg = `${input('nickname', 'Nickname', p.name, 'text', 'maxlength="22"')}${row('Avatar ' + select('face', ['🐼', '🐰', '🐳', '🐯', '🐢', '🦊'], p.face))}${row('Daily minutes ' + select('minutes', [5, 10, 20, 30], p.minutes) + ' Days / week ' + select('goal', [1, 2, 3, 4, 5, 6, 7], p.goal))}${row('Unaided successes out of 5 ' + select('need', [3, 4, 5], p.need))}${row(pick)}<label>School words, one per line<textarea id="words" rows="5" maxlength="2500">${esc(p.words.join('\n'))}</textarea></label>${button('settings', 'Save settings', 'solid')}${row(go('placement', 'Quick placement', 'soft') + go('weeks', 'Choose a week', 'soft') + go('worksheet', 'Print practice', 'soft'))}`
  let personal = `${button('profiles', 'Switch profile', 'outline')}${row(input('newName', 'Nickname', '', 'text', 'maxlength="22"') + button('newprofile', 'Add profile', 'solid'))}${data.profiles.length > 1 ? button('remove', 'Delete selected profile', 'warn') : ''}`
  let backup = `<p>Export files only to a private location. Backups contain all profiles and attempts.</p>${row(button('backup', 'Export JSON', 'solid') + button('csv', 'CSV report', 'outline'))}<label>Restore a family backup <input type="file" accept=".json" id="import"></label>${prior ? button('migrate', 'Import original activity saves (' + prior + ')', 'soft') : 'No original saves detected on this browser.'}<small>Original records for this profile: ${Object.keys(p.old).length}. Kept separate from assessment results.</small>${oldSummary()}`
  page.innerHTML =
    title('Parents', 'home', button('lock', 'Lock', 'soft')) +
    `<div class="row noprint">${['Today', '7 days', '30 days', 'All'].map((x, i) => button('period:' + i, x, 'chip')).join('')}${input('from', 'From', startDate, 'date') + input('to', 'To', endDate, 'date') + button('range', 'Apply', 'soft')}</div><article>${report}</article><section class="noprint">${section('Learning settings & worksheets', cfg) + section('Profiles', personal) + section('Backups & old progress', backup) + section('School readiness', checks()) + section('Offline & family sync', syncUI())}</section>`
  $('#import').onchange = async (e) => {
    try {
      const file = e.target.files[0]
      if (!file || file.size > 16000000) throw Error()
      const b = validate(JSON.parse(await file.text()))
      modal(
        'Import preview',
        '<p>' +
          b.profiles
            .map((x) => esc(x.name) + ' · ' + x.events.length + ' activities')
            .join('<br>') +
          '</p><p>Merge profiles and attempts. Newer settings win. Deletions will carry over.</p>' +
          button('confirmImport', 'Merge backup', 'solid'),
      )
      $('[data-do=confirmImport]').onclick = () => {
        const a = combine(data, b)
        data = a
        p = a.profiles.find((x) => x.id === a.selected)
        restoreClassic()
        save()
        sheet.close()
        parent()
        notify('Backup merged')
      }
    } catch {
      notify('Invalid backup. Nothing changed.')
    }
  }
}
function checks() {
  return [
    'Ask for help',
    'Request the toilet',
    'Follow a two-step instruction',
    'Pack a bag',
    'Listen and take turns',
    'Count ten objects',
    'Pay for a snack',
    'Retell a story',
    'Tell a trusted adult about a problem',
  ]
    .map(
      (s, i) =>
        `<label><input type="checkbox" data-check="${i}" ${p.checks?.[i] ? 'checked' : ''}> ${s}</label>`,
    )
    .join('')
}
function oldSummary() {
  const a = p.old
  if (!Object.keys(a).length) return ''
  let oldStories = (k, j) =>
    Array.isArray(a[k])
      ? a[k]
          .map((n) => bank.stories[j][j ? n : n - 1]?.[0])
          .filter(Boolean)
          .join(', ')
      : ''
  return `<small>Words: ${esc(a['audelia-mandarin-learned'])}<br>Maths correct: ${Number(a.audelia_math_v1?.correct) || 0} · Coding: ${Number(a.audeliaRobotStars) || 0}<br>English: ${esc(oldStories('audelia_story_done', 0))}<br>BM: ${esc(oldStories('audelia-malay-stories-v1', 1))}<br>Artwork: ${Object.keys(a).filter((k) => k.startsWith('audelia-scene')).length}</small>`
}
function download(name, text, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type })),
    a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
function csv() {
  const quote = (v) =>
    '"' +
    String(v ?? '')
      .replace(/^[=+@\-\t\r]/, "'$&")
      .replaceAll('"', '""') +
    '"'
  const keys = [
    'date',
    'skill',
    'item',
    'kind',
    'ok',
    'hint',
    'sec',
    'response',
    'expected',
  ]
  download(
    'practice.csv',
    '\ufeff' +
      [
        keys.join(','),
        ...p.events
          .filter((e) => e.date >= startDate && e.date <= endDate)
          .map((e) => keys.map((k) => quote(e[k])).join(',')),
      ].join('\r\n'),
    'text/csv',
  )
}
function worksheet() {
  const s = course[p.day],
    qs = Array.from({ length: 8 }, (_, i) =>
      arithmetic(8 * p.day + i, getLevel('Maths')),
    )
  page.innerHTML =
    title('Practice sheets', 'home', button('print', 'Print A4', 'solid')) +
    panel(
      `<h2>${s.theme} · Week ${s.week}</h2>${grid(
        bank.words
          .slice(100 + s.t * 12, 106 + s.t * 12)
          .map(
            (v) =>
              `<div class="panel center"><h2>${v[0]}</h2>${v[4]} · ${v[1]}<br>${v[2]}</div>`,
          )
          .join(''),
      )}<h3>Write each character</h3>${bank.chars
        .slice(s.t * 6, s.t * 6 + 4)
        .map(([c]) => '<div class="focus">' + c + '　□　□　□　□</div>')
        .join(
          '',
        )}<p>${p.words.map(esc).join(' · ')}</p><h3>Maths</h3>${grid(qs.map((q) => '<p>' + q.a + ' ' + q.op + ' ' + q.b + ' = _____</p>').join(''))}`,
    ) +
    `<section class="pagebreak gap"><h2>Answer key</h2>${qs.map((q) => '<p>' + q.a + ' ' + q.op + ' ' + q.b + ' = ' + q.ans + '</p>').join('')}</section>`
}
function placement() {
  let results = {}
  const items = [
    () => teacher(2, move),
    () => recognize(bank.words[70], move),
    () =>
      ask(
        {
          skill: 'English blending',
          title: 'm · a · p',
          item: 'map',
          answer: 'map',
          wrong: ['mat', 'mop'],
        },
        move,
      ),
    () =>
      ask(
        {
          skill: 'BM blending',
          title: 'bu · ku',
          item: 'buku',
          answer: 'buku',
          wrong: ['baju', 'batu'],
        },
        move,
      ),
    () => math(1, 0, move),
  ]
  let i = 0
  function move() {
    const e = p.events.at(-1),
      key = ['Mandarin', 'Mandarin', 'English', 'BM', 'Maths'][i]
    results[key] = (results[key] ?? true) && e.ok && !e.hint
    if (++i < items.length) return items[i]()
    for (let key in results) p.levels[key] = Number(results[key])
    save()
    study(
      'Starting points',
      '<h2>Ready to learn!</h2>' +
        Object.entries(results)
          .map(([k, pass]) => '<p>' + k + ' · ' + levels[Number(pass)] + '</p>')
          .join('') +
        go('home', 'Start today', 'solid'),
    )
  }
  items[0]()
}
let syncTimer,
  syncBusy = false,
  connection = null
function syncUI() {
  return `<p id="offline">${offline ? 'Installed for offline use' : 'Checking local files…'} · One complete course pack</p>${button('repair', 'Verify & repair downloads', 'outline')}<p id="syncStatus">${connection ? connection.last || 'Connected this session' : 'This device only'}</p><p>Optional. Connect two devices to your own private family server. Both will share progress. Credentials last for this tab session.</p>${input('server', 'Family server', connection?.url || '', 'url', 'placeholder="https://…"')}${input('key', 'Family key', '', 'password', 'autocomplete="off"')}${row(button('sync', 'Connect & sync', 'solid') + button('disconnect', 'Disconnect', 'bare'))}`
}
function queueSync() {
  if (connection) {
    clearTimeout(syncTimer)
    syncTimer = setTimeout(syncNow, 1500)
  }
}
async function syncNow() {
  if (!connection || syncBusy || !navigator.onLine) return
  let target = connection,
    revision = dirty
  syncBusy = true
  try {
    const r = await fetch(target.url, {
      method: 'POST',
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + target.key,
      },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(12000),
    })
    if (!r.ok) throw Error()
    const b = validate(await r.json())
    if (connection !== target) return
    const previous = p.id
    data = combine(data, b)
    p = data.profiles.find((x) => x.id === data.selected)
    collectClassic()
    restoreClassic()
    save(false)
    if (previous !== p.id) nav('home')
    const message = 'Synced ' + new Date().toLocaleTimeString()
    connection.last = message
    if ($('#syncStatus')) $('#syncStatus').textContent = message
    if (revision !== dirty) queueSync()
  } catch {
    if ($('#syncStatus'))
      $('#syncStatus').textContent = 'Pending. Check the connection and key.'
    notify('Saved locally. Sync pending.')
  } finally {
    syncBusy = false
  }
}
async function printReady(repair = false) {
  if (!('serviceWorker' in navigator)) return
  const reg = await navigator.serviceWorker.register('./sw.js', {
    updateViaCache: 'none',
  })
  await navigator.serviceWorker.ready
  const channel = new MessageChannel()
  channel.port1.onmessage = (e) => {
    offline = e.data.ok
    const label = offline
      ? 'Offline ready · ' + e.data.size + ' MB'
      : e.data.message || 'Download pending'
    if ($('#ready')) $('#ready').textContent = label
    if ($('#offline')) $('#offline').textContent = label
    if (repair && (e.data.ok || !label.startsWith('Checking'))) notify(label)
  }
  reg.active?.postMessage(repair ? 'repair' : 'verify', [channel.port2])
}
async function render() {
  routeLife.abort()
  routeLife = new AbortController()
  stopAudio()
  sheet.close()
  if (arabFile) {
    URL.revokeObjectURL(arabFile)
    arabFile = null
  }
  const [r, ...rest] = location.hash.slice(1).split('/')
  route = r || 'home'
  params = rest
  mode = rest[0]
  slot = null
  session = null
  quiz = null
  after = null
  activeSeconds = 0
  clock = Date.now()
  if (route !== 'parents') gate = false
  head()
  let n = Number(mode) || 0,
    k = +rest[1] || 0
  const next = (path, i, len) => () => nav(path + '/' + ((i + 1) % len))
  const routes = {
    home,
    review,
    stretch: () => stretch(n, next('stretch', n, 100)),
    explore: () => explore(),
    play: () => explore(true),
    garden,
    weeks,
    parents: parent,
    placement,
    worksheet,
    daily,
    help: () => dictionary(true),
    dictionary: () => dictionary(),
    write: () => writing(n),
    tones,
    practice: () => teacher(n, next('practice', n, 89)),
    dictate: () => teacher(n, next('dictate', n, 89), true),
    book: () => library(n),
    read: () => readBook(n, k, () => nav('book/' + n)),
    lab: () =>
      mode == null
        ? browse(
            'lab',
            lab.map((v) => v[0]),
          )
        : experiment(n, () => nav('lab')),
    family: () =>
      mode == null ? browse('family', themes) : family(n, () => nav('family')),
    math: () => openNumbers(),
    mathscores: () => {
      page.innerHTML =
        title(tr('History', 'Sejarah', '记录'), 'math') + mathsReport(p.events)
    },
    blend: () => blend(n, k, next('blend/' + n, k, 20)),
    faith,
    pictures: () =>
      matchPictures({ page, title, bank, button, nav, shuffle, record }),
    guide: () => guide(mode, () => nav('faith')),
    quran: () => verse(n),
    flag: geography,
    flagquiz: () => flagQuiz(n, next('flagquiz', n, 50)),
    maze: () => robot(n, next('maze', n, 30)),
    shop: () => shop(n, next('shop', n, 10)),
    habitat: () => habitat(n, next('habitat', n, 48)),
    pairs,
    sentence: () => {
      const chunks = [
        '我|想|喝水',
        '请|打开|书本',
        '请|拿出|铅笔',
        '我|住在|槟城',
        '我|喜欢|看书',
        '我们|一起|玩吧',
        '请|跟我|读',
        '我|今天|很开心',
      ][n].split('|')
      sequence(
        'Build a sentence',
        speakButton(chunks.join('')),
        chunks,
        'Sentence order',
        chunks.join(''),
        next('sentence', n, 8),
      )
    },
    custom: () => {
      if (!p.words.length)
        return study(
          'School words',
          '<p>Add school words in Parents → Learning settings.</p>' +
            go('home', 'Home', 'soft'),
        )
      let w = p.words[n % p.words.length]
      sequence(
        'School words',
        speakButton(
          w,
          /[\u4e00-\u9fff]/.test(w)
            ? 'zh-CN'
            : p.lang === 1
              ? 'ms-MY'
              : 'en-GB',
        ),
        Array.from(w),
        'Spelling',
        w,
        next('custom', n, p.words.length),
      )
    },
  }
  try {
    await (Object.hasOwn(routes, route) ? routes[route] : home)()
  } catch (err) {
    console.error(err)
    page.innerHTML = panel(
      'Unable to open this activity.' + go('home', 'Home', 'solid'),
    )
  }
  window.scrollTo(0, 0)
  page.focus({ preventScroll: true })
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-do]')
  if (!b || b.disabled || !p) return
  const [action, x] = b.dataset.do.split(':'),
    n = Number(x)
  switch (action) {
    case 'go':
      nav(x)
      break
    case 'close':
      sheet.close()
      break
    case 'parents':
      parentGate()
      break
    case 'profiles':
      selectProfile()
      break
    case 'profile':
      p = data.profiles.find((q) => q.id === x)
      data.selected = p.id
      restoreClassic()
      save(false)
      gate = false
      nav('home')
      break
    case 'newday':
      p.day = Math.min(179, p.day + 1)
      save()
      home()
      break
    case 'pick':
      p.day = n
      save()
      nav('home')
      break
    case 'lang':
      p.lang = (p.lang + 1) % 3
      save()
      render()
      break
    case 'intro':
      say(
        tr(
          'Tap the yellow button to start.',
          'Tekan butang kuning untuk mula.',
          '请按黄色的按钮。',
        ),
        ['en-GB', 'ms-MY', 'zh-CN'][p.lang],
      )
      break
    case 'say':
      say(b.dataset.text, b.dataset.lang)
      break
    case 'slowsay':
      say(b.dataset.text, 'zh-CN', true)
      break
    case 'meaning':
      b.textContent = b.dataset.text
      break
    case 'stop':
      stopAudio()
      break
    case 'word':
      showWord(n)
      break
    case 'learn':
      record('Mandarin practice', dict()[n][0])
      sheet.close()
      break
    case 'favourite':
      p.favourites = p.favourites.includes(n)
        ? p.favourites.filter((i) => i !== n)
        : [...p.favourites, n]
      save()
      showWord(n)
      break
    case 'py':
      p.hidePinyin = !p.hidePinyin
      save()
      dictionary(route === 'help')
      break
    case 'continue': {
      let cb = after
      after = null
      b.disabled = true
      stopAudio()
      await cb?.()
      break
    }
    case 'leave':
      nav('home')
      break
    case 'observe':
      record('Mandarin speaking', original, 'observation', !n, !!n, original, {
        response: b.textContent,
      })
      after()
      break
    case 'hear':
      playPrompt()
      break
    case 'slow':
      playPrompt(true)
      break
    case 'hint':
      revealed = true
      $('#question-hint').hidden = false
      break
    case 'answer':
      answer(b)
      break
    case 'tonequiz':
      toneQuiz()
      break
    case 'print':
      window.print()
      break
    case 'lock':
      gate = false
      nav('home')
      break
    case 'period':
      endDate = today()
      startDate = n === 3 ? '2020-01-01' : shift(today(), -[0, 6, 29][n])
      parent()
      break
    case 'range':
      if ($('#from').value && $('#to').value >= $('#from').value) {
        startDate = $('#from').value
        endDate = $('#to').value
        parent()
      }
      break
    case 'settings':
      p.name = $('#nickname').value.trim() || p.name
      p.face = $('#face').value
      p.minutes = +$('#minutes').value
      p.goal = +$('#goal').value
      p.need = +$('#need').value
      p.words = $('#words')
        .value.split('\n')
        .map((w) => w.trim().slice(0, 40))
        .filter(Boolean)
      skills.forEach((k, i) => {
        const v = levels.indexOf($('#lvl' + i).value)
        if (k === 'Maths' && v !== (p.levels[k] ?? -1)) delete p.numbers
        if (v < 0) delete p.levels[k]
        else p.levels[k] = v
      })
      save()
      head()
      parent()
      notify('Settings saved')
      break
    case 'newprofile':
      if (!$('#newName').value.trim()) return notify('Enter a nickname')
      p = fresh($('#newName').value.trim(), '🐰')
      data.profiles.push(p)
      data.selected = p.id
      save()
      nav('home')
      break
    case 'backup':
      collectClassic()
      download('learning-backup-' + today() + '.json', JSON.stringify(data))
      break
    case 'csv':
      csv()
      break
    case 'migrate':
      modal(
        'Import original saves?',
        `<p>Copy historical activity into ${esc(p.name)}’s profile. The original saves will remain. Repeating the import replaces matching history only.</p>${button('migrateConfirm', 'Copy history', 'solid')}`,
      )
      break
    case 'migrateConfirm':
      if (gate) {
        p.old = { ...p.old, ...legacy(localStorage) }
        restoreClassic()
        save()
        sheet.close()
        parent()
        notify('Imported original progress')
      }
      break
    case 'remove':
      modal(
        'Delete ' + esc(p.name) + '?',
        button('backup', 'Back up first', 'outline') +
          button('delete', 'Confirm deletion everywhere on next sync', 'warn'),
      )
      break
    case 'delete':
      if (gate && data.profiles.length > 1) {
        for (const k of Object.keys(localStorage))
          if (k.startsWith('aw-classic:' + p.id + ':'))
            localStorage.removeItem(k)
        data.deleted.push(p.id)
        data.profiles = data.profiles.filter((q) => q !== p)
        p = data.profiles[0]
        data.selected = p.id
        save()
        nav('home')
      }
      break
    case 'repair':
      notify('Checking offline files…')
      printReady(true).catch(() => notify('Retry when online.'))
      break
    case 'sync': {
      const url = $('#server').value,
        key = $('#key').value
      try {
        const u = new URL(url)
        if (
          (u.protocol !== 'https:' && u.hostname !== 'localhost') ||
          u.username ||
          u.password ||
          key.length < 32
        )
          throw Error()
        connection = { url: u.href, key }
        $('#key').value = ''
        await syncNow()
      } catch {
        notify('Use HTTPS and a private key of 32+ characters.')
      }
      break
    }
    case 'disconnect':
      connection = null
      $('#syncStatus').textContent = 'This device only'
      break
  }
})
document.addEventListener('change', (e) => {
  if (gate && e.target.hasAttribute('data-check')) {
    p.checks ??= {}
    p.checks[e.target.dataset.check] = e.target.checked
    save()
  }
})
sheet.addEventListener('close', stopAudio)
window.addEventListener('online', () => {
  syncNow()
  printReady().catch(() => {})
})
window.addEventListener('hashchange', () => {
  if (p) render()
})
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    collectClassic()
    save()
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopAudio()
    if (gate) {
      gate = false
      nav('home')
    }
  } else syncNow()
})
async function start() {
  bank = await json('bank')
  await Promise.all(
    ['class', 'words'].map(async (k) => {
      try {
        const idx = await json('media/' + k)
        const bytes = fetch('world/media/' + k + '.bin').then((r) => {
          if (!r.ok) throw Error()
          return r.arrayBuffer()
        })
        bytes.catch(() => {})
        packs[k] = { idx, bytes }
      } catch {}
    }),
  )
  try {
    data = await read()
  } catch {
    data = blank()
    storeOK = false
  }
  p = data.profiles.find((x) => x.id === data.selected)
  collectClassic()
  restoreClassic()
  save(false)
  await render()
  printReady().catch(() => {
    if ($('#ready')) $('#ready').textContent = 'Online · offline setup pending'
  })
}
start().catch((err) => {
  console.error(err)
  page.innerHTML =
    '<h2>Connect to finish setup</h2><p>Open the site online once and reload.</p>'
})

function stretch(n, next) {
  const a = (n % 5) + 2,
    b = (n % 3) + 1
  const questions = [
    {
      title: 'What fraction is blue?',
      prompt:
        '<div class="focus">' +
        ('🟦'.repeat(b) + '⬜'.repeat(4 - b)) +
        '</div>',
      answer: ['', '¼', '½', '¾'][b],
      wrong: ['¼', '½', '¾'].filter((_, i) => i !== b - 1),
      help: b + ' out of 4. Two quarters equal one half.',
    },
    {
      title: 'How many more apples than pears?',
      prompt:
        '<div style="font-size:1.6rem;text-align:left">' +
        '🍎'.repeat(a + b) +
        '<br>' +
        '🍐'.repeat(a) +
        '</div>',
      answer: b,
      wrong: [b + 1, b + 2],
      help: 'Pair up the fruit. Count apples with no partner.',
    },
    {
      title: 'Share equally between two friends',
      prompt:
        '<p>How many stickers each?</p><div class="focus">' +
        '⭐'.repeat(a * 2) +
        '</div>',
      answer: a,
      wrong: [a + 1, a - 1],
      help: 'Make two equal groups.',
    },
    {
      title: 'A two-step puzzle',
      prompt: `<p>You have RM${a + 7}. You spend RM${a} on lunch and RM${b} on juice. What is left?</p>`,
      answer: 7 - b,
      wrong: [7, 8 - b, 9 - b].filter((v, i, arr) => arr.indexOf(v) === i),
      help: 'Take away the lunch price first, then the juice.',
    },
    {
      title: 'What comes next?',
      prompt: `<div class="focus">${a}, ${a + b}, ${a + 2 * b}, ?</div>`,
      answer: a + 3 * b,
      wrong: [a + 3 * b - 1, a + 3 * b + 1],
      help: 'Add ' + b + ' each time.',
    },
  ]
  const q = questions[Math.floor(n / 3) % questions.length]
  ask(
    {
      ...q,
      skill: 'Maths reasoning',
      item: q.title,
      variant: String(n),
      review: [n],
    },
    next,
  )
}
function review() {
  const rows = reviews()
    .filter(
      (e) =>
        e.skill.startsWith('Mandarin listening') ||
        e.skill === 'Hanzi recognition' ||
        validProblem(e.mathProblem) ||
        e.review ||
        e.skill === 'Geography' ||
        e.skill.endsWith('blending'),
    )
    .slice(0, 8)
  page.innerHTML =
    title('Review together', 'explore') +
    (rows.length
      ? grid(
          rows
            .map((e, i) =>
              button(
                'retry',
                `<span>${esc(e.skill)}<small class="sub">${esc(e.item)} · ${e.hint ? 'With help' : e.ok ? 'Time to review' : 'Try again'}</small></span>`,
                'item',
                `data-retry="${i}"`,
              ),
            )
            .join(''),
        )
      : panel(
          '<p>All caught up! Try a new activity.</p>' +
            go('explore', 'Explore', 'solid'),
        ))
  page.querySelectorAll('[data-retry]').forEach(
    (b) =>
      (b.onclick = () => {
        let e = rows[Number(b.dataset.retry)],
          next = () => nav('review')
        if (validProblem(e.mathProblem))
          return openNumbers(false, e.mathProblem)
        if (e.skill === 'Mandarin listening')
          return teacher(
            bank.phrases.findIndex((v) => v[0] === e.item),
            next,
          )
        if (e.skill === 'Hanzi recognition')
          return recognize(
            bank.words.find((v) => v[0] === e.item),
            next,
          )
        if (e.skill === 'Geography')
          return flagQuiz(
            bank.geo.findIndex((v) => v[1] === e.item),
            next,
          )
        if (e.skill === 'Maths reasoning') return stretch(e.review[0], next)
        if (e.skill.endsWith('blending')) {
          let parts = blends
            .flat()
            .find((x) => x.replaceAll('-', '') === e.item)
          if (parts)
            return sequence(
              'Build the word',
              speakButton(
                e.item,
                e.skill === 'BM blending' ? 'ms-MY' : 'en-GB',
              ),
              parts.includes('-') ? parts.split('-') : [...parts],
              e.skill,
              e.item,
              next,
            )
        }
        if (e.review) math(e.review[0], e.review[1], next, e.review[2])
      }),
  )
}
