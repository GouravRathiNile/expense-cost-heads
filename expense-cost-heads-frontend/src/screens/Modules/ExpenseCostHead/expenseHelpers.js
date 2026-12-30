/** Text contains the search term (case ignored). */
const hit = (text, term) => String(text || '').toLowerCase().includes(term)

/**
 * Filter categories by the selected category and the search text.
 *  - category name matches → all its heads
 *  - else only heads whose name or any expense item matches
 * While searching, categories with no heads left are dropped (without a search, empty categories stay so you can add heads).
 */
export const filterCategories = (list, category, search) => {
  const term = String(search || '').trim().toLowerCase()
  return (list || [])
    .filter((c) => !category || c.category === category)
    .map((c) => {
      if (!term || hit(c.category, term)) return c
      return { ...c, heads: (c.heads || []).filter((h) => hit(h.expenseHead, term) || (h.expenses || []).some((e) => hit(e, term))) }
    })
    .filter((c) => !term || (c.heads || []).length > 0)
}

/** Totals for the summary cards. */
export const countAll = (cats) => ({
  categories: cats.length,
  heads: cats.reduce((n, c) => n + c.heads.length, 0),
  expenses: cats.reduce((n, c) => n + c.heads.reduce((m, h) => m + (h.expenses || []).length, 0), 0),
})

/** Split text into [{ text, match }] parts for highlighting the search term. */
export const splitMatch = (text, search) => {
  const s = String(text ?? '')
  const term = String(search || '').trim()
  if (!term) return [{ text: s, match: false }]
  const out = []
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
