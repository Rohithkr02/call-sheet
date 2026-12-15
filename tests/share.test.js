import { describe, it, expect } from 'vitest'
import { encodeSheet, decodeSheet, buildShareUrl, readDataFromHash } from '../lib/share'
import { sampleDay } from '../lib/sampleDay'

describe('share links', () => {
  it('round-trips a full sheet, including Malayalam text', () => {
    const sheet = sampleDay()
    sheet.shootDay.notes = 'ഇന്നത്തെ ഷൂട്ട് — rain cover ready'
    expect(decodeSheet(encodeSheet(sheet))).toEqual(sheet)
  })

  it('produces a URL-safe link that can be read back from the hash', () => {
    const sheet = sampleDay()
    const url = buildShareUrl(sheet, 'https://example.com')
    expect(url.startsWith('https://example.com/sheet#data=')).toBe(true)
    expect(url).not.toMatch(/[\s"<>]/)
    const hash = url.slice(url.indexOf('#'))
    expect(decodeSheet(readDataFromHash(hash))).toEqual(sheet)
  })

  it('returns null for broken links instead of throwing', () => {
    expect(decodeSheet('')).toBeNull()
    expect(decodeSheet('not-a-real-link')).toBeNull()
    expect(readDataFromHash('#other=1')).toBeNull()
  })
})
