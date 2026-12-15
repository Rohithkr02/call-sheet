import { describe, it, expect } from 'vitest'
import { parseTime, formatTime, normalizeTime } from '../lib/sort'

describe('parseTime', () => {
  it('reads common call-sheet formats as minutes since midnight', () => {
    expect(parseTime('8am')).toBe(8 * 60)
    expect(parseTime('8 AM')).toBe(8 * 60)
    expect(parseTime('8:30 AM')).toBe(8 * 60 + 30)
    expect(parseTime('8.30pm')).toBe(20 * 60 + 30)
    expect(parseTime('8:30 p.m.')).toBe(20 * 60 + 30)
    expect(parseTime('14:00')).toBe(14 * 60)
    expect(parseTime('06:05')).toBe(6 * 60 + 5)
  })

  it('handles noon and midnight', () => {
    expect(parseTime('12 PM')).toBe(12 * 60)
    expect(parseTime('12:15 am')).toBe(15)
  })

  it('rejects things that are not times', () => {
    for (const bad of ['', 'soon', '25:00', '8:75', '13pm', '0am', '8:3', null, undefined]) {
      expect(parseTime(bad)).toBeNull()
    }
  })
})

describe('formatTime / normalizeTime', () => {
  it('shows 12-hour time', () => {
    expect(formatTime(0)).toBe('12:00 AM')
    expect(formatTime(510)).toBe('8:30 AM')
    expect(formatTime(12 * 60)).toBe('12:00 PM')
    expect(formatTime(17 * 60 + 15)).toBe('5:15 PM')
  })

  it('tidies valid input and leaves invalid input for validation', () => {
    expect(normalizeTime('6.30am')).toBe('6:30 AM')
    expect(normalizeTime('14:00')).toBe('2:00 PM')
    expect(normalizeTime('later')).toBe('later')
  })
})
