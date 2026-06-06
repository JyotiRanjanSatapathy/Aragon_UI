import { describe, expect, it } from 'vitest'
import { validateFile, isHeic, MAX_FILE_SIZE } from './validation'

function makeFile(name: string, type: string, size = 1024): File {
  const file = new File([new Uint8Array(1)], name, { type })
  Object.defineProperty(file, 'size', { value: size })
  return file
}

describe('validateFile', () => {
  it('accepts a valid JPEG', () => {
    expect(validateFile(makeFile('a.jpg', 'image/jpeg'))).toEqual({ ok: true, reason: null })
  })

  it('accepts a PNG', () => {
    expect(validateFile(makeFile('a.png', 'image/png')).ok).toBe(true)
  })

  it('accepts a HEIC by extension even with empty mime', () => {
    expect(validateFile(makeFile('a.heic', '')).ok).toBe(true)
  })

  it('rejects an unsupported format', () => {
    const result = validateFile(makeFile('a.gif', 'image/gif'))
    expect(result.ok).toBe(false)
    expect(result.reason).toMatch(/Unsupported format/)
  })

  it('rejects a file over the size limit', () => {
    const result = validateFile(makeFile('big.jpg', 'image/jpeg', MAX_FILE_SIZE + 1))
    expect(result.ok).toBe(false)
    expect(result.reason).toMatch(/size limit/)
  })
})

describe('isHeic', () => {
  it('detects heic by mime', () => {
    expect(isHeic(makeFile('x.heic', 'image/heic'))).toBe(true)
  })

  it('returns false for jpeg', () => {
    expect(isHeic(makeFile('x.jpg', 'image/jpeg'))).toBe(false)
  })
})
