import { useRef, useState } from 'react'
import { LuCloudUpload, LuFile, LuFileImage, LuFileSpreadsheet, LuFileText, LuFileType, LuFileVideo, LuX } from 'react-icons/lu'

const ACCEPT = '.pdf,.doc,.docx,.xls,.xlsx,.csv,image/*'

const ext = (name) => String(name || '').split('.').pop().toLowerCase()
const ICONS = [
  [['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'heic'], LuFileImage],
  [['mp4', 'mov', 'avi', 'mkv', 'webm'], LuFileVideo],
  [['pdf'], LuFileText],
  [['xls', 'xlsx', 'csv'], LuFileSpreadsheet],
  [['doc', 'docx'], LuFileType],
]
const iconFor = (name) => ICONS.find(([list]) => list.includes(ext(name)))?.[1] || LuFile

/**
 * File box: dashed drop zone (click or drag & drop) + one card per file.
 * files: [{ id, name, sizeKb, file? }] – `file` is set only for new uploads (others show "saved").
 * onAdd(File[]) – with multiple={false} only the first picked file is passed.
 * dense: smaller box (about card height) for a single file next to other cards (AMC edit).
 * Used by: Consultants profile files (multiple), AMC contract document (single, dense).
 */
export default function FileUpload({
  files,
  onAdd,
  onRemove,
  accept = ACCEPT,
  multiple = true,
  title = 'Click to upload files',
  hint = 'PDF, Images, Word, Excel · or drag & drop here',
  dense = false,
}) {
  const inputRef = useRef(null)
  const [drag, setDrag] = useState(false)

  const add = (list) => list?.length && onAdd(multiple ? [...list] : [list[0]])

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDrag(true)
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
          add(e.dataTransfer.files)
        }}
        className={`flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-colors ${dense ? 'min-h-[100px] gap-1 px-3 py-3' : 'gap-1.5 px-4 py-6'} ${
          drag ? 'border-primary bg-primarySoft' : 'border-borderStrong bg-background hover:border-primary'
        }`}
      >
        <LuCloudUpload size={dense ? 20 : 28} className="text-info" />
        <span className={`${dense ? 'text-xs' : 'text-sm'} font-semibold text-textStrong`}>{title}</span>
        <span className={`${dense ? 'text-2xs leading-tight' : 'text-xs'} text-subtle`}>{hint}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        className="hidden"
        onChange={(e) => {
          add(e.target.files)
          e.target.value = ''
        }}
      />

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f) => {
            const Icon = iconFor(f.name)
            return (
              <li key={f.id} className="flex items-center gap-3 rounded-xl border border-borderSoft bg-surface px-3 py-2.5">
                <Icon size={22} className="shrink-0 text-info" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-textStrong">{f.name}</p>
                  <p className="text-xs text-subtle">
                    {Number(f.sizeKb || 0).toFixed(1)} KB{!f.file && ' · saved'}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${f.name}`}
                  onClick={() => onRemove?.(f)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-subtle transition-colors hover:bg-errorSoft hover:text-error"
                >
                  <LuX size={16} />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
