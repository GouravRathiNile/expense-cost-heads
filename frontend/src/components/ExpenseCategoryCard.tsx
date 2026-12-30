'use client'

import { LuChevronDown, LuFolderTree, LuListTree, LuPencil, LuPlus, LuTrash2 } from 'react-icons/lu'
import { splitMatch } from '../lib/expenseHelpers'
import { plural } from '../lib/format'
import type { ExpenseCategory, ExpenseHead } from '../types/api'
import ActionPill from './ActionPill'
import Button from './Button'

/** Text with the search term highlighted (bold, primary colour). */
function Mark({ text, q }: { text: string; q: string }) {
  return splitMatch(text, q).map((p, i) =>
    p.match ? (
      <mark key={i} className="rounded bg-primarySoft px-0.5 font-bold text-primary">
        {p.text}
      </mark>
    ) : (
      <span key={i}>{p.text}</span>
    ),
  )
}

interface Props {
  category: ExpenseCategory
  /** Search text to highlight. */
  q: string
  open: boolean
  onToggle: () => void
  actions: {
    editCategory: (c: ExpenseCategory) => void
    deleteCategory: (c: ExpenseCategory) => void
    addHead: (c: ExpenseCategory) => void
    editHead: (c: ExpenseCategory, h: ExpenseHead) => void
  }
}

/**
 * One category card: header (click = collapse / expand) with + Head / Edit / Delete,
 * one row per head: name | item chips | one Edit button (opens ExpenseHeadModal for the head and all its items).
 */
export default function ExpenseCategoryCard({ category: c, q, open, onToggle, actions: act }: Props) {
  const items = c.heads.reduce((n, h) => n + h.items.length, 0)
  return (
    <section className="mb-4 overflow-hidden rounded-2xl border border-borderSoft bg-surface shadow-card">
      <header className={`flex flex-wrap items-center gap-3 px-5 py-3 ${open ? 'border-b border-borderSoft' : ''}`}>
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-infoSoft text-info">
            <LuFolderTree size={17} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-bold text-textStrong">
              <Mark text={c.name} q={q} />
            </span>
            <span className="block text-xs text-muted">
              {plural(c.heads.length, 'head', 'heads')} · {plural(items, 'item', 'items')}
            </span>
          </span>
          <LuChevronDown size={17} className={`shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
        </button>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="outline" icon={LuPlus} onClick={() => act.addHead(c)}>
            Head
          </Button>
          <ActionPill tone="edit" icon={LuPencil} label="Edit" onClick={() => act.editCategory(c)} compact />
          <ActionPill tone="delete" icon={LuTrash2} label="Delete" onClick={() => act.deleteCategory(c)} compact />
        </div>
      </header>

      {open &&
        (c.heads.length === 0 ? (
          <div className="p-4">
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-borderStrong px-4 py-5 text-center">
              <LuListTree size={20} className="text-muted" />
              <p className="text-sm text-muted">No expense heads in this category yet.</p>
              <Button size="sm" variant="outline" icon={LuPlus} onClick={() => act.addHead(c)}>
                Add expense head
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Column titles (desktop) – reads like a table */}
            <div className="hidden grid-cols-[minmax(0,300px)_1fr_auto] gap-5 border-b border-borderSoft bg-mutedFill px-5 py-2 text-2xs font-bold uppercase tracking-[0.06em] text-subtle md:grid">
              <span>Expense head</span>
              <span>Expense items</span>
              <span className="w-[68px] text-center">Action</span>
            </div>
            <ul className="divide-y divide-borderSoft">
              {c.heads.map((h) => (
                <li key={h.id} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 px-5 py-3 transition-colors hover:bg-background md:grid-cols-[minmax(0,300px)_1fr_auto] md:gap-5">
                  <p className="min-w-0 text-sm font-semibold text-textStrong">
                    <Mark text={h.name} q={q} />
                  </p>
                  <div className="col-span-2 row-start-2 flex flex-wrap content-start gap-1.5 md:col-span-1 md:row-start-auto">
                    {h.items.length > 0 ? (
                      h.items.map((e) => (
                        <span key={e} className="rounded-lg border border-borderSoft bg-segBg px-2.5 py-1 text-xs font-medium text-text">
                          <Mark text={e} q={q} />
                        </span>
                      ))
                    ) : (
                      <p className="text-xs italic text-muted">No expense items yet</p>
                    )}
                  </div>
                  <div className="col-start-2 row-start-1 flex w-[68px] justify-center self-start md:col-start-auto md:row-start-auto">
                    <ActionPill tone="edit" icon={LuPencil} label="Edit" onClick={() => act.editHead(c, h)} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        ))}
    </section>
  )
}
