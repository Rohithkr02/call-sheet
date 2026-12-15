import { parseTime, formatTime } from './sort'

// Turns a pasted scene list into scenes. Plain rules, no AI:
//   "Sc 12 - Hero meets Meera at the ferry - 8:30am"
//   "12, ferry scene, 14:00"
//   "Scene 15A: Tea shop argument | 10 AM"
// Each line needs a scene number at the start and a time at the end.
// Anything else goes in `unparsed` so the user sees it rather than losing it.

// Optional "Sc"/"Scene"/"#", then a number with an optional letter (15A).
// It must not be followed by ":30" or ".30", so "8:30 ..." isn't scene 8.
const SCENE_NUMBER = /^(?:sc(?:ene)?\.?\s*)?#?\s*(\d{1,4}[a-z]?)\b(?![:.]\d)\s*/i

// A time needs minutes ("8:30", "14:00") or am/pm ("8am") so a stray
// number in the description isn't mistaken for one.
const TRAILING_TIME = /(?:^|[\s,|@–—-])(\d{1,2}[:.]\d{2}\s*(?:[ap]\.?m\.?)?|\d{1,2}\s*[ap]\.?m\.?)\s*$/i

const EDGE_SEPARATORS = /^[\s,|:@–—.)-]+|[\s,|:@–—-]+$/g

export function parseSceneLine(line) {
  const text = line.trim()

  const numberMatch = SCENE_NUMBER.exec(text)
  if (!numberMatch) return null
  const rest = text.slice(numberMatch[0].length)

  const timeMatch = TRAILING_TIME.exec(rest)
  if (!timeMatch) return null
  const minutes = parseTime(timeMatch[1])
  const description = rest.slice(0, timeMatch.index).replace(EDGE_SEPARATORS, '')
  // "25:00" looks like a time but isn't one.
  if (!description || minutes == null) return null

  return { number: numberMatch[1].toUpperCase(), description, time: formatTime(minutes) }
}

export function parseScenes(text) {
  const scenes = []
  const unparsed = []
  for (const line of String(text || '').split('\n')) {
    if (!line.trim()) continue
    const scene = parseSceneLine(line)
    if (scene) scenes.push(scene)
    else unparsed.push(line.trim())
  }
  return { scenes, unparsed }
}
