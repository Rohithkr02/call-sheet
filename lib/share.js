import LZString from 'lz-string'
import { normalizeSheet } from './storage'

// The whole sheet travels inside the link, so no backend is needed.
// It goes after "#" because browsers never send the hash to the server:
// the data stays between the people sharing it.

export function encodeSheet(sheet) {
  // lz-string compresses the JSON and makes it URL-safe in one step.
  return LZString.compressToEncodedURIComponent(JSON.stringify(sheet))
}

// Returns null for a broken or truncated link instead of throwing, so the
// page can show a friendly message.
export function decodeSheet(encoded) {
  if (!encoded) return null
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded)
    if (!json) return null
    return normalizeSheet(JSON.parse(json))
  } catch {
    return null
  }
}

export function buildShareUrl(sheet, origin) {
  return `${origin}/sheet#data=${encodeSheet(sheet)}`
}

// "#data=abc" -> "abc"
export function readDataFromHash(hash) {
  const match = /[#&]data=([^&]+)/.exec(hash || '')
  return match ? match[1] : null
}
