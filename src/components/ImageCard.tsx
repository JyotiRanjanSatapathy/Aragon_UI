import type { UploadItem } from '../types'

const STATUS_LABEL: Record<UploadItem['status'], string> = {
  validating: 'Validating…',
  uploading: 'Uploading…',
  processing: 'Processing…',
  accepted: 'Accepted',
  rejected: 'Rejected',
}

const STATUS_STYLE: Record<UploadItem['status'], string> = {
  validating: 'bg-gray-100 text-gray-600',
  uploading: 'bg-blue-100 text-blue-700',
  processing: 'bg-amber-100 text-amber-700',
  accepted: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}

const formatSize = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(2)} MB`

interface Props {
  item: UploadItem
  onDelete?: (id: string) => void
}

export function ImageCard({ item, onDelete }: Props) {
  const busy = item.status === 'validating' || item.status === 'uploading' || item.status === 'processing'
  const canDelete = item.status === 'accepted' && !!item.imageId && !!onDelete

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      <div className="flex h-40 items-center justify-center bg-gray-100">
        {item.previewUrl ? (
          <img src={item.previewUrl} alt={item.file.name} className="h-full w-full object-cover" />
        ) : (
          <span className="text-sm text-gray-400">{busy ? 'Loading…' : 'No preview'}</span>
        )}
      </div>

      <div className="space-y-1 p-3 text-left">
        <p className="truncate text-sm font-medium text-gray-800" title={item.file.name}>
          {item.file.name}
        </p>
        <p className="text-xs text-gray-500">{formatSize(item.file.size)}</p>

        <span
          className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[item.status]}`}
        >
          {STATUS_LABEL[item.status]}
        </span>

        {item.reason && <p className="text-xs text-red-600">{item.reason}</p>}

        {canDelete && (
          <button
            type="button"
            onClick={() => onDelete!(item.id)}
            disabled={item.deleting}
            className="mt-2 w-full rounded-md border border-red-200 px-2 py-1 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {item.deleting ? 'Deleting…' : 'Delete'}
          </button>
        )}
      </div>
    </div>
  )
}
