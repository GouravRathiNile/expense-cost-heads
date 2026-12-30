import { mockRequest, globalFailRate } from '../../Common/fakeApi'
import { EXPENSE_HEADS } from './expenseHeadsData'

// Dummy service for the "Expense Cost Head" module: category → expense heads → expense items.
// Starts from expenseHeadsData.js; add / edit / delete change the in-memory copy (until the page reloads).
// Heads and items are addressed by their index (names can repeat in the HotelOps data).

const fail = (errorMessage = 'Save failed!') => ({ failRate: globalFailRate(), errorMessage })

let DATA = structuredClone(EXPENSE_HEADS)

const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase()
const clash = (names, name, skip = -1) => names.some((x, i) => i !== skip && same(x, name))
const dup = (what) => Promise.reject(new Error(`This ${what} already exists`))
const cat = (name) => DATA.find((c) => c.category === name)
/** Run a change after the fake delay (a failed request changes nothing). */
const save = (change, msg) => mockRequest({ success: true }, 500, fail(msg)).then((res) => (change(), res))

// TODO: API – GET expense cost heads (all categories with heads + items)
export const getHeads = () => mockRequest(DATA, 400, fail('Failed to load data'))

// ---- Categories ----
// TODO: API – POST category { name }
export const addCategory = (name) => {
  const n = name.trim()
  if (clash(DATA.map((c) => c.category), n)) return dup('category')
  return save(() => DATA.push({ category: n, heads: [] }))
}
// TODO: API – PUT category { oldName, name }
export const renameCategory = (oldName, name) => {
  const n = name.trim()
  const i = DATA.findIndex((c) => c.category === oldName)
  if (clash(DATA.map((c) => c.category), n, i)) return dup('category')
  return save(() => (DATA[i] = { ...DATA[i], category: n }))
}
// TODO: API – DELETE category { name } – its heads and items go with it.
export const removeCategory = (name) => save(() => (DATA = DATA.filter((c) => c.category !== name)), 'Delete failed!')

// ---- Expense heads (inside a category), saved together with their items ----
// TODO: API – POST head (index null) / PUT head { category, index, name, items } – the head's name and its full item list in one call.
export const saveHead = (category, index, { name, items }) => {
  const n = name.trim()
  const c = cat(category)
  if (clash(c.heads.map((h) => h.expenseHead), n, index ?? -1)) return dup('expense head')
  const list = items.map((x) => x.trim()).filter(Boolean)
  if (list.some((x, i) => clash(list, x, i))) return dup('expense item')
  return save(() => {
    const head = { expenseHead: n, expenses: list }
    if (index == null) c.heads.push(head)
    else c.heads[index] = head
  })
}
// TODO: API – DELETE head { category, index } – its items go with it.
export const removeHead = (category, index) => save(() => cat(category).heads.splice(index, 1), 'Delete failed!')
