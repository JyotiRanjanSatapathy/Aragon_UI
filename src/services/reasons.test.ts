import { describe, expect, it } from 'vitest'
import { reasonsToMessage } from './reasons'

describe('reasonsToMessage', () => {
  it('maps a known code to friendly copy', () => {
    expect(reasonsToMessage(['resolution_too_small'])).toBe('Image resolution is too low.')
  })

  it('joins multiple codes', () => {
    const msg = reasonsToMessage(['image_too_blurry', 'face_too_small'])
    expect(msg).toContain('blurry')
    expect(msg).toContain('face')
  })

  it('falls back for unknown codes', () => {
    expect(reasonsToMessage(['some_new_code'])).toBe('some new code')
  })

  it('handles empty input', () => {
    expect(reasonsToMessage([])).toBe('Image was rejected.')
    expect(reasonsToMessage(null)).toBe('Image was rejected.')
  })
})
