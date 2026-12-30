import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LuChevronDown, LuChevronsDownUp, LuChevronsUpDown, LuFileText, LuFolderPlus, LuFolderTree, LuListTree, LuPencil, LuPlus, LuReceiptText, LuTags, LuTrash2 } from 'react-icons/lu'
import { ActionPill, Button, ConfirmDialog, Loader, Modal, NameModal, NoData, ScreenHeader, SearchBox, Select, StatCard, TextBox } from '../../../components'
import useFetch from '../../../hooks/useFetch'
import { addCategory, getHeads, removeCategory, removeHead, renameCategory, saveHead } from '../../../services/Modules/ExpenseCostHead/expenseCostHead'
import { fmtWhole } from '../../../theme/theme'
import { countAll, filterCategories, splitMatch } from './expenseHelpers'

const ALL = 'all'
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

/** Text with the search term highlighted (bold, primary colour). */
function Mark({ text, q }) {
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

let itemSeq = 0
const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase()

/**
 * One popup for a whole head row: head name + all its items (edit in place, delete, add) and Delete head.
 * Add mode (head = null): same popup, empty. Everything is saved together with one Save. Mounted only while open.
 */
function HeadModal({ category, head, names, onClose, onSaved, onDelete }) {
  const edit = !!head
  const [name, setName] = useState(head?.expenseHead || '')
  const [items, setItems] = useState(() => (head?.expenses || []).map((t) => ({ id: itemSeq++, text: t })))
  const [draft, setDraft] = useState('')
  const [errors, setErrors] = useState({}) // { name, draft, [id]: text }
  const [saving, setSaving] = useState(false)

  const dupOf = (text, id) => items.some((x) => x.id !== id && same(x.text, text))
  const addDraft = () => {
    const t = draft.trim()
    if (!t) return
    if (dupOf(t)) return setErrors((e) => ({ ...e, draft: 'Already in the list' }))
    setItems((l) => [...l, { id: itemSeq++, text: t }])
    setDraft('')
  }
  const setItem = (id, text) => {
    setItems((l) => l.map((x) => (x.id === id ? { ...x, text } : x)))
    setErrors((e) => ({ ...e, [id]: '' }))
  }

  const save = async () => {
    const e = {}
    const n = name.trim()
    if (!n) e.name = 'Expense head name is required'
    else if (names.some((x) => same(x, n) && !same(x, head?.expenseHead))) e.name = 'This expense head already exists'
    items.forEach((x) => {
      if (!x.text.trim()) e[x.id] = 'Enter a name or remove this item'
      else if (dupOf(x.text, x.id)) e[x.id] = 'Repeated item'
    })
    if (draft.trim()) e.draft = 'Press Add (or clear this box) before saving'
    if (Object.keys(e).length) return setErrors(e)
    setSaving(true)
    try {
      await saveHead(category, edit ? head._i : null, { name: n, items: items.map((x) => x.text) })
      toast.success(edit ? 'Expense head updated!' : 'Expense head added!')
      onSaved()
    } catch (err) {
      toast.error(err?.message || 'Save failed!') // popup stays open with the changes
    } finally {
      setSaving(false)
    }
  }

  const changed = name.trim() !== (head?.expenseHead || '') || items.map((x) => x.text.trim()).join('\u0001') !== (head?.expenses || []).join('\u0001')

  return (
    <Modal
      open
      onClose={saving ? undefined : onClose}
      size="md"
      title={edit ? 'Edit Expense Head' : 'Add Expense Head'}
      subtitle={`In ${category}`}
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

/**
 * One category card: header (click = collapse / expand) with + Head / Edit / Delete,
 * one row per head: name | item chips | one Edit button (opens HeadModal for the head and all its items).
 */
function CategoryCard({ c, q, open, onToggle, act }) {
  const items = c.heads.reduce((n, h) => n + (h.expenses || []).length, 0)
  return (
    <section className="mb-4 overflow-hidden rounded-2xl border border-borderSoft bg-surface shadow-card">
      <header className={`flex flex-wrap items-center gap-3 px-5 py-3 ${open ? 'border-b border-borderSoft' : ''}`}>
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-infoSoft text-info">
            <LuFolderTree size={17} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-bold text-textStrong">
              <Mark text={c.category} q={q} />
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
                <li key={h._i} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 px-5 py-3 transition-colors hover:bg-background md:grid-cols-[minmax(0,300px)_1fr_auto] md:gap-5">
                  <p className="min-w-0 text-sm font-semibold text-textStrong">
                    <Mark text={h.expenseHead} q={q} />
                  </p>
                  <div className="col-span-2 row-start-2 flex flex-wrap content-start gap-1.5 md:col-span-1 md:row-start-auto">
                    {(h.expenses || []).length > 0 ? (
                      h.expenses.map((e, ei) => (
                        <span key={`${e}-${ei}`} className="rounded-lg border border-borderSoft bg-segBg px-2.5 py-1 text-xs font-medium text-text">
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

/**
 * Expense Cost Heads: category → expense heads → expense items, with add / edit / delete at every level (popups).
 * ?category= keeps the selected category. Data from the (dummy) service.
 */
export default function ExpenseCostHeads() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [collapsed, setCollapsed] = useState(() => new Set()) // category names that are closed
  const [modal, setModal] = useState(null) // category popup: { kind: 'category', c?, edit? }
  const [headModal, setHeadModal] = useState(null) // { c, h | null } – head + its items
  const [confirm, setConfirm] = useState(null) // { kind: 'category' | 'head', c, h? }
  const [busy, setBusy] = useState(false)

  const { data, refresh } = useFetch(() => getHeads(), [], { initialData: null })
  // Each head keeps its index (_i) so search filtering does not lose which head it is.
  const list = useMemo(() => (data || []).map((c) => ({ ...c, heads: (c.heads || []).map((h, i) => ({ ...h, _i: i })) })), [data])
  const categories = list.map((c) => c.category)
  const category = categories.includes(params.get('category')) ? params.get('category') : ''
  const setCategory = (k) => setParams(k === ALL || !k ? {} : { category: k }, { replace: true })

  const shown = useMemo(() => filterCategories(list, category, q), [list, category, q])
  const totals = countAll(shown)
  const allOpen = shown.every((c) => !collapsed.has(c.category))
  const toggle = (name) =>
    setCollapsed((s) => {
      const next = new Set(s)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })

  // Per-category match counts for the dropdown (search applied, category not).
  const matchCount = useMemo(() => Object.fromEntries(filterCategories(list, '', q).map((c) => [c.category, c.heads.length])), [list, q])
  const allCount = Object.values(matchCount).reduce((n, v) => n + v, 0)
  const navItems = [{ key: ALL, label: 'All categories', count: allCount }, ...categories.map((c) => ({ key: c, label: c, count: matchCount[c] || 0 }))]
  const current = category || ALL

  const full = (c) => list.find((x) => x.category === c.category) // unfiltered category (search may hide heads / items)

  // Open popups / confirms
  const act = {
    addCategory: () => setModal({ kind: 'category' }),
    editCategory: (c) => setModal({ kind: 'category', c, edit: c.category }),
    deleteCategory: (c) => setConfirm({ kind: 'category', c }),
    addHead: (c) => setHeadModal({ c, h: null }),
    editHead: (c, h) => setHeadModal({ c, h: full(c).heads[h._i] }), // full item list, even while searching
    deleteHead: (c, h) => setConfirm({ kind: 'head', c, h }),
  }

  // Category popup texts + save call.
  const modalProps = modal && {
    what: 'Category',
    title: modal.edit ? 'Edit Category' : 'Add Category',
    subtitle: modal.edit ? 'Its expense heads and items stay as they are.' : 'Add expense heads to it after saving.',
    placeholder: 'e.g. Rooms',
    names: categories,
    onSave: (n) => (modal.edit ? renameCategory(modal.edit, n) : addCategory(n)),
    onSaved: (n) => {
      if (modal.edit && category === modal.edit) setCategory(n) // keep the renamed category selected
    },
  }

  const confirmText = (() => {
    if (!confirm) return {}
    const { kind, c, h } = confirm
    if (kind === 'category') {
      const fc = full(c)
      const items = fc.heads.reduce((n, x) => n + (x.expenses || []).length, 0)
      return {
        title: 'Delete this category?',
        message: fc.heads.length ? `"${c.category}" with its ${plural(fc.heads.length, 'head', 'heads')} and ${plural(items, 'item', 'items')} will be deleted.` : `"${c.category}" will be deleted.`,
      }
    }
    const n = (h.expenses || []).length
    return { title: 'Delete this expense head?', message: n ? `"${h.expenseHead}" with its ${plural(n, 'item', 'items')} will be deleted.` : `"${h.expenseHead}" will be deleted.` }
  })()

  const doDelete = async () => {
    const { kind, c, h } = confirm
    setBusy(true)
    try {
      if (kind === 'category') {
        await removeCategory(c.category)
        if (category === c.category) setCategory(ALL)
      } else {
        await removeHead(c.category, h._i)
        setHeadModal(null) // delete started from the head popup
      }
      toast.success(kind === 'category' ? 'Category deleted!' : 'Expense head deleted!')
      setConfirm(null)
      refresh()
    } catch (e) {
      toast.error(e?.message || 'Delete failed!')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <ScreenHeader
        title="Expense Cost Heads"
        highlight={category || 'All categories'}
        subtitle={`${plural(totals.heads, 'head', 'heads')} · ${totals.expenses} expense items`}
      >
        <Button size="md" variant="info" icon={LuFileText} onClick={() => navigate('/expense-cost-head/pdf', { state: { category } })}>
          PDF
        </Button>
        <Button size="md" icon={LuFolderPlus} onClick={act.addCategory}>
          Add Category
        </Button>
      </ScreenHeader>

      {/* Toolbar (same as the other list pages): category dropdown left, search + expand / collapse right */}
      <div className="mb-4 flex flex-col gap-2 rounded-2xl border border-borderSoft bg-surface p-3 shadow-card sm:flex-row sm:flex-wrap sm:items-center">
        <Select
          size="sm"
          icon={LuFolderTree}
          value={current}
          onChange={(v) => v && setCategory(v)}
          options={navItems.map((it) => ({ label: `${it.label} (${it.count})`, value: it.key }))}
          placeholder="Category"
          className="w-full sm:w-72"
        />
        <span className="hidden flex-1 md:block" />
        <SearchBox value={q} onChange={setQ} placeholder="Search category, head or expense item" className="w-full sm:w-80" />
        {shown.length > 0 && (
          <Button size="sm" variant="outline" icon={allOpen ? LuChevronsDownUp : LuChevronsUpDown} onClick={() => setCollapsed(allOpen ? new Set(shown.map((c) => c.category)) : new Set())}>
            {allOpen ? 'Collapse all' : 'Expand all'}
          </Button>
        )}
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard icon={LuFolderTree} tone="info" label="Categories" value={fmtWhole(totals.categories)} caption={category || 'All categories'} />
        <StatCard icon={LuListTree} tone="violet" label="Expense heads" value={fmtWhole(totals.heads)} caption={q ? 'Matching the search' : 'In the selection'} />
        <StatCard icon={LuTags} tone="teal" label="Expense items" value={fmtWhole(totals.expenses)} caption="Across all heads" />
      </div>

      {data === null ? (
        <Loader />
      ) : shown.length === 0 ? (
        <NoData icon={LuReceiptText} text="No expense heads found" subtitle={q ? `Nothing matches “${q.trim()}”` : undefined} />
      ) : (
        <div>
          {shown.map((c) => (
            <CategoryCard key={c.category} c={c} q={q} open={!collapsed.has(c.category)} onToggle={() => toggle(c.category)} act={act} />
          ))}
        </div>
      )}

      {modalProps && (
        <NameModal
          {...modalProps}
          edit={modal.edit}
          onClose={() => setModal(null)}
          onSaved={(n) => {
            modalProps.onSaved?.(n)
            setModal(null)
            refresh()
          }}
        />
      )}

      {headModal && (
        <HeadModal
          category={headModal.c.category}
          head={headModal.h}
          names={full(headModal.c).heads.map((x) => x.expenseHead)}
          onClose={() => setHeadModal(null)}
          onSaved={() => {
            setHeadModal(null)
            refresh()
          }}
          onDelete={() => act.deleteHead(headModal.c, headModal.h)}
        />
      )}

      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={doDelete} loading={busy} danger confirmText="Delete" {...confirmText} />
    </div>
  )
}
