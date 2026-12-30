import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { runMigrations } from '../src/config/migrator.js'
import type { CategoryWithHeads } from '../src/services/expenseCostHeadService.js'
import { headInput } from './helpers/fixtures.js'
import { startTestApi } from './helpers/integration.js'

let t: Awaited<ReturnType<typeof startTestApi>>
beforeAll(async () => {
  t = await startTestApi()
}, 30_000)
afterAll(() => t?.db.end())

const list = async (): Promise<CategoryWithHeads[]> => (await t.api.get('/api/expense-categories').expect(200)).body
const find = async (id: number) => (await list()).find((c) => c.id === id)
const newCategory = async (name: string): Promise<number> => (await t.api.post('/api/expense-categories').send({ name }).expect(201)).body.id

describe('seed data', () => {
  it('has every category, head and item in the original order', async () => {
    const cats = await list()
    expect(cats.map((c) => c.name)).toEqual([
      'Admin & General', 'Engineering', 'Food & Beverage', 'Guest Laundry', 'Guest Transport', 'Health Club',
      'Information Technology', 'Rooms', 'Sales & Marketing', 'SPA & Salon', 'Utility',
    ])
    const heads = cats.flatMap((c) => c.heads)
    expect(heads).toHaveLength(176)
    expect(heads.flatMap((h) => h.items)).toHaveLength(671)
    expect(cats[0]?.heads[0]).toMatchObject({ name: 'Employee Housing', items: ['Staff Accommodation'] })
    expect(cats[0]?.heads[6]?.items).toEqual(['Amex', 'Visa', 'Master Card', 'Maestro', 'Rupay', 'Diners Club'])
  })

  it('is not added again when migrations run again', async () => {
    expect(await runMigrations(t.db)).toEqual([])
    expect(await list()).toHaveLength(11)
  })
})

describe('categories', () => {
  it('adds, renames and deletes', async () => {
    const id = await newCategory('  Banquets ')
    expect(await find(id)).toEqual({ id, name: 'Banquets', heads: [] })
    await t.api.patch(`/api/expense-categories/${id}`).send({ name: 'BANQUETS' }).expect(200)
    expect((await find(id))?.name).toBe('BANQUETS')
    await t.api.delete(`/api/expense-categories/${id}`).expect(204)
    expect(await find(id)).toBeUndefined()
  })

  it('refuses a name that exists, whatever the case', async () => {
    const res = await t.api.post('/api/expense-categories').send({ name: 'rooms' }).expect(409)
    expect(res.body.error.message).toBe('This category already exists')
    const id = await newCategory('Parking')
    await t.api.patch(`/api/expense-categories/${id}`).send({ name: 'ROOMS' }).expect(409)
  })

  it('lets only one of two equal adds through', async () => {
    const add = () => t.api.post('/api/expense-categories').send({ name: 'Same Time' })
    const results = await Promise.all([add(), add()])
    expect(results.map((r) => r.status).sort()).toEqual([201, 409])
  })
})

describe('expense heads', () => {
  it('saves a head with its items, keeps the order and replaces the list on edit', async () => {
    const cat = await newCategory('Heads')
    const { body } = await t.api.post(`/api/expense-categories/${cat}/heads`).send(headInput()).expect(201)
    expect((await find(cat))?.heads).toEqual([{ id: body.id, ...headInput() }])

    const next = { name: 'Stationery', items: ['Pencil', 'Eraser', 'ball pen'] }
    await t.api.put(`/api/expense-heads/${body.id}`).send(next).expect(200)
    expect((await find(cat))?.heads).toEqual([{ id: body.id, ...next }])

    await t.api.delete(`/api/expense-heads/${body.id}`).expect(204)
    expect((await find(cat))?.heads).toEqual([])
  })

  it('allows the same head name in another category but not twice in one', async () => {
    const [a, b] = [await newCategory('One'), await newCategory('Two')]
    await t.api.post(`/api/expense-categories/${a}/heads`).send(headInput()).expect(201)
    await t.api.post(`/api/expense-categories/${b}/heads`).send(headInput()).expect(201)
    const res = await t.api.post(`/api/expense-categories/${a}/heads`).send(headInput({ name: 'PRINTING AND STATIONERY' })).expect(409)
    expect(res.body.error.message).toBe('This expense head already exists')
  })

  it('changes nothing when an edit is refused', async () => {
    const cat = await newCategory('Rollback')
    await t.api.post(`/api/expense-categories/${cat}/heads`).send(headInput({ name: 'A' })).expect(201)
    const b = await t.api.post(`/api/expense-categories/${cat}/heads`).send(headInput({ name: 'B' })).expect(201)
    const before = await find(cat)
    await t.api.put(`/api/expense-heads/${b.body.id}`).send({ name: 'a', items: ['Other'] }).expect(409)
    await t.api.put(`/api/expense-heads/${b.body.id}`).send({ name: 'B', items: ['x', 'X'] }).expect(400)
    expect(await find(cat)).toEqual(before)
  })

  it('deletes heads and items with their category', async () => {
    const cat = await newCategory('Cascade')
    const { body } = await t.api.post(`/api/expense-categories/${cat}/heads`).send(headInput()).expect(201)
    await t.api.delete(`/api/expense-categories/${cat}`).expect(204)
    const { rows } = await t.db.query('SELECT 1 FROM expense_items WHERE head_id = $1', [body.id])
    expect(rows).toEqual([])
  })
})

describe('bad requests', () => {
  it('answers 404 for things that are gone', async () => {
    await t.api.patch('/api/expense-categories/999999').send({ name: 'X' }).expect(404)
    await t.api.delete('/api/expense-categories/999999').expect(404)
    await t.api.post('/api/expense-categories/999999/heads').send(headInput()).expect(404)
    await t.api.put('/api/expense-heads/999999').send(headInput()).expect(404)
    await t.api.delete('/api/expense-heads/999999').expect(404)
    await t.api.get('/api/nothing').expect(404)
  })

  it('answers 400 for bad ids, broken JSON and no body', async () => {
    await t.api.delete('/api/expense-heads/abc').expect(400)
    await t.api.post('/api/expense-categories').set('Content-Type', 'application/json').send('{"name":').expect(400)
    await t.api.post('/api/expense-categories').expect(400)
  })
})
