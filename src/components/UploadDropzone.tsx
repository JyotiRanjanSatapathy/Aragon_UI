import { useRef, useState } from 'react'

interface Props {
  onFiles: (files: FileList | File[]) => void
}

const ACCEPT = '.png,.jpg,.jpeg,.heic,.heif,image/png,image/jpeg,image/heic,image/heif'

export function UploadDropzone({ onFiles }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files)
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition-colors ${
        dragging
          ? 'border-violet-500 bg-violet-50'
          : 'border-gray-300 bg-gray-50 hover:border-violet-400'
      }`}
    >
      <p className="text-lg font-medium text-gray-700">
        Drag &amp; drop images here, or click to browse
      </p>
      <p className="mt-1 text-sm text-gray-500">Supported formats: HEIC, PNG, JPEG (max 15 MB)</p>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files)
          e.target.value = ''
        }}
      />
    </div>
  )
}
