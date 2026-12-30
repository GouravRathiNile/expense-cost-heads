import { LuReceiptText } from 'react-icons/lu'
import { CORPORATE_ORG_ID } from '../../services/Auth/auth'

/**
 * All modules shown on Home (tiles) and in the Sidebar.
 * { key, label, description, icon, tone, path, corporatePath?, badgeKey?, pages? }
 *  - tone: colour family for the icon – 'primary' | 'info' | 'success' | 'warning' | 'error' | 'violet' | 'teal' | 'pink' | 'cyan' | 'lime' | 'amber' | 'fuchsia'
 *    (every module has its own – keep them different)
 *  - corporatePath: used instead of `path` when user.OrganizationID === "3"
 *  - badgeKey: key in getBadgeCounts() (src/mock/common.js)
 *  - pages: the module's own pages, shown under it in the Sidebar (expand with the arrow).
 *      { label, icon, path, badgeKey?, exact? } – path may carry a query (?status=…); exact: highlight only on that
 *      exact path + query (no sub-pages). Otherwise the longest matching path wins (e.g. …/new beats the list).
 *      also: extra paths that highlight this page (pages that need router state, e.g. details).
 *      only: 'corporate' | 'hotel' – show the page only to corporate (OrganizationID "3") or hotel users.
 *      Add a page here when a module gets a new page that opens without router state.
 */
export const MODULES = [
  {
    key: 'ExpenseCostHead',
    label: 'Expense Cost Head',
    description: 'Expense categories, heads and items',
    icon: LuReceiptText, // mobile "cash-register" (no such icon in lucide)
    tone: 'amber',
    path: '/expense-cost-head',
    // single page → no sub pages, no badge
  },
]

/** Icon badge colours for a module tone: soft fill + solid icon (UI_THEME "Icon badge"). */
export const toneStyle = (tone = 'primary') =>
  tone === 'primary'
    ? { backgroundColor: 'var(--c-primarySoft)', borderColor: 'var(--c-primarySoftBorder)', color: 'var(--c-primary)' }
    : { backgroundColor: `var(--c-${tone}Soft)`, borderColor: `var(--c-${tone}Border)`, color: `var(--c-${tone})` }

/** Corporate users (OrganizationID "3") go to corporatePath when a module has one. */
export const resolveModulePath = (entry, userInfo) =>
  String(userInfo?.OrganizationID) === CORPORATE_ORG_ID && entry.corporatePath ? entry.corporatePath : entry.path

/** Which module (if any) owns the current pathname – used for Sidebar highlighting. */
export const findActiveModule = (pathname) =>
  MODULES.find((m) => [m.path, m.corporatePath].filter(Boolean).some((p) => pathname === p || pathname.startsWith(`${p}/`)))

/**
 * The page of `module` that is open now (for the Sidebar), or null.
 * search = location.search. A page with a query matches only when every query value is the same;
 * a missing ?status on /amc counts as the list's default (the first page).
 */
export const findActivePage = (module, pathname, search = '') => {
  const now = new URLSearchParams(search)
  let best = null
  ;(module?.pages || []).forEach((pg, i) => {
    const [path, query = ''] = pg.path.split('?')
    const want = new URLSearchParams(query)
    const sameQuery = [...want.entries()].every(([k, v]) => (now.get(k) ?? (i === 0 ? v : null)) === v)
    const hit = pg.exact ? pathname === path && sameQuery : sameQuery && (pathname === path || pathname.startsWith(`${path}/`))
    const alsoHit = (pg.also || []).find((p) => pathname === p || pathname.startsWith(`${p}/`))
    const len = hit ? path.length : alsoHit ? alsoHit.length : -1
    if (len >= 0 && (!best || len > best.len)) best = { page: pg, len }
  })
  return best?.page || null
}

/** The module's pages this user sees (only: 'corporate' | 'hotel'). */
export const pagesFor = (module, userInfo) => {
  const corp = String(userInfo?.OrganizationID) === CORPORATE_ORG_ID
  return (module?.pages || []).filter((pg) => !pg.only || (pg.only === 'corporate') === corp)
}

/** Modules whose label / description / key / page names contain the search text (case ignored). Empty text → all. */
export const searchModules = (text) => {
  const t = String(text || '').trim().toLowerCase()
  if (!t) return MODULES
  return MODULES.filter((m) => [m.label, m.description, m.key, ...(m.pages || []).map((pg) => pg.label)].some((v) => String(v || '').toLowerCase().includes(t)))
}
