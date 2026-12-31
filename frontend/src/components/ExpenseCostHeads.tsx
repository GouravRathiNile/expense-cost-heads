'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { LuChevronsDownUp, LuChevronsUpDown, LuFileText, LuFolderTree, LuInbox, LuListTree, LuPlus, LuSearch, LuTag, LuTriangleAlert } from 'react-icons/lu'
import { api } from '../lib/api'
import { type Editor, buttonId, countAll, filterCategories } from '../lib/expenseHelpers'
import { fmtWhole } from '../lib/format'
import { useFetch } from '../lib/useFetch'
import Button from './Button'
import CategoryForm from './CategoryForm'
import ExpenseCategoryCard from './ExpenseCategoryCard'
import HeadForm from './HeadForm'
import { ListSkeleton } from './Loading'
import NoData from './NoData'
import PageHeader from './PageHeader'
import SearchBox from './SearchBox'
import Select from './Select'
import StatCard from './StatCard'

const ALL = 'all'
const PATH = '/expense-cost-head'

/**
 * Expense Cost Heads: category → expense heads → expense items. Add and edit forms open in a side panel; deleting asks in place.
 * ?category=<id> keeps the selected category; ?q= fills the search (used by the top-bar search).
 */
export default function ExpenseCostHeads() {
  const router = useRouter()
  const params = useSearchParams()
  const urlQ = params.get('q') ?? ''
  const [q, setQ] = useState(urlQ)
  const [seenUrlQ, setSeenUrlQ] = useState(urlQ)
  const [closed, setClosed] = useState(() => new Set<number>()) // ids of collapsed categories
  const [editor, setEditor] = useState<Editor | null>(null)
  if (urlQ !== seenUrlQ) {
    setSeenUrlQ(urlQ)
    if (urlQ) {
      setQ(urlQ)
      setEditor(null)
    }
  }

  const { data, loading, refresh } = useFetch(api.listCategories)
  const list = data ?? []
  const selected = list.find((c) => String(c.id) === params.get('category'))
  const label = selected?.name ?? 'All categories'
  const showCategory = (id: string) => router.replace(id === ALL ? PATH : `${PATH}?category=${id}`, { scroll: false })

  /** For everything else on the page: an open "Delete …?" question goes away. */
  const leaving = (action: () => void) => {
    setEditor(null)
    action()
  }
  const closeEditor = () => {
    if (!editor) return
    const id = buttonId(editor)
    setEditor(null)
    requestAnimationFrame(() => document.getElementById(id)?.focus())
  }
  const openEditor = (next: Editor) => {
    setEditor(next)
    if (next.kind === 'add-head') setClosed((s) => new Set([...s].filter((id) => id !== next.categoryId)))
  }
  const onSaved = () => {
    closeEditor()
    void refresh()
  }
  const search = (text: string) =>
    leaving(() => {
      setQ(text)
      if (urlQ) showCategory(selected ? String(selected.id) : ALL) // drop ?q=, so the same search result can be opened again
    })

  const shown = filterCategories(list, selected?.id ?? null, q)
  const totals = countAll(shown)
  const allOpen = shown.every((c) => !closed.has(c.id))
  const toggle = (id: number) =>
    leaving(() =>
      setClosed((s) => {
        const next = new Set(s)
        if (!next.delete(id)) next.add(id)
        return next
      }),
    )

  // Dropdown counts: search applied, category not.
  const matches = filterCategories(list, null, q)
  const options = [
    { value: ALL, label: `All categories (${countAll(matches).heads})` },
    ...list.map((c) => ({ value: String(c.id), label: `${c.name} (${matches.find((m) => m.id === c.id)?.heads.length ?? 0})` })),
  ]
  // Search can hide heads, so forms get the category as it really is.
  const edited = editor && editor.kind !== 'new-category' ? list.find((c) => c.id === editor.categoryId) : undefined
  const form = { onSaved, onClose: closeEditor }
  const filtered = !!q.trim() || !!selected

  return (
    <>
      <PageHeader title="Expense Cost Heads" subtitle="Expense categories, their heads and items. One list for all hotels.">
        <Button icon={LuFileText} onClick={() => leaving(() => router.push(`${PATH}/pdf${selected ? `?category=${selected.id}` : ''}`))}>
          PDF
        </Button>
        <Button id={buttonId({ kind: 'new-category' })} variant="primary" icon={LuPlus} disabled={!data} onClick={() => openEditor({ kind: 'new-category' })}>
          Add category
        </Button>
      </PageHeader>

      {data && (
        <div className="mb-4 grid gap-3.5 md:grid-cols-3">
          <StatCard icon={LuFolderTree} tone="brand" label="Categories" value={fmtWhole(totals.categories)} hint={label} />
          <StatCard icon={LuListTree} tone="info" label="Expense heads" value={fmtWhole(totals.heads)} hint={q.trim() ? 'Matching the search' : 'In the selection'} />
          <StatCard icon={LuTag} tone="violet" label="Expense items" value={fmtWhole(totals.items)} hint="Across these heads" />
        </div>
      )}

      <div className="card mb-4 flex flex-wrap items-center gap-2.5 px-3.5 py-3">
        <SearchBox value={q} onChange={search} placeholder="Search category, head or item" className="w-full sm:w-80" />
        <Select label="Category" value={selected ? String(selected.id) : ALL} onChange={(id) => leaving(() => showCategory(id))} options={options} clearTo={ALL} className="w-full sm:w-72" />
        {shown.length > 0 && (
          <Button size="sm" icon={allOpen ? LuChevronsDownUp : LuChevronsUpDown} onClick={() => leaving(() => setClosed(allOpen ? new Set(shown.map((c) => c.id)) : new Set<number>()))} className="sm:ml-auto">
            {allOpen ? 'Collapse all' : 'Expand all'}
          </Button>
        )}
      </div>

      {!data ? (
        loading ? (
          <ListSkeleton />
        ) : (
          <NoData error icon={LuTriangleAlert} text="Could not load the expense heads" hint="Check that the backend is running.">
            <Button size="sm" onClick={refresh}>
              Try again
            </Button>
          </NoData>
        )
      ) : shown.length > 0 ? (
        shown.map((c) => (
          <ExpenseCategoryCard
            key={c.id}
            category={c}
            all={list}
            q={q}
            open={!closed.has(c.id)}
            onToggle={() => toggle(c.id)}
            deleting={editor?.kind === 'delete-category' && editor.categoryId === c.id}
            onEdit={openEditor}
            onCancel={closeEditor}
            onDeleted={() => {
              if (selected?.id === c.id) showCategory(ALL)
              onSaved()
            }}
          />
        ))
      ) : filtered ? (
        <NoData icon={LuSearch} text="No results match your search">
          <Button
            size="sm"
            onClick={() =>
              leaving(() => {
                setQ('')
                showCategory(ALL)
              })
            }
          >
            Clear search
          </Button>
        </NoData>
      ) : (
        <NoData icon={LuInbox} text="No categories yet" hint="Add a category, then add expense heads to it." />
      )}

      {editor?.kind === 'new-category' && <CategoryForm {...form} category={null} all={list} />}
      {editor?.kind === 'edit-category' && edited && <CategoryForm {...form} category={edited} all={list} />}
      {editor?.kind === 'add-head' && edited && <HeadForm {...form} category={edited} head={null} />}
      {editor?.kind === 'edit-head' && edited && <HeadForm {...form} category={edited} head={edited.heads.find((h) => h.id === editor.headId) ?? null} />}
    </>
  )
}
