# Expense Cost Heads Frontend

Expense Cost Heads module baikalsphere-web se copy karke alag project banaya gaya hai.
Wahi theme, shared components, layout (Sidebar / Topbar), login aur folder structure. Sirf Expense Cost Heads module rakha hai.

Chalane ke liye:  npm install  →  npm run dev

Copy mein badlav (asli project mein kuch nahi chheda):
- src/screens/Modules/modulesList.js – sirf Expense Cost Heads module.
- src/services/Common/common.js – baaki modules ke badge counts hataye (Expense Cost Heads ka badge nahi hai).
- package.json / package-lock.json – name "expense-cost-heads-frontend".
- Doosre modules ke screens / services, scripts/, dist, node_modules, .git copy nahi kiye.
- flow.txt / structure.txt asli project ke hain – inme doosre modules ka zikr bhi hai.

---

# Baikalsphere

Web version of the Baikalsphere hotel-operations app. React 18 + Vite, react-router-dom v6, Tailwind CSS.
All data is dummy for now (`src/services/`); no real API is called.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run lint
```

- `/` — Home: module tiles (from `src/screens/Modules/modulesList.js`)
- `/login` — dummy sign-in: no validation yet, **Sign in** goes straight to Home (`src/services/Auth/auth.js`, TODO: API). Every other page needs a login.
- `/profile` — account details, light/dark/system theme, sign out.
- **Developer options** (Profile page, only in `npm run dev`): change OrganizationID (3 Corporate / 5 Hotel), IsCanShare (0/1) and UserType to test role conditions.
- Error testing: in the browser console run `window.__MOCK_FAIL_RATE__ = 0.5` so mock calls that use `globalFailRate()` fail half the time.

## Folder structure

```text
src/
  main.jsx, App.jsx, routes.jsx     app entry + route merge (auto-loads screens/Modules/*/routes.jsx)
  theme/theme.js                    COLORS, TAG_VARIANTS, toNum / fmtParen / fmtSigned / fmtWhole / fmtNum / isEmpty / getTableTotals
  context/AuthContext.jsx           dummy login session, userInfo, organizationList, useAuth()
  context/ThemeContext.jsx          light / dark / system theme, useTheme()
  layout/                           AppLayout, Sidebar, Topbar (with dev switcher)
  components/                       shared UI – import from 'src/components'
  hooks/                            useIsMobile, useFetch, useBadgeCounts
  screens/                          every screen in its own folder
    Home/Home.jsx                   Home (module tiles)
    Login/Login.jsx                 sign-in page
    Profile/Profile.jsx             account + preferences
    Modules/modulesList.js          list of modules (Home tiles + Sidebar + module search)
    Modules/<ModuleName>/           one folder per module
  services/                         dummy data now, real API later
    Common/fakeApi.js, common.js    mockRequest + badge counts
    Auth/auth.js                    login, user, organizations
    Notifications/notifications.js  header bell
    Modules/<ModuleName>/           one service per module (same name as screens/Modules)
  utils/share.js, pdf.js            screenshot/text share, PDF download/share
public/dummy.pdf                    local placeholder PDF
delete/                             unused files kept for reference (not built, not linted)
```

## Adding a new module

Example: an "AMC" module.

### 1. Service: `src/services/Modules/Amc/amc.js`

Name the functions after the backend endpoints and mark each one with `// TODO: API`.

```js
import { mockRequest, globalFailRate } from '../../Common/fakeApi'

const rows = [{ id: 1, vendor: 'Cool Air', amount: 21250 }]

// TODO: API – GET /amc/list
export const getList = (params) => mockRequest(rows, 600, { failRate: globalFailRate() })
// TODO: API – GET /amc/details/:id
export const getDetails = (id) => mockRequest(rows.find((r) => r.id === Number(id)))
// TODO: API – POST /amc/save
export const save = (payload) => mockRequest({ success: true })
```

### 2. Screens: `src/screens/Modules/Amc/`

```text
src/screens/Modules/Amc/
  AmcList.jsx
  AmcDetails.jsx
  routes.jsx
```

### 3. Routes: `src/screens/Modules/Amc/routes.jsx`

`src/routes.jsx` picks this file up automatically, so you don't import it anywhere.

```jsx
import { lazy } from 'react'
const AmcList = lazy(() => import('./AmcList'))
const AmcDetails = lazy(() => import('./AmcDetails'))
const PdfViewer = lazy(() => import('../../../components/PdfViewer'))

export default [
  { path: '/amc', element: <AmcList /> },
  { path: '/amc/pdf', element: <PdfViewer /> },
  { path: '/amc/:id', element: <AmcDetails /> },
]
```

### 4. Module list entry: `src/screens/Modules/modulesList.js`

```js
{ key: 'amc', label: 'AMC', icon: LuWrench, tone: 'warning',
  path: '/amc', corporatePath: '/amc/corporate', badgeKey: 'amc' }
```

- `corporatePath` is optional. It is used when `userInfo.OrganizationID === "3"`.
- `badgeKey` is optional. Add the matching count to `getBadgeCounts()` in `src/services/Common/common.js`.

## Conventions every module follows

- **Theme:** the navy theme from `UI_THEME.md`, in light and dark. Only colours from that file are allowed; `LIGHT`/`DARK` in `src/theme/theme.js` are a 1:1 copy of it. Colours are CSS variables, so write classes with token names: `bg-surface`, `bg-background`, `text-textStrong`, `text-subtle`, `border-border`, `bg-primary`, `bg-mutedFill`. Don't hard-code hex values or `bg-white`. Opacity modifiers like `bg-primary/50` don't work with these tokens; use a `*Soft` token instead.
- **Icons:** Lucide icons from `react-icons/lu`, e.g. `import { LuStore } from 'react-icons/lu'`.
- **Status tags:** use `<Tag label={status} variant={statusVariant(status)} />`.

- **Navigation:** use `navigate('/amc/1', { state: { row } })` and read it back with `useLocation().state`. This replaces mobile `route.params`. Back is `navigate(-1)`, which `ScreenHeader` does by default.
- **Lists:** every list shows `Loader` while loading, `NoData` when empty, and a `RefreshButton` (the web replacement for pull-to-refresh). `useFetch(fetcher, deps)` gives you `{ data, loading, refresh }`.
- **Tables:** use `DataTable` from `src/components`. Pass a `columns` array and the rows:

  ```jsx
  const COLUMNS = [
    { key: 'vendor', header: 'Vendor', sortable: true },
    { key: 'amount', header: 'Amount', align: 'right', sortable: true, render: (r) => fmtParen(r.amount) },
  ]
  <DataTable columns={COLUMNS} rows={rows} rowKey="id" onRowClick={openDetails}
    defaultSort={{ key: 'amount', dir: 'desc' }} itemLabel={['contract', 'contracts']} />
  ```
- **Save / approve:** show a success or error toast, then call `refresh()` for the list and `refreshBadges()` for the Home and Sidebar badges.
- **Share:** only show share buttons when `userInfo.IsCanShare === 1`. `useAuth().canShare` gives you that check. Example: `{canShare && <IconButton icon={LuShare2} … />}`.
- **Date filters:** use `DateRangePicker` (From – To with quick ranges). It edits a draft copy and only applies the values when the user presses Apply.
- **Dates:** use dayjs. Display them as `DD-MM-YYYY` or `DD MMM YYYY`, whichever the module prompt asks for.
- **Numbers:**
  - Parse with `toNum`.
  - Show amounts with `fmtParen`, which puts negatives in brackets.
  - Use `fmtWhole` for counts and `fmtNum` for up to 2 decimals.
- **Responsive:** tables scroll sideways on small screens. Card grids use `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`.
- **PDF:** `navigate('/amc/pdf', { state: { title, url, fileName } })`. The URL must allow framing and fetching from our origin, either same-origin or with CORS.
