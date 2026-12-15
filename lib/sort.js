// Times are compared as minutes since midnight, never as strings:
// as text "10:00" sorts before "9:00", but 10 AM is later than 9 AM.

// "8am", "8:30 AM", "8.30 p.m.", "14:00" -> minutes since midnight.
// Returns null when the text is not a real time.
export function parseTime(input) {
  if (typeof input !== 'string') return null
  const text = input
    .trim()
    .toLowerCase()
    .replace(/([ap])\.?\s*m\.?$/, '$1m') // "a.m." / "a m" -> "am"

  const match = text.match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?$/)
  if (!match) return null

  let hours = Number(match[1])
  const minutes = match[2] ? Number(match[2]) : 0
  const meridiem = match[3]

  if (minutes > 59) return null
  if (meridiem) {
    if (hours < 1 || hours > 12) return null
    if (hours === 12) hours = 0 // 12 AM is midnight, 12 PM is noon
    if (meridiem === 'pm') hours += 12
  } else if (hours > 23) {
    return null
  }
  return hours * 60 + minutes
}

// 510 -> "8:30 AM". Crews read 12-hour time, so that's what we show.
export function formatTime(minutes) {
  if (minutes == null) return ''
  const h24 = Math.floor(minutes / 60)
  const mm = String(minutes % 60).padStart(2, '0')
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${mm} ${h24 < 12 ? 'AM' : 'PM'}`
}

// Tidies what the user typed ("6.30am" -> "6:30 AM"); leaves invalid text
// alone so the validation message can point at it.
export function normalizeTime(input) {
  const minutes = parseTime(input)
  return minutes == null ? input : formatTime(minutes)
}

// Items with a missing or broken time go last instead of breaking the order.
const sortKey = (time) => parseTime(time) ?? 24 * 60

export function sortByTime(items, timeKey) {
  return [...items].sort((a, b) => sortKey(a[timeKey]) - sortKey(b[timeKey]))
}

// When times tie, people need to arrive before the camera rolls:
// general call first, then cast calls, then scenes.
const KIND_ORDER = { general: 0, cast: 1, scene: 2 }

// Merges the general call, cast calls and scenes into one time-ordered list.
export function buildTimeline({ shootDay, scenes, cast }) {
  const items = []

  const general = parseTime(shootDay.generalCall)
  if (general != null) {
    items.push({ key: 'general', kind: 'general', minutes: general, title: 'General call', detail: 'Full unit on location' })
  }
  for (const person of cast) {
    const minutes = parseTime(person.callTime)
    if (minutes == null) continue
    items.push({ key: `cast-${person.id}`, kind: 'cast', minutes, title: person.name, detail: person.character ? `as ${person.character}` : '' })
  }
  for (const scene of scenes) {
    const minutes = parseTime(scene.time)
    if (minutes == null) continue
    items.push({ key: `scene-${scene.id}`, kind: 'scene', minutes, title: `Scene ${scene.number}`, detail: scene.description })
  }

  return items.sort((a, b) => a.minutes - b.minutes || KIND_ORDER[a.kind] - KIND_ORDER[b.kind])
}

// Index of the first item that hasn't happened yet, or -1 if the day is done.
export function findNextIndex(timeline, nowMinutes) {
  return timeline.findIndex((item) => item.minutes >= nowMinutes)
}
