import { diagram } from './diagrams.js'
import {
  prayers,
  prayerPath,
  washing,
  verses,
  surahNames,
} from './recitations.js'

const source = `<small class="source">Teks al-Quran © <a href="https://tanzil.net" target="_blank" rel="noreferrer">Tanzil Project</a> · Uthmani Minimal 1.1 · <a href="world/NOTICES.txt">CC BY 3.0</a></small>`
const note =
  'Rumi hanya panduan sebutan. Belajar makhraj, tajwid dan gerakan bersama guru atau keluarga.'
const controls = () =>
  `<div class="reading-tools" aria-label="Paparan bacaan">${[
    ['arab', 'Arab'],
    ['rumi', 'Rumi'],
    ['meaning', 'Maksud'],
  ]
    .map(
      ([key, label]) =>
        `<button class="chip" data-read="${key}" aria-pressed="true">${label}</button>`,
    )
    .join('')}</div>`
const readings = (lines) =>
  `<div class="readings">${lines.map(([ar, latin, ms], i) => `<div class="reading">${lines.length > 1 ? `<span class="line-index">${i + 1}</span>` : ''}<p class="arabic" lang="ar" dir="rtl">${ar}</p><p class="rumi">${latin}</p><p class="meaning">${ms}</p></div>`).join('')}</div>`
function display(page, hidden) {
  function apply() {
    page.querySelectorAll('[data-read]').forEach((b) => {
      const key = b.dataset.read
      b.setAttribute('aria-pressed', !hidden.has(key))
      page
        .querySelectorAll('.readings .' + (key === 'arab' ? 'arabic' : key))
        .forEach((p) => (p.hidden = hidden.has(key)))
    })
  }
  page.querySelectorAll('[data-read]').forEach(
    (b) =>
      (b.onclick = () => {
        const key = b.dataset.read
        if (hidden.has(key)) hidden.delete(key)
        else {
          if (hidden.size === 2) hidden.clear()
          hidden.add(key)
        }
        apply()
      }),
  )
  apply()
}
export function faithMenu({
  page,
  title,
  icon,
  grid,
  item,
  sub,
  bank,
  colors,
  go,
}) {
  const card = (path, key, label, desc) =>
    go(
      'guide/' + path,
      diagram(key, label) +
        `<span><strong>${label}</strong><small>${desc}</small></span>${icon('chevron-right')}`,
      'faith-card',
    )
  page.innerHTML =
    title('Solat & wuduk') +
    `<section lang="ms" class="ibadah"><div class="faith-cards">${card('wudu', 'hands', 'Wuduk', '11 langkah · 6 rukun')}${card('solat', 'takbir', 'Solat fardu', '5 waktu · ikut rakaat')}</div>
 <div class="gap">${item('pictures', 'puzzle', 'Cari gambar', 'Padankan gambar wuduk dan solat', 'butter')}</div>
 ${sub('Surah pendek')}<p class="sub">Arab · Rumi · Maksud ringkas</p>
 ${grid(bank.chapters.map(([id, , ar, lines], i) => item('quran/' + i, 'book-open', surahNames[id], `<span lang="ar" dir="rtl">${ar}</span> · ${lines.length} ayat`, colors[i % 5])).join(''))}
 <div class="row gap"><a class="btn outline" href="alif-ba-ta.html">Alif Ba Ta</a><a class="btn outline" href="surah-doa.html">Doa harian</a></div>
 <p class="sub gap">${note}</p>${source}
 <details><summary>Rujukan untuk keluarga</summary><p><a href="https://emuallaf.islam.gov.my/papar_maklumat.php?ID=23">JAKIM · Solat</a> · <a href="https://emusykil.muftiselangor.gov.my/index.php/site/jawapan?id=5741">Mufti Selangor · Niat wuduk</a> · <a href="https://akuislam.com/blog/ibadah/bacaan-dalam-solat/">Bacaan solat</a> · <a href="https://akuislam.com/blog/ibadah/cara-ambil-wudhu/">Panduan wuduk</a></p></details></section>`
}

