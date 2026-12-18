import { today, merge } from './course.js'
export const uid = () => crypto.randomUUID()
export const fresh = (name = 'Audelia', face = '🐼') => ({
  id: uid(),
  name,
  face,
  lang: 0,
  day: 0,
  minutes: 20,
  goal: 5,
  need: 4,
  levels: {},
  active: {},
  events: [],
  words: [],
  favourites: [],
  old: {},
  modified: Date.now(),
})
export const blank = () => {
  const p = fresh()
  return { version: 2, profiles: [p], selected: p.id, deleted: [] }
}
const safeName = (s) => typeof s === 'string' && s.trim() && s.length <= 40
export function validate(a) {
  if (
    a?.version !== 2 ||
    !Array.isArray(a.profiles) ||
    !a.profiles.length ||
    !Array.isArray(a.deleted) ||
    a.deleted.some((x) => !safeName(x)) ||
    !a.profiles.some((p) => p.id === a.selected) ||
    new Set(a.profiles.map((p) => p.id)).size !== a.profiles.length
  )
    throw Error('Invalid family backup')
  for (const p of a.profiles) {
    if (
      ![p.name, p.face, p.id].every(safeName) ||
      !/^[-\w]+$/.test(p.id) ||
      !Number.isInteger(p.day) ||
      p.day < 0 ||
      p.day >= 180 ||
      ![0, 1, 2].includes(p.lang) ||
      !Array.isArray(p.events) ||
      !Array.isArray(p.favourites) ||
      !Array.isArray(p.words) ||
      p.words.some((w) => typeof w !== 'string' || w.length > 80) ||
      ![5, 10, 20, 30].includes(p.minutes) ||
      ![3, 4, 5].includes(p.need) ||
      !p.old ||
      !p.levels ||
      !p.active
    )
      throw Error('Invalid profile')
    if (
      p.events.some(
        (e) =>
          !safeName(e.id) ||
          typeof e.skill !== 'string' ||
          !Number.isFinite(e.at) ||
          !/^\d{4}-\d\d-\d\d$/.test(e.date) ||
          typeof e.item !== 'string' ||
          !Number.isFinite(e.sec),
      )
    )
      throw Error('Invalid activity')
  }
  return a
}
export function combine(a, b) {
  validate(a)
  validate(b)
  const deleted = [...new Set([...a.deleted, ...b.deleted])]
  const profiles = []
  for (const p of [...a.profiles, ...b.profiles]) {
    if (deleted.includes(p.id)) continue
    const i = profiles.findIndex((x) => x.id === p.id)
    if (i < 0) {
      profiles.push(p)
      continue
    }
    const prev = profiles[i],
      latest = p.modified >= prev.modified ? p : prev
    profiles[i] = {
      ...latest,
      events: merge(prev.events, p.events),
      old: { ...prev.old, ...p.old },
    }
  }
  if (!profiles.length) profiles.push(fresh('Learner'))
  return {
    version: 2,
    deleted,
    profiles,
    selected: profiles.some((p) => p.id === a.selected)
      ? a.selected
      : profiles[0].id,
  }
}
export function legacy(storage) {
  const result = {}
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i)
    if (
      /^(audelia-mandarin-learned|audelia_math_v1|audelia_story_done|audelia_story_size|audelia-malay-stories-v1|audelia-surat-doa-v1|audeliaRobotStars|audelia_hijaiyah_stars|audelia-scene-100-v2-\d+)$/.test(
        k,
      )
    )
      try {
        result[k] = JSON.parse(storage.getItem(k))
      } catch {}
  }
  return result
}
let db
export async function read() {
  db = await new Promise((yes, no) => {
    const req = indexedDB.open('audelia-world-v2', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('family')
    req.onsuccess = () => yes(req.result)
    req.onerror = () => no(req.error)
  })
  return new Promise((yes, no) => {
    const req = db.transaction('family').objectStore('family').get('state')
    req.onsuccess = () => yes(req.result ? validate(req.result) : blank())
    req.onerror = () => no(req.error)
  })
}
export function persist(a) {
  return new Promise((yes, no) => {
    const tx = db.transaction('family', 'readwrite')
    tx.objectStore('family').put(a, 'state')
    tx.oncomplete = () => yes()
    tx.onabort = () => no(tx.error)
  })
}
export function logEntry(skill, item, kind, ok, hint, variant, sec, meta = {}) {
  const at = Date.now()
  return {
    id: uid(),
    skill,
    item,
    kind,
    ok,
    hint,
    variant,
    sec,
    at,
    date: today(at),
    version: 2,
    ...meta,
  }
}
