import { reasonsToMessage } from './reasons'

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3000/api'

/** Terminal + transient statuses returned by the backend. */
export type ImageStatus = 'pending' | 'processing' | 'accepted' | 'rejected' | 'failed'

/** Subset of the backend `ImageAsset` the UI relies on. */
export interface ImageAsset {
  id: string
  status: ImageStatus
  rejectionReasons: string[]
  errorMessage: string | null
}

export interface UploadAccepted {
  id: string
  status: ImageStatus
  message: string
}

export interface UploadResponse {
  ok: boolean
  reason?: string
}

/** Uploads a single image. Returns the created image id (backend responds 202). */
export async function uploadImage(file: File): Promise<UploadAccepted> {
  const body = new FormData()
  body.append('image', file)

  const res = await fetch(`${API_URL}/images`, { method: 'POST', body })

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { message?: string } | null
    throw new Error(data?.message ?? `Upload failed (${res.status})`)
  }

  return (await res.json()) as UploadAccepted
}

/** Fetches the current state of an image by id. */
export async function getImage(id: string): Promise<ImageAsset> {
  const res = await fetch(`${API_URL}/images/${id}`)

  if (!res.ok) {
    throw new Error(`Could not fetch image (${res.status})`)
  }

  return (await res.json()) as ImageAsset
}

/** Deletes an image by id. Backend responds 204 on success. */
export async function deleteImage(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/images/${id}`, { method: 'DELETE' })

  if (!res.ok && res.status !== 404) {
    throw new Error(`Could not delete image (${res.status})`)
  }
}

const TERMINAL: ImageStatus[] = ['accepted', 'rejected', 'failed']

/**
 * Polls `GET /images/:id` until the image reaches a terminal status,
 * then resolves to a UI-friendly result.
 */
export async function pollImageStatus(
  id: string,
  { intervalMs = 1200, timeoutMs = 60_000 }: { intervalMs?: number; timeoutMs?: number } = {},
): Promise<UploadResponse> {
  const deadline = Date.now() + timeoutMs

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const image = await getImage(id)

    if (TERMINAL.includes(image.status)) {
      if (image.status === 'accepted') {
        return { ok: true }
      }
      if (image.status === 'rejected') {
        return { ok: false, reason: reasonsToMessage(image.rejectionReasons) }
      }
      return { ok: false, reason: image.errorMessage ?? 'Processing failed.' }
    }

    if (Date.now() > deadline) {
      return { ok: false, reason: 'Validation timed out. Please try again.' }
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs))
  }
}
