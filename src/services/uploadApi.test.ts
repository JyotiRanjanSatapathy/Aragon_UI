import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { uploadImage, getImage, pollImageStatus, deleteImage } from './uploadApi'

beforeEach(() => {
  vi.restoreAllMocks()
})
afterEach(() => {
  vi.restoreAllMocks()
})

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: async () => body,
  } as Response
}

function makeFile(): File {
  return new File([new Uint8Array(1)], 'a.jpg', { type: 'image/jpeg' })
}

describe('uploadImage', () => {
  it('posts the file and returns the created id', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(jsonResponse({ id: 'abc', status: 'pending', message: 'ok' }, true, 202))

    const result = await uploadImage(makeFile())

    expect(result.id).toBe('abc')
    expect(fetchMock).toHaveBeenCalledOnce()
    const [, init] = fetchMock.mock.calls[0]
    expect(init?.method).toBe('POST')
    expect(init?.body).toBeInstanceOf(FormData)
  })

  it('throws with the backend message on error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ message: 'Only JPG, PNG, and HEIC are supported' }, false, 400),
    )

    await expect(uploadImage(makeFile())).rejects.toThrow('Only JPG, PNG, and HEIC are supported')
  })
})

describe('getImage', () => {
  it('returns the image asset', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ id: 'x', status: 'accepted', rejectionReasons: [], errorMessage: null }),
    )

    const image = await getImage('x')
    expect(image.status).toBe('accepted')
  })
})

describe('deleteImage', () => {
  it('issues a DELETE request and resolves on 204', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue({ ok: true, status: 204 } as Response)

    await expect(deleteImage('abc')).resolves.toBeUndefined()
    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toMatch(/\/images\/abc$/)
    expect(init?.method).toBe('DELETE')
  })

  it('treats 404 as success (already gone)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 404 } as Response)
    await expect(deleteImage('missing')).resolves.toBeUndefined()
  })

  it('throws on other errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 500 } as Response)
    await expect(deleteImage('x')).rejects.toThrow(/Could not delete image \(500\)/)
  })
})

describe('pollImageStatus', () => {
  it('resolves ok when accepted', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ id: 'x', status: 'accepted', rejectionReasons: [], errorMessage: null }),
    )

    await expect(pollImageStatus('x', { intervalMs: 1 })).resolves.toEqual({ ok: true })
  })

  it('resolves with a mapped reason when rejected', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        id: 'x',
        status: 'rejected',
        rejectionReasons: ['resolution_too_small'],
        errorMessage: null,
      }),
    )

    const result = await pollImageStatus('x', { intervalMs: 1 })
    expect(result.ok).toBe(false)
    expect(result.reason).toBe('Image resolution is too low.')
  })

  it('keeps polling while pending, then resolves', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        jsonResponse({ id: 'x', status: 'pending', rejectionReasons: [], errorMessage: null }),
      )
      .mockResolvedValueOnce(
        jsonResponse({ id: 'x', status: 'processing', rejectionReasons: [], errorMessage: null }),
      )
      .mockResolvedValueOnce(
        jsonResponse({ id: 'x', status: 'accepted', rejectionReasons: [], errorMessage: null }),
      )

    const result = await pollImageStatus('x', { intervalMs: 1 })
    expect(result.ok).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('times out when never terminal', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ id: 'x', status: 'pending', rejectionReasons: [], errorMessage: null }),
    )

    const result = await pollImageStatus('x', { intervalMs: 1, timeoutMs: 5 })
    expect(result.ok).toBe(false)
    expect(result.reason).toMatch(/timed out/)
  })
})
