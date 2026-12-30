'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'
import { LuPlus, LuTrash2 } from 'react-icons/lu'
import { api, errorText } from '../lib/api'
import { MAX_NAME_LENGTH, sameName } from '../lib/format'
import type { ExpenseCategory, ExpenseHead } from '../types/api'
import Button from './Button'
import { TextBox } from './FormFields'
import Modal from './Modal'

let itemSeq = 0

interface Props {
  category: ExpenseCategory
  /** The head to edit; null adds a new one. */
  head: ExpenseHead | null
  onClose?: () => void
  onSaved: () => void
  onDelete: () => void
}

/**
 * One popup for a whole head row: head name + all its items (edit in place, delete, add) and Delete head.
 * Add mode (head = null): same popup, empty. Everything is saved together with one Save. Mounted only while open.
 */
export default function ExpenseHeadModal({ category, head, onClose, onSaved, onDelete }: Props) {
  const edit = !!head
  const [name, setName] = useState(head?.name || '')
  const [items, setItems] = useState(() => (head?.items || []).map((t) => ({ id: itemSeq++, text: t })))
  const [draft, setDraft] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({}) // keys: name, draft, <item id>
  const [saving, setSaving] = useState(false)

  const dupOf = (text: string, id?: number) => items.some((x) => x.id !== id && sameName(x.text, text))
  const addDraft = () => {
    const t = draft.trim()
    if (!t) return
    if (dupOf(t)) return setErrors((e) => ({ ...e, draft: 'Already in the list' }))
    setItems((l) => [...l, { id: itemSeq++, text: t }])
    setDraft('')
  }
  const setItem = (id: number, text: string) => {
    setItems((l) => l.map((x) => (x.id === id ? { ...x, text } : x)))
    setErrors((e) => ({ ...e, [id]: '' }))
  }

  const save = async () => {
    const e: Record<string, string> = {}
    const n = name.trim()
    if (!n) e.name = 'Expense head name is required'
    else if (category.heads.some((x) => x.id !== head?.id && sameName(x.name, n))) e.name = 'This expense head already exists'
    items.forEach((x) => {
      if (!x.text.trim()) e[x.id] = 'Enter a name or remove this item'
      else if (dupOf(x.text, x.id)) e[x.id] = 'Repeated item'
    })
    if (draft.trim()) e.draft = 'Press Add (or clear this box) before saving'
    if (Object.keys(e).length) return setErrors(e)
    setSaving(true)
    try {
      const input = { name: n, items: items.map((x) => x.text.trim()) }
      await (head ? api.updateHead(head.id, input) : api.createHead(category.id, input))
      toast.success(edit ? 'Expense head updated!' : 'Expense head added!')
      onSaved()
    } catch (err) {
      toast.error(errorText(err)) // popup stays open with the changes
    } finally {
      setSaving(false)
    }
  }

  const changed = name.trim() !== (head?.name || '') || items.map((x) => x.text.trim()).join('\u0001') !== (head?.items || []).join('\u0001')

  return (
    <Modal
      onClose={saving ? undefined : onClose}
      size="md"
      title={edit ? 'Edit Expense Head' : 'Add Expense Head'}
      subtitle={`In ${category.name}`}
      footer={
        <>
          {edit && (
            <Button variant="errorSoft" size="md" icon={LuTrash2} onClick={onDelete} disabled={saving} className="mr-auto">
              Delete head
            </Button>
          )}
          <Button variant="outline" size="md" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button size="md" onClick={save} loading={saving} disabled={edit && !changed}>
            {edit ? 'Save changes' : 'Save'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <TextBox
          label="Expense head name"
          required
          value={name}
          onChange={(v) => {
            setName(v)
            setErrors((e) => ({ ...e, name: '' }))
          }}
          error={errors.name}
          maxLength={MAX_NAME_LENGTH}
          placeholder="e.g. Printing and Stationery"
          autoFocus={!edit}
        />

        <div>
          <p className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-text">
            Expense items
            <span className="rounded-full bg-infoSoft px-1.5 py-px text-2xs font-bold tabular-nums text-info">{items.length}</span>
          </p>

          {/* Add box: "+ Add" inside, Enter also adds */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              addDraft()
            }}
          >
            <div className={`flex h-[38px] items-center rounded-xl border bg-surface pl-3 pr-1 transition-colors focus-within:border-primary ${errors.draft ? 'border-error' : 'border-border'}`}>
              <input
                value={draft}
                maxLength={MAX_NAME_LENGTH}
                onChange={(e) => {
                  setDraft(e.target.value)
                  setErrors((x) => ({ ...x, draft: '' }))
                }}
                placeholder="Add an item, e.g. Ball Pen"
                aria-label="New item"
                autoFocus={edit}
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-muted"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-text transition-colors hover:bg-mutedFill disabled:text-muted disabled:hover:bg-transparent"
              >
                <LuPlus size={14} /> Add
              </button>
            </div>
          </form>
          <p className={`mt-1 text-2xs ${errors.draft ? 'text-error' : 'text-muted'}`}>{errors.draft || 'Press Enter to add. Click any item to rename it.'}</p>

          {/* Items: two columns of small cards, rename in place, trash to remove */}
          {items.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-borderStrong px-3 py-4 text-center text-xs text-muted">No items yet</p>
          ) : (
            <ul className="mt-3 grid max-h-[300px] grid-cols-1 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-2">
              {items.map((x, i) => (
                <li key={x.id}>
                  <div
                    className={`flex h-10 items-center rounded-xl border bg-background pl-1 pr-1 transition-colors focus-within:border-primary focus-within:bg-surface hover:border-borderStrong ${
                      errors[x.id] ? 'border-error' : 'border-borderSoft'
                    }`}
                  >
                    <input
                      value={x.text}
                      maxLength={MAX_NAME_LENGTH}
                      onChange={(e) => setItem(x.id, e.target.value)}
                      aria-label={`Item ${i + 1}`}
                      className="h-full min-w-0 flex-1 bg-transparent px-2 text-[13px] font-semibold text-textStrong outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setItems((l) => l.filter((y) => y.id !== x.id))}
                      title="Remove item"
                      aria-label={`Remove ${x.text || 'item'}`}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-errorSoft hover:text-error"
                    >
                      <LuTrash2 size={13} />
                    </button>
                  </div>
                  {errors[x.id] && <p className="mt-0.5 px-1 text-2xs text-error">{errors[x.id]}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Modal>
  )
}
