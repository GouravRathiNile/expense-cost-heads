'use client'

import { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { LuPlus, LuSave, LuTrash2 } from 'react-icons/lu'
import { api } from '../lib/api'
import { MAX_NAME_LENGTH, plural, sameName } from '../lib/format'
import { useSave } from '../lib/useSave'
import type { ExpenseCategory, ExpenseHead } from '../types/api'
import Button, { IconButton } from './Button'
import FormCard from './FormCard'
import FormDrawer from './FormDrawer'
import InlineConfirm from './InlineConfirm'
import TextBox from './TextBox'

interface Props {
  category: ExpenseCategory
  /** The head to edit; null adds a new one. */
  head: ExpenseHead | null
  onSaved: () => void
  onClose: () => void
}

/** A head's name and all its items, in the side panel. One Save stores everything together. */
export default function HeadForm({ category, head, onSaved, onClose }: Props) {
  const nextId = useRef(head?.items.length ?? 0)
  const [name, setName] = useState(head?.name ?? '')
  const [items, setItems] = useState(() => (head?.items ?? []).map((text, id) => ({ id, text })))
  const [draft, setDraft] = useState('') // text in the "New item" box
  const [confirming, setConfirming] = useState(false)
  const trimmed = name.trim()

  const count = new Map<string, number>()
  for (const x of items) {
    const key = x.text.trim().toLowerCase()
    count.set(key, (count.get(key) ?? 0) + 1)
  }
  const itemErrors = items.map(({ text }) => (!text.trim() ? 'Enter a name or remove this item' : count.get(text.trim().toLowerCase())! > 1 ? 'This item is in the list twice' : ''))
  const duplicate = category.heads.some((h) => h.id !== head?.id && sameName(h.name, name))
  const draftRepeats = !!draft.trim() && items.some((x) => sameName(x.text, draft))

  const texts = items.map((x) => x.text.trim())
  const saved = head?.items ?? []
  const dirty = trimmed !== (head?.name ?? '') || !!draft.trim() || texts.length !== saved.length || texts.some((t, i) => t !== saved[i])

  const { form, onSubmit, saving, tried, message } = useSave({
    dirty,
    invalid: (!trimmed || duplicate ? 1 : 0) + itemErrors.filter(Boolean).length + (draft.trim() ? 1 : 0),
    save: () => {
      const input = { name: trimmed, items: texts }
      return head ? api.updateHead(head.id, input) : api.createHead(category.id, input)
    },
    onSaved: () => {
      toast.success(head ? `${trimmed} saved` : `${trimmed} added`)
      onSaved()
    },
  })
  const nameError = duplicate ? 'This expense head already exists' : tried && !trimmed ? 'Expense head name is required' : ''
  const draftError = draftRepeats ? 'Already in the list' : tried && draft.trim() ? 'Press Add (or clear this box) before saving' : ''

  const addDraft = () => {
    if (!draft.trim() || draftRepeats) return
    setItems((list) => [...list, { id: nextId.current++, text: draft.trim() }])
    setDraft('')
  }

  return (
    <FormDrawer
      title={head ? 'Edit expense head' : 'New expense head'}
      subtitle={`In ${category.name}`}
      form={form}
      onSubmit={onSubmit}
      message={message}
      saving={saving}
      dirty={dirty}
      onClose={onClose}
      footer={(close) =>
        head && confirming ? (
          <InlineConfirm
            question={`Delete ${head.name}${head.items.length ? ` and its ${plural(head.items.length, 'item', 'items')}` : ''}?`}
            onCancel={() => setConfirming(false)}
            onDelete={async () => {
              await api.deleteHead(head.id)
              toast.success(`${head.name} deleted`)
              onSaved()
            }}
          />
        ) : (
          <>
            <Button type="submit" variant="primary" icon={LuSave} loading={saving} disabled={!!head && !dirty}>
              Save head
            </Button>
            <Button variant="ghost" onClick={close} disabled={saving}>
              Cancel
            </Button>
            {head && (
              <Button variant="ghost" icon={LuTrash2} onClick={() => setConfirming(true)} disabled={saving} className="ml-auto !text-bad">
                Delete
              </Button>
            )}
          </>
        )
      }
    >
      <FormCard title="Expense head">
        <TextBox label="Expense head name" required value={name} onChange={setName} error={nameError} maxLength={MAX_NAME_LENGTH} placeholder="e.g. Printing and Stationery" disabled={saving} />
      </FormCard>

      <FormCard title="Expense items" count={items.length}>
        <div className="flex items-start gap-2.5">
          <TextBox
            label="New item"
            value={draft}
            onChange={setDraft}
            error={draftError}
            hint="Press Enter to add. Click an item below to rename it."
            maxLength={MAX_NAME_LENGTH}
            placeholder="e.g. Ball Pen"
            disabled={saving}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return
              e.preventDefault() // Enter adds the item instead of saving
              addDraft()
            }}
            className="min-w-0 flex-1"
          />
          <Button icon={LuPlus} onClick={addDraft} disabled={!draft.trim() || draftRepeats || saving} className="mt-[22px]">
            Add
          </Button>
        </div>

        {items.length > 0 && (
          <ul className="mt-4 space-y-2">
            {items.map((x, i) => (
              <li key={x.id}>
                <div className="flex items-center gap-2 rounded-input border border-line bg-surface2 px-2.5 py-2">
                  <span aria-hidden className="flex h-[22px] min-w-[22px] shrink-0 items-center justify-center rounded-md bg-brand50 px-1 text-[11.5px] font-bold tabular-nums text-brandText">
                    {i + 1}
                  </span>
                  <input
                    value={x.text}
                    maxLength={MAX_NAME_LENGTH}
                    onChange={(e) => setItems((list) => list.map((y) => (y.id === x.id ? { ...y, text: e.target.value } : y)))}
                    aria-label={`Item ${i + 1}`}
                    aria-invalid={!!itemErrors[i]}
                    disabled={saving}
                    className="control !h-[30px] font-semibold"
                  />
                  <IconButton icon={LuTrash2} variant="ghost" size="sm" title={`Remove ${x.text || 'item'}`} disabled={saving} onClick={() => setItems((list) => list.filter((y) => y.id !== x.id))} />
                </div>
                {itemErrors[i] && <p className="mt-1 text-xs text-bad">{itemErrors[i]}</p>}
              </li>
            ))}
          </ul>
        )}
      </FormCard>
    </FormDrawer>
  )
}