export function guideLesson(
  { page, title, bank, icon, button, record, save, profile, daily },
  which,
  next,
) {
  const p = profile()
  const wash = which === 'wudu',
    hidden = new Set()
  const state =
    p.guides && typeof p.guides === 'object' && !Array.isArray(p.guides)
      ? p.guides
      : {}
  let index =
      Number.isInteger(state.prayer) && prayers[state.prayer]
        ? state.prayer
        : 0,
    pos,
    list,
    key
  function select(i) {
    index = i
    key = wash ? 'wudu' : 'prayer' + i
    list = wash ? washing : prayerPath(i, bank.chapters)
    pos = Number.isInteger(state[key]) && list[state[key]] ? state[key] : 0
  }
  select(index)
  function remember() {
    state[key] = pos
    state.prayer = index
    profile().guides = state
    save()
  }
  function move(n) {
    if (n === list.length) {
      pos = 0
      remember()
      record(
        'Bimbingan keluarga',
        wash ? 'Wuduk' : 'Solat ' + prayers[index][0],
        'observation',
      )
      next()
    } else {
      pos = n
      remember()
      draw()
      page.querySelector('.step-position').scrollIntoView({ block: 'start' })
    }
  }
  function draw() {
    const s = list[pos]
    const tabs = wash
      ? ''
      : `<div class="prayer-tabs">${prayers.map(([name, total], i) => `<button data-prayer="${i}" aria-pressed="${i === index}" class="outline">${name}<small>${total} rakaat</small></button>`).join('')}</div>`
    const steps = `<select aria-label="Pilih langkah" id="step-select">${list.map((x, i) => `<option value="${i}" ${i === pos ? 'selected' : ''}>${i + 1}. ${x.r ? 'R' + x.r + ' · ' : ''}${x.title}</option>`).join('')}</select>`
    const tag = wash
      ? 'Langkah wuduk'
      : prayers[index][0] + ' · Rakaat ' + s.r + ' / ' + prayers[index][1]
    const info = wash
      ? 'Satu basuhan yang sempurna memadai. Sunat mengulangi basuhan hingga tiga kali. Tiada bacaan wajib bagi setiap anggota.'
      : 'Ikut turutan dengan tenang. Sunat menyebut takbir (اللَّهُ أَكْبَرُ · Allāhu akbar) ketika berpindah gerakan, kecuali ketika bangun daripada rukuk.'
    page.innerHTML =
      title(
        wash ? 'Wuduk' : 'Solat fardu',
        daily ? 'home' : 'faith',
        button('firststep', icon('rotate-ccw') + ' Mula semula', 'chip'),
      ) +
      `<section lang="ms" class="ibadah">${tabs}<div class="step-position"><strong>${tag}</strong>${steps}<span>${pos + 1} / ${list.length}</span></div>
 <div class="step-bar"><span style="width:${(100 * (pos + 1)) / list.length}%"></span></div>
 <article class="step-card panel"><div class="pose">${diagram(s.art, s.title)}</div>
 <div class="step-main"><span class="rule ${s.tag.startsWith('Rukun') ? 'required' : ''}">${s.tag}</span><h2>${s.title}</h2><p>${s.action}</p>
 ${s.lines.length ? `<div class="reading-header">${controls()}${s.caption ? `<small>${s.caption}</small>` : ''}</div>${readings(s.lines)}` : ''}</div></article>
 <div class="step-controls">${button('prevstep', icon('arrow-left') + ' Kembali', 'outline', pos ? '' : 'disabled')}${button('nextstep', (pos === list.length - 1 ? 'Selesai' : 'Seterusnya') + icon('arrow-right'), 'solid')}</div>
 <small class="source">${info} ${note}</small>${wash ? '' : source}</section>`
    display(page, hidden)
    page.querySelectorAll('[data-prayer]').forEach(
      (b) =>
        (b.onclick = () => {
          select(+b.dataset.prayer)
          remember()
          draw()
        }),
    )
    page.querySelector('#step-select').onchange = (e) => move(+e.target.value)
    page.querySelector('[data-do=prevstep]').onclick = () => move(pos - 1)
    page.querySelector('[data-do=nextstep]').onclick = () => move(pos + 1)
    page.querySelector('[data-do=firststep]').onclick = () => move(0)
  }
  draw()
}

