import { describe, it, expect } from 'vitest'
import { sortByTime, buildTimeline, findNextIndex } from '../lib/sort'

describe('sortByTime', () => {
  it('puts 9:00 before 10:00 (a plain string sort gets this wrong)', () => {
    const scenes = [{ time: '10:00' }, { time: '9:00' }, { time: '2:00 PM' }, { time: '8am' }]
    expect(sortByTime(scenes, 'time').map((s) => s.time)).toEqual(['8am', '9:00', '10:00', '2:00 PM'])
  })

  it('moves missing or invalid times to the end and does not mutate the input', () => {
    const items = [{ t: '' }, { t: '7:00' }, { t: 'tbc' }, { t: '6:00' }]
    const copy = [...items]
    expect(sortByTime(items, 't').map((i) => i.t)).toEqual(['6:00', '7:00', '', 'tbc'])
    expect(items).toEqual(copy)
  })
})

describe('buildTimeline', () => {
  const sheet = {
    shootDay: { generalCall: '6:00 AM' },
    scenes: [
      { id: 's1', number: '12', description: 'Ferry', time: '10:00 AM' },
      { id: 's2', number: '9', description: 'Cycle', time: '9:00 AM' },
    ],
    cast: [
      { id: 'c1', name: 'Devika', character: 'Meera', callTime: '9:00 AM' },
      { id: 'c2', name: 'Nikhil', character: 'Hari', callTime: 'tbc' },
    ],
  }

  it('merges general call, cast and scenes in time order, cast before scene on a tie', () => {
    expect(buildTimeline(sheet).map((i) => i.key)).toEqual(['general', 'cast-c1', 'scene-s2', 'scene-s1'])
  })

  it('finds the next upcoming item', () => {
    const timeline = buildTimeline(sheet)
    expect(findNextIndex(timeline, 8 * 60)).toBe(1)
    expect(findNextIndex(timeline, 9 * 60 + 1)).toBe(3)
    expect(findNextIndex(timeline, 23 * 60)).toBe(-1)
  })
})
