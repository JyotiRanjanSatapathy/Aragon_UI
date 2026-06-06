import type { UploadItem } from '../types'
import { ImageCard } from './ImageCard'

interface Props {
  title: string
  items: UploadItem[]
  accent: string
  emptyText: string
  onDelete?: (id: string) => void
}

export function ResultSection({ title, items, accent, emptyText, onDelete }: Props) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-800">
        <span className={`inline-block h-3 w-3 rounded-full ${accent}`} />
        {title}
        <span className="text-sm font-normal text-gray-500">({items.length})</span>
      </h2>

      {items.length === 0 ? (
        <p className="text-sm text-gray-400">{emptyText}</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {items.map((item) => (
            <ImageCard key={item.id} item={item} onDelete={onDelete} />
          ))}
        </div>
      )}
    </section>
  )
}
