import { isHeic } from './validation'

/**
 * Build a browser-displayable preview URL for an image file.
 * HEIC/HEIF can't render natively, so we convert them to a JPEG blob first.
 * Returns an object URL the caller is responsible for revoking.
 */
export async function createPreview(file: File): Promise<string> {
  if (!isHeic(file)) {
    return URL.createObjectURL(file)
  }

  // Lazy-load the (heavy) HEIC decoder only when a HEIC file is uploaded.
  const { default: heic2any } = await import('heic2any')
  const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.8 })
  const blob = Array.isArray(converted) ? converted[0] : converted
  return URL.createObjectURL(blob)
}

export function revokePreview(url: string | null): void {
  if (url) URL.revokeObjectURL(url)
}
