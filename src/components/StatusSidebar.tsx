import type { UploadItem } from '../types'

interface Props {
  items: UploadItem[]
  acceptedCount: number
  rejectedCount: number
  pendingCount: number
}

const DOT: Record<UploadItem['status'], string> = {
  validating: 'bg-gray-400',
  uploading: 'bg-blue-500 animate-pulse',
  processing: 'bg-amber-500 animate-pulse',
  accepted: 'bg-green-500',
  rejected: 'bg-red-500',
}

const STATUS_TEXT: Record<UploadItem['status'], string> = {
  validating: 'Validating',
  uploading: 'Uploading',
  processing: 'Processing',
  accepted: 'Accepted',
  rejected: 'Rejected',
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center justify-between rounded-md bg-gray-50 px-3 py-2">
      <span className="flex items-center gap-2 text-sm text-gray-600">
        <span className={`inline-block h-2.5 w-2.5 rounded-full ${color}`} />
        {label}
      </span>
      <span className="text-sm font-semibold text-gray-800">{value}</span>
    </div>
  )
}

/** Live, always-visible panel showing the status of every upload in flight. */
export function StatusSidebar({ items, acceptedCount, rejectedCount, pendingCount }: Props) {
  return (
    <aside className="w-full shrink-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:w-72">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
        Live status
      </h2>

      <div className="space-y-2">
        <Stat label="In progress" value={pendingCount} color="bg-amber-500" />
        <Stat label="Accepted" value={acceptedCount} color="bg-green-500" />
        <Stat label="Rejected" value={rejectedCount} color="bg-red-500" />
      </div>

      <div className="mt-4 border-t border-gray-100 pt-3">
        {items.length === 0 ? (
          <p className="text-sm text-gray-400">No uploads yet.</p>
        ) : (
          <ul className="max-h-96 space-y-2 overflow-y-auto">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-2 text-sm">
                <span className="h-8 w-8 shrink-0 overflow-hidden rounded bg-gray-100">
                  {item.previewUrl ? (
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className={`block h-full w-full ${DOT[item.status]}`} />
                  )}
                </span>
                <span className="min-w-0 flex-1 truncate text-gray-700" title={item.file.name}>
                  {item.file.name}
                </span>
                <span className="shrink-0 text-xs text-gray-500">{STATUS_TEXT[item.status]}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  )
}
