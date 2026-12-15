import { describe, it, expect } from 'vitest'
import { parseScenes, parseSceneLine } from '../lib/parseScenes'

describe('parseSceneLine', () => {
  it('reads the "Sc 12 - description - time" style', () => {
    expect(parseSceneLine('Sc 12 - Hero meets Meera at the ferry - 8:30am')).toEqual({
      number: '12',
      description: 'Hero meets Meera at the ferry',
      time: '8:30 AM',
    })
  })

  it('reads the comma style with 24-hour time', () => {
    expect(parseSceneLine('12, ferry scene, 14:00')).toEqual({ number: '12', description: 'ferry scene', time: '2:00 PM' })
  })

  it('handles scene letters, colons, pipes and spaced am/pm', () => {
    expect(parseSceneLine('Scene 15a: Tea shop argument | 10 AM')).toEqual({
      number: '15A',
      description: 'Tea shop argument',
      time: '10:00 AM',
    })
    expect(parseSceneLine('#7. Rooftop at dusk 5.15 pm')).toEqual({ number: '7', description: 'Rooftop at dusk', time: '5:15 PM' })
  })

  it('returns null when a part is missing or the time is impossible', () => {
    expect(parseSceneLine('Hero meets Meera at 8:30am')).toBeNull() // no scene number
    expect(parseSceneLine('Sc 12 - ferry scene')).toBeNull() // no time
    expect(parseSceneLine('Sc 12 - 8:30am')).toBeNull() // no description
    expect(parseSceneLine('Sc 12 - ferry - 25:00')).toBeNull() // not a real time
    expect(parseSceneLine('8:30am Sc 12 ferry')).toBeNull() // time is not a scene number
  })
})

describe('parseScenes', () => {
  it('keeps lines it cannot read instead of dropping them, and skips blanks', () => {
    const result = parseScenes('Sc 12 - Ferry - 8:30am\n\n  \nlunch break\n14, Beach, 2pm')
    expect(result.scenes.map((s) => s.number)).toEqual(['12', '14'])
    expect(result.unparsed).toEqual(['lunch break'])
  })
})
