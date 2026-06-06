/** Maps backend rejection reason codes to user-facing copy. */
const REASON_MESSAGES: Record<string, string> = {
  file_too_small: 'Image file is too small.',
  resolution_too_small: 'Image resolution is too low.',
  image_too_blurry: 'Image is too blurry.',
  image_too_similar_to_existing: 'A very similar image already exists.',
  multiple_faces_detected: 'Multiple faces detected.',
  no_face_detected: 'No face detected.',
  face_too_small: 'The detected face is too small.',
}

/** Turns the backend `rejectionReasons` array into a single readable string. */
export function reasonsToMessage(reasons: string[] | null | undefined): string {
  if (!reasons || reasons.length === 0) {
    return 'Image was rejected.'
  }

  return reasons
    .map((code) => REASON_MESSAGES[code] ?? code.replace(/_/g, ' '))
    .join(' ')
}
