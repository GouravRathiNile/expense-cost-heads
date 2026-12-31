import type { ExpenseCategory } from '../types/api'

/** Text contains the search term (case ignored). */
const hit = (text: string, term: string) => text.toLowerCase().includes(term)

/**
 * Filter categories by the selected category and the search text.
 *  - category name matches → all its heads
 *  - else only heads whose name or any expense item matches
 * While searching, categories with no heads left are dropped (without a search, empty categories stay so you can add heads).
 */
export const filterCategories = (list: ExpenseCategory[], categoryId: number | null, search: string) => {
  const term = search.trim().toLowerCase()
  return list
    .filter((c) => categoryId === null || c.id === categoryId)
    .map((c) => {
      if (!term || hit(c.name, term)) return c
      return { ...c, heads: c.heads.filter((h) => hit(h.name, term) || h.items.some((e) => hit(e, term))) }
    })
    .filter((c) => !term || c.heads.length > 0)
}

/** Totals for the summary cards. */
export const countAll = (cats: ExpenseCategory[]) => ({
  categories: cats.length,
  heads: cats.reduce((n, c) => n + c.heads.length, 0),
  items: cats.reduce((n, c) => n + c.heads.reduce((m, h) => m + h.items.length, 0), 0),
})

/** Split text into [{ text, match }] parts for highlighting the search term. */
export const splitMatch = (text: string, search: string) => {
  const s = text
  const term = search.trim()
  if (!term) return [{ text: s, match: false }]
  const out: { text: string; match: boolean }[] = []
  const lower = s.toLowerCase()
  const t = term.toLowerCase()
  let i = 0
  while (i < s.length) {
    const at = lower.indexOf(t, i)
    if (at < 0) {
      out.push({ text: s.slice(i), match: false })
      break
    }
    if (at > i) out.push({ text: s.slice(i, at), match: false })
    out.push({ text: s.slice(at, at + t.length), match: true })
    i = at + t.length
  }
  return out
}

/** The one form or question that is open on the page. */
export type Editor =
  | { kind: 'new-category' }
  | { kind: 'edit-category' | 'delete-category' | 'add-head'; categoryId: number }
  | { kind: 'edit-head'; categoryId: number; headId: number }

/** id of the button that opens an editor, so it can get the focus back when the editor closes. */
export const buttonId = (e: Editor) => [e.kind, 'categoryId' in e && e.categoryId, 'headId' in e && e.headId].filter(Boolean).join('-')