export function surahReader(
  { page, bank, title, record, button, icon, nav, localAudio },
  n,
) {
  const chapter = bank.chapters[n] || bank.chapters[0]
  const [id, , ar] = chapter,
    name = surahNames[id],
    lines = verses(chapter),
    hidden = new Set()
  let v = 0,
    full = false
  function draw() {
    page.innerHTML =
      title(
        name,
        'faith',
        button('allayah', full ? 'Satu ayat' : 'Semua ayat', 'chip'),
      ) +
      `<section lang="ms" class="ibadah surah"><article class="panel">
 <div class="between"><h2 lang="ar" dir="rtl">${ar}</h2><strong>${full ? lines.length + ' ayat' : 'Ayat ' + (v + 1) + ' / ' + lines.length}</strong>${controls()}</div>
 ${readings(full ? lines : [lines[v]])}
 </article><div class="step-controls">${full ? '' : button('prevayah', icon('arrow-left') + ' Kembali', 'outline', v ? '' : 'disabled')}${button('nextayah', (full || v === lines.length - 1 ? 'Selesai' : 'Seterusnya') + icon('arrow-right'), 'solid')}</div>
 <div class="panel stack"><small>${note} Pilih rakaman qari daripada peranti ini untuk dimainkan berulang kali.</small>
 <label class="btn outline">${icon('headphones')} Pilih audio ${full ? 'surah' : 'ayat ' + (v + 1)}<input id="localAudio" type="file" accept="audio/*" hidden></label><audio id="recite" controls loop hidden style="width:100%"></audio></div>${source}</section>`
    display(page, hidden)
    localAudio()
    page.querySelector('[data-do=allayah]').onclick = () => {
      full = !full
      draw()
    }
    if (!full)
      page.querySelector('[data-do=prevayah]').onclick = () => {
        if (v > 0) {
          v--
          draw()
        }
      }
    page.querySelector('[data-do=nextayah]').onclick = () => {
      if (full || ++v === lines.length) {
        record('Bacaan keluarga', name, 'observation')
        nav('faith')
      } else draw()
    }
    window.scrollTo(0, 0)
  }
  draw()
}

// Picture recognition is family practice. It never grades worship or recitation.
export function matchPictures({
  page,
  title,
  bank,
  button,
  nav,
  shuffle,
  record,
}) {
  const poses = prayerPath(0, bank.chapters)
  const sets = [
    washing.filter((s) =>
      ['hands', 'mouth', 'nose', 'face', 'arm', 'head', 'ear', 'foot'].includes(
        s.art,
      ),
    ),
    ['takbir', 'bow', 'prostrate', 'sit', 'dua', 'tahiyat'].map((key) =>
      poses.find((s) => s.art === key),
    ),
  ]
  const order = shuffle(
    sets.flatMap((group, i) =>
      shuffle(group)
        .slice(0, 3)
        .map((step) => ({ step, i })),
    ),
  )
  let pos = 0
  function round() {
    const { step, i } = order[pos]
    const options = shuffle([
      step,
      ...shuffle(sets[i].filter((x) => x !== step)).slice(0, 2),
    ])
    page.innerHTML =
      title('Cari gambar', 'faith') +
      `<section class="ibadah panel stack" lang="ms">
 <div class="between"><strong>${i ? 'Solat' : 'Wuduk'}</strong><span>${pos + 1} / ${order.length}</span></div>
 <h2>${step.title}</h2>
 <p>Pilih gambar yang betul.</p>
 <div class="picture-choices">${options.map((s, j) => `<button class="outline" data-picture="${j}">${diagram(s.art, s.title)}</button>`).join('')}</div>
 <div role="status" class="picture-tip"></div><div class="row" id="picture-next"></div></section>`
    const buttons = page.querySelectorAll('[data-picture]')
    buttons.forEach(
      (b, j) =>
        (b.onclick = () => {
          const tip = page.querySelector('.picture-tip')
          if (options[j] !== step) {
            b.disabled = true
            tip.textContent = options[j].title + ' · Cuba lagi.'
            return
          }
          buttons.forEach((other) => {
            other.disabled = true
          })
          b.classList.add('match')
          tip.textContent = 'Betul! ' + step.action
          const last = pos === order.length - 1
          page.querySelector('#picture-next').innerHTML = button(
            'nextpicture',
            last ? 'Selesai' : 'Seterusnya',
            'solid',
          )
          page.querySelector('[data-do=nextpicture]').onclick = () => {
            if (last) {
              record('Bimbingan keluarga', 'Cari gambar', 'practice')
              nav('faith')
            } else {
              pos++
              round()
            }
          }
        }),
    )
    window.scrollTo(0, 0)
  }
  round()
}
