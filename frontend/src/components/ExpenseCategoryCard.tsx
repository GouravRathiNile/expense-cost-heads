'use client'

import toast from 'react-hot-toast'
import { LuChevronDown, LuPencil, LuPlus, LuTrash2 } from 'react-icons/lu'
import { api } from '../lib/api'
import { type Editor, buttonId, countAll, splitMatch } from '../lib/expenseHelpers'
import { plural } from '../lib/format'
import type { ExpenseCategory } from '../types/api'
import Button from './Button'
import InlineConfirm from './InlineConfirm'
import SectionTitle from './SectionTitle'

/** Text with the search term highlighted. */
function Mark({ text, q }: { text: string; q: string }) {
  return splitMatch(text, q).map((p, i) =>
    p.match ? (
      <mark key={i} className="rounded bg-brand100 text-inherit">
        {p.text}
      </mark>
    ) : (
      <span key={i}>{p.text}</span>
    ),
  )
}

interface Props {
  /** The category with only the heads that match the search. */
  category: ExpenseCategory
  all: ExpenseCategory[]
  /** Search text to highlight. */
  q: string
  open: boolean
  onToggle: () => void
  /** Show the "Delete …?" question. */
  deleting: boolean
  onEdit: (editor: Editor) => void
  onCancel: () => void
  onDeleted: () => void
}

/** One category: title with its buttons, then a row per head (name | items | Edit). */
export default function ExpenseCategoryCard({ category: c, all, q, open, onToggle, deleting, onEdit, onCancel, onDeleted }: Props) {
  const full = all.find((x) => x.id === c.id) ?? c // search can hide heads; the delete question counts all of them
  const { heads, items } = countAll([c])
  const total = countAll([full])
  const button = (kind: 'add-head' | 'edit-category' | 'delete-category') => ({ id: buttonId({ kind, categoryId: c.id }), onClick: () => onEdit({ kind, categoryId: c.id }) })

  return (
    <section aria-label={c.name} className="card mb-4">
      <header className="flex flex-wrap items-center gap-3 px-[18px] py-3.5">
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-w-[200px] flex-1 flex-wrap items-center gap-x-3 gap-y-0.5 rounded-md text-left">
          <SectionTitle>
            <Mark text={c.name} q={q} />
          </SectionTitle>
          <span className="text-sm text-muted">
            {plural(heads, 'head', 'heads')} · {plural(items, 'item', 'items')}
          </span>
          <LuChevronDown size={16} className={`shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {deleting ? (
          <InlineConfirm
            question={`Delete ${c.name}${total.heads ? ` with ${plural(total.heads, 'head', 'heads')} and ${plural(total.items, 'item', 'items')}` : ''}?`}
            onCancel={onCancel}
            onDelete={async () => {
              await api.deleteCategory(c.id)
              toast.success(`${c.name} deleted`)
              onDeleted()
            }}
          />
        ) : (
          <div className="flex gap-2">
            <Button size="sm" icon={LuPlus} {...button('add-head')}>
              Add head
            </Button>
            <Button size="sm" variant="ghost" icon={LuPencil} {...button('edit-category')}>
              Edit
            </Button>
            <Button size="sm" variant="ghost" icon={LuTrash2} {...button('delete-category')}>
              Delete
            </Button>
          </div>
        )}
      </header>

      {open && (
        <div className="overflow-hidden rounded-b-[15px]">
          {c.heads.length === 0 ? (
            <p className="border-t border-line px-[18px] py-6 text-center text-muted">No expense heads yet. Use “Add head” to add the first one.</p>
          ) : (
            <>
              {/* Column titles (large screens): reads like a table */}
              <div className="hidden h-10 grid-cols-[minmax(0,300px)_1fr_76px] items-center gap-5 border-t border-line bg-surface2 px-[18px] text-[11.5px] font-bold uppercase tracking-[0.05em] text-muted md:grid">
                <span>Expense head</span>
                <span>Expense items</span>
              </div>
              <ul className="divide-y divide-line border-t border-line text-[13.5px]">
                {c.heads.map((h) => {
                  const edit: Editor = { kind: 'edit-head', categoryId: c.id, headId: h.id }
                  return (
                    <li key={h.id} className="grid grid-cols-[1fr_auto] items-start gap-x-3 gap-y-2 px-[18px] py-[11px] hover:bg-rowHover md:grid-cols-[minmax(0,300px)_1fr_76px] md:gap-5">
                      <p className="min-w-0 break-words py-0.5 font-semibold">
                        <Mark text={h.name} q={q} />
                      </p>
                      <div className="col-span-2 row-start-2 flex min-w-0 flex-wrap gap-1.5 md:col-span-1 md:row-start-auto">
                        {h.items.length === 0 && <span className="py-0.5 text-muted">No expense items yet</span>}
                        {h.items.map((item) => (
                          <span key={item} className="min-w-0 break-words rounded-full border border-line bg-surface2 px-[9px] py-0.5 text-xs font-medium text-ink2">
                            <Mark text={item} q={q} />
                          </span>
                        ))}
                      </div>
                      <Button id={buttonId(edit)} size="sm" variant="ghost" icon={LuPencil} aria-label={`Edit ${h.name}`} onClick={() => onEdit(edit)} className="-my-[3px] col-start-2 row-start-1 justify-self-end md:col-start-auto md:row-start-auto">
                        Edit
                      </Button>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>
      )}
    </section>
  )
}
