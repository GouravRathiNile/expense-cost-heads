'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { LuChevronsDownUp, LuChevronsUpDown, LuFileText, LuFolderPlus, LuFolderTree, LuListTree, LuReceiptText, LuTags } from 'react-icons/lu'
import { api, errorText } from '../lib/api'
import { countAll, filterCategories } from '../lib/expenseHelpers'
import { fmtWhole, plural } from '../lib/format'
import { useFetch } from '../lib/useFetch'
import type { ExpenseCategory, ExpenseHead } from '../types/api'
import Button from './Button'
import ConfirmDialog from './ConfirmDialog'
import ExpenseCategoryCard from './ExpenseCategoryCard'
import ExpenseHeadModal from './ExpenseHeadModal'
import { Select } from './FormFields'
import Loader from './Loader'
import NameModal from './NameModal'
import NoData from './NoData'
import ScreenHeader from './ScreenHeader'
import SearchBox from './SearchBox'
import StatCard from './StatCard'

const ALL = 'all'
const PATH = '/expense-cost-head'

/** What the "Delete?" dialog is about. */
type DeleteTarget = { category: ExpenseCategory; head?: ExpenseHead }

function deleteText({ category, head }: DeleteTarget) {
  if (head) {
    const n = head.items.length
    return { title: 'Delete this expense head?', message: `"${head.name}"${n ? ` with its ${plural(n, 'item', 'items')}` : ''} will be deleted.` }
  }
  const { heads, items } = countAll([category])
  return {
    title: 'Delete this category?',
    message: `"${category.name}"${heads ? ` with its ${plural(heads, 'head', 'heads')} and ${plural(items, 'item', 'items')}` : ''} will be deleted.`,
  }
}

/**
 * Expense Cost Heads: category → expense heads → expense items, with add / edit / delete at every level (popups).
 * ?category=<id> keeps the selected category.
 */
