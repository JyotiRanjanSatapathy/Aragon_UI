import { useCallback, useEffect, useRef, useState } from 'react'
import type { UploadItem } from '../types'
import { validateFile } from '../utils/validation'
import { createPreview, revokePreview } from '../utils/preview'
import { uploadImage, pollImageStatus, deleteImage } from '../services/uploadApi'

const makeId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`

/**
 * Central state + workflow for image uploads.
 * Each file flows: validating -> (rejected) | (uploading -> accepted | rejected).
 */
export function useImageUpload() {
  const [items, setItems] = useState<UploadItem[]>([])
  const itemsRef = useRef(items)
  itemsRef.current = items

  const update = useCallback((id: string, patch: Partial<UploadItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    )
  }, [])

  const processFile = useCallback(
    async (id: string, file: File) => {
      // Generate a preview immediately so the user sees the image right away,
      // regardless of whether it later passes validation.
      try {
        const previewUrl = await createPreview(file)
        update(id, { previewUrl })
      } catch {
        // Preview is best-effort; a failure here must not block validation.
      }

      const { ok, reason } = validateFile(file)
      if (!ok) {
        update(id, { status: 'rejected', reason })
        return
      }

      try {
        update(id, { status: 'uploading' })

        const { id: imageId } = await uploadImage(file)
        update(id, { status: 'processing', imageId })

        const res = await pollImageStatus(imageId)
        update(id, {
          status: res.ok ? 'accepted' : 'rejected',
          reason: res.ok ? null : res.reason ?? 'Upload failed.',
        })
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Could not process file.'
        update(id, { status: 'rejected', reason: message })
      }
    },
    [update],
  )

  const addFiles = useCallback(
    (files: FileList | File[]) => {
      const incoming = Array.from(files).map<UploadItem>((file) => ({
        id: makeId(),
        imageId: null,
        file,
        previewUrl: null,
        status: 'validating',
        reason: null,
      }))

      setItems((prev) => [...prev, ...incoming])
      incoming.forEach((item) => processFile(item.id, item.file))
    },
    [processFile],
  )

  const removeImage = useCallback(
    async (id: string) => {
      const target = itemsRef.current.find((item) => item.id === id)
      if (!target || !target.imageId || target.deleting) return

      update(id, { deleting: true })
      try {
        await deleteImage(target.imageId)
        revokePreview(target.previewUrl)
        setItems((prev) => prev.filter((item) => item.id !== id))
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Could not delete image.'
        update(id, { deleting: false, reason: message })
      }
    },
    [update],
  )

  // Revoke any outstanding object URLs on unmount to avoid memory leaks.
  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => revokePreview(item.previewUrl))
    }
  }, [])

  const accepted = items.filter((i) => i.status === 'accepted')
  const rejected = items.filter((i) => i.status === 'rejected')
  const pending = items.filter(
    (i) => i.status === 'validating' || i.status === 'uploading' || i.status === 'processing',
  )

  return { items, accepted, rejected, pending, addFiles, removeImage }
}
