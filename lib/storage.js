// The whole app shares ONE data model, defined here:
// {
//   shootDay: { title, date, location, generalCall, notes },
//   scenes:   [{ id, number, description, time }],
//   cast:     [{ id, name, character, callTime }]
// }

const STORAGE_KEY = 'shot-ready:sheet:v1'

export function emptySheet() {
  return {
    shootDay: { title: '', date: '', location: '', generalCall: '', notes: '' },
    scenes: [],
    cast: [],
  }
}

// Not crypto.randomUUID(): it only exists on HTTPS, and phones testing on
// the local network use plain HTTP.
export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

const str = (value) => (value == null ? '' : String(value))

// Data can come from old saves or from a share link someone edited by hand,
// so we rebuild it into the exact shape the UI expects.
export function normalizeSheet(raw) {
  const empty = emptySheet()
  if (!raw || typeof raw !== 'object') return empty

  const day = raw.shootDay || {}
  return {
    shootDay: {
      title: str(day.title),
      date: str(day.date),
      location: str(day.location),
      generalCall: str(day.generalCall),
      notes: str(day.notes),
    },
    scenes: (Array.isArray(raw.scenes) ? raw.scenes : []).map((s) => ({
      id: str(s.id) || newId(),
      number: str(s.number),
      description: str(s.description),
      time: str(s.time),
    })),
    cast: (Array.isArray(raw.cast) ? raw.cast : []).map((c) => ({
      id: str(c.id) || newId(),
      name: str(c.name),
      character: str(c.character),
      callTime: str(c.callTime),
    })),
  }
}

// Only call these from useEffect or event handlers: localStorage does not
// exist during the server render.
export function loadSheet() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return saved ? normalizeSheet(JSON.parse(saved)) : emptySheet()
  } catch {
    return emptySheet()
  }
}

export function saveSheet(sheet) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sheet))
  } catch {
    // Storage can be full or blocked (private mode). The app still works for
    // this session, so we don't interrupt the user.
  }
}

export function clearSheet() {
  window.localStorage.removeItem(STORAGE_KEY)
}