export default function ExpenseCostHeads() {
  const router = useRouter()
  const params = useSearchParams()
  const [q, setQ] = useState('')
  const [collapsed, setCollapsed] = useState(() => new Set<number>()) // ids of closed categories
  const [categoryModal, setCategoryModal] = useState<{ category: ExpenseCategory | null } | null>(null)
  const [headModal, setHeadModal] = useState<{ category: ExpenseCategory; head: ExpenseHead | null } | null>(null)
  const [toDelete, setToDelete] = useState<DeleteTarget | null>(null)
  const [deleting, setDeleting] = useState(false)

  const { data, loading, refresh } = useFetch(api.listCategories)
  const list = data ?? []
  const selected = list.find((c) => String(c.id) === params.get('category'))
  const label = selected?.name ?? 'All categories'
  const query = selected ? `?category=${selected.id}` : ''
  const selectCategory = (id: string) => router.replace(id === ALL ? PATH : `${PATH}?category=${id}`, { scroll: false })

  const shown = filterCategories(list, selected?.id ?? null, q)
  const totals = countAll(shown)
  const allOpen = shown.every((c) => !collapsed.has(c.id))
  const toggle = (id: number) =>
    setCollapsed((s) => {
      const next = new Set(s)
      if (!next.delete(id)) next.add(id)
      return next
    })

  // Dropdown counts: search applied, category not.
  const matches = filterCategories(list, null, q)
  const options = [
    { value: ALL, label: `All categories (${countAll(matches).heads})` },
    ...list.map((c) => ({ value: String(c.id), label: `${c.name} (${matches.find((m) => m.id === c.id)?.heads.length ?? 0})` })),
  ]

  // Search can hide heads, so popups always get the category as it really is.
  const full = (c: ExpenseCategory) => list.find((x) => x.id === c.id) ?? c
  const actions = {
    editCategory: (c: ExpenseCategory) => setCategoryModal({ category: c }),
    deleteCategory: (c: ExpenseCategory) => setToDelete({ category: full(c) }),
    addHead: (c: ExpenseCategory) => setHeadModal({ category: full(c), head: null }),
    editHead: (c: ExpenseCategory, head: ExpenseHead) => setHeadModal({ category: full(c), head }),
  }

  const confirmDelete = async ({ category, head }: DeleteTarget) => {
    setDeleting(true)
    try {
      if (head) {
        await api.deleteHead(head.id)
        setHeadModal(null) // delete starts from the head popup
      } else {
        await api.deleteCategory(category.id)
        if (selected?.id === category.id) selectCategory(ALL)
      }
      toast.success(head ? 'Expense head deleted!' : 'Category deleted!')
      setToDelete(null)
      void refresh()
    } catch (e) {
      toast.error(errorText(e))
    } finally {
      setDeleting(false)
    }
  }

  const editing = categoryModal?.category
  return (
    <div>
      <ScreenHeader
        title="Expense Cost Heads"
        highlight={label}
        backTo="/"
        subtitle={`${plural(totals.heads, 'head', 'heads')} · ${plural(totals.items, 'expense item', 'expense items')}`}
      >
        <Button size="md" variant="info" icon={LuFileText} onClick={() => router.push(`/expense-cost-head/pdf${query}`)}>
          PDF
        </Button>
        <Button size="md" icon={LuFolderPlus} onClick={() => setCategoryModal({ category: null })}>
          Add Category
        </Button>
      </ScreenHeader>

      {/* Toolbar (same as the other list pages): category dropdown left, search + expand / collapse right */}
      <div className="mb-4 flex flex-col gap-2 rounded-2xl border border-borderSoft bg-surface p-3 shadow-card sm:flex-row sm:flex-wrap sm:items-center">
        <Select
          label="Category"
          icon={LuFolderTree}
          value={selected ? String(selected.id) : ALL}
          onChange={selectCategory}
          options={options}
          className="w-full sm:w-72"
        />
        <span className="hidden flex-1 md:block" />
        <SearchBox value={q} onChange={setQ} placeholder="Search category, head or expense item" className="w-full sm:w-80" />
        {shown.length > 0 && (
          <Button size="sm" variant="outline" icon={allOpen ? LuChevronsDownUp : LuChevronsUpDown} onClick={() => setCollapsed(allOpen ? new Set(shown.map((c) => c.id)) : new Set<number>())}>
            {allOpen ? 'Collapse all' : 'Expand all'}
          </Button>
        )}
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard icon={LuFolderTree} tone="info" label="Categories" value={fmtWhole(totals.categories)} caption={label} />
        <StatCard icon={LuListTree} tone="violet" label="Expense heads" value={fmtWhole(totals.heads)} caption={q ? 'Matching the search' : 'In the selection'} />
        <StatCard icon={LuTags} tone="teal" label="Expense items" value={fmtWhole(totals.items)} caption="Across all heads" />
      </div>

      {data === null ? (
        loading ? (
          <Loader />
        ) : (
          <NoData icon={LuReceiptText} text="Could not load the expense heads">
            <Button size="md" variant="outline" onClick={refresh} className="mt-2">
              Try again
            </Button>
          </NoData>
        )
      ) : shown.length === 0 ? (
        <NoData icon={LuReceiptText} text="No expense heads found" subtitle={q.trim() ? `Nothing matches “${q.trim()}”` : undefined} />
      ) : (
        shown.map((c) => <ExpenseCategoryCard key={c.id} category={c} q={q} open={!collapsed.has(c.id)} onToggle={() => toggle(c.id)} actions={actions} />)
      )}

      {categoryModal && (
        <NameModal
          what="Category"
          title={editing ? 'Edit Category' : 'Add Category'}
          subtitle={editing ? 'Its expense heads and items stay as they are.' : 'Add expense heads to it after saving.'}
          placeholder="e.g. Rooms"
          edit={editing?.name}
          names={list.map((c) => c.name)}
          onSave={(name) => (editing ? api.renameCategory(editing.id, { name }) : api.createCategory({ name }))}
          onClose={() => setCategoryModal(null)}
          onSaved={() => {
            setCategoryModal(null)
            void refresh()
          }}
        />
      )}

      {headModal && (
        <ExpenseHeadModal
          {...headModal}
          onClose={toDelete ? undefined : () => setHeadModal(null)} // Esc in the delete dialog must not close this popup too
          onSaved={() => {
            setHeadModal(null)
            void refresh()
          }}
          onDelete={() => headModal.head && setToDelete({ category: headModal.category, head: headModal.head })}
        />
      )}

      {toDelete && <ConfirmDialog {...deleteText(toDelete)} confirmText="Delete" loading={deleting} onClose={() => setToDelete(null)} onConfirm={() => confirmDelete(toDelete)} />}
    </div>
  )
}
