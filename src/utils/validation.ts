/** Allowed image formats. HEIC often reports an empty/odd MIME type,
 *  so we also match by file extension. */
const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/heic', 'image/heif']
const ALLOWED_EXT = ['png', 'jpg', 'jpeg', 'heic', 'heif']

/** Max upload size in bytes (15 MB — matches backend MAX_UPLOAD_BYTES). */
export const MAX_FILE_SIZE = 15 * 1024 * 1024

export interface ValidationResult {
  ok: boolean
  reason: string | null
}

const extOf = (name: string) => name.split('.').pop()?.toLowerCase() ?? ''

export const isHeic = (file: File): boolean =>
  file.type === 'image/heic' ||
  file.type === 'image/heif' ||
  ['heic', 'heif'].includes(extOf(file.name))

export function validateFile(file: File): ValidationResult {
  const ext = extOf(file.name)
  const typeOk = ALLOWED_MIME.includes(file.type) || ALLOWED_EXT.includes(ext)

  if (!typeOk) {
    return { ok: false, reason: 'Unsupported format. Allowed: HEIC, PNG, JPEG.' }
  }
  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, reason: 'File exceeds the 15 MB size limit.' }
  }
  return { ok: true, reason: null }
}
