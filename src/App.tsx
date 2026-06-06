import { useImageUpload } from './hooks/useImageUpload'
import { UploadDropzone } from './components/UploadDropzone'
import { ResultSection } from './components/ResultSection'
import { StatusSidebar } from './components/StatusSidebar'

function App() {
  const { items, accepted, rejected, pending, addFiles, removeImage } = useImageUpload()

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 lg:flex-row">
        <main className="min-w-0 flex-1">
          <header className="mb-6 text-center">
            <h1 className="text-3xl font-bold text-gray-900">Image Upload</h1>
            <p className="mt-1 text-gray-600">
              Upload images — they’re validated and sorted into Accepted and Rejected.
            </p>
          </header>

          <UploadDropzone onFiles={addFiles} />

          {pending.length > 0 && (
            <p className="mt-4 text-center text-sm text-blue-600">
              Processing {pending.length} file{pending.length > 1 ? 's' : ''}…
            </p>
          )}

          <ResultSection
            title="Accepted"
            items={accepted}
            accent="bg-green-500"
            emptyText="No accepted images yet."
            onDelete={removeImage}
          />
          <ResultSection
            title="Rejected"
            items={rejected}
            accent="bg-red-500"
            emptyText="No rejected images yet."
          />
        </main>

        <StatusSidebar
          items={items}
          acceptedCount={accepted.length}
          rejectedCount={rejected.length}
          pendingCount={pending.length}
        />
      </div>
    </div>
  )
}

export default App
