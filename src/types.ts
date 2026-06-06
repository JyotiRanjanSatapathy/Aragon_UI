export type UploadStatus = 'validating' | 'uploading' | 'processing' | 'accepted' | 'rejected'

export interface UploadItem {
  id: string
  /** Backend image id, set once the upload is accepted by the server. */
  imageId: string | null
  file: File
  previewUrl: string | null
  status: UploadStatus
  /** Reason shown when status is 'rejected'. */
  reason: string | null
  /** True while a delete request is in flight. */
  deleting?: boolean
}
