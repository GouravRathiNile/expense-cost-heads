import { describe, expect, it } from 'vitest'
import { MAX_NAME_LENGTH } from '../src/config/constants.js'
import { categorySchema, headSchema, idParamSchema } from '../src/schemas/expenseCostHead.schema.js'
import { camelizeRow } from '../src/utils/case.js'
import { headInput } from './helpers/fixtures.js'

const messageOf = (r: { success: boolean; error?: { issues: { message: string }[] } }) => r.error?.issues[0]?.message

describe('expense cost head schemas', () => {
  it('trims names', () => {
    expect(categorySchema.parse({ name: '  Rooms ' })).toEqual({ name: 'Rooms' })
    expect(headSchema.parse(headInput({ name: ' Ice ', items: [' Ice Cube '] }))).toEqual({ name: 'Ice', items: ['Ice Cube'] })
  })

  it('rejects empty, missing, too long and unknown input', () => {
    expect(messageOf(categorySchema.safeParse({ name: '   ' }))).toBe('Category name is required')
    expect(messageOf(categorySchema.safeParse({}))).toBe('Category name is required')
    expect(categorySchema.safeParse({ name: 'x'.repeat(MAX_NAME_LENGTH) }).success).toBe(true)
    expect(categorySchema.safeParse({ name: 'x'.repeat(MAX_NAME_LENGTH + 1) }).success).toBe(false)
    expect(categorySchema.safeParse({ name: 'a\0b' }).success).toBe(false)
    expect(categorySchema.safeParse({ name: 'Rooms', id: 5 }).success).toBe(false)
  })

  it('accepts a head without items but not repeated items', () => {
    expect(headSchema.safeParse(headInput({ items: [] })).success).toBe(true)
    expect(messageOf(headSchema.safeParse(headInput({ items: ['Toilet roll', ' Toilet Roll'] })))).toBe('The same expense item is in the list twice')
  })

  it('accepts only positive whole ids', () => {
    expect(idParamSchema.parse({ id: '12' })).toEqual({ id: 12 })
    for (const id of ['0', '-1', '1.5', 'abc', '99999999999']) expect(idParamSchema.safeParse({ id }).success).toBe(false)
  })
})

it('camelizes row keys', () => {
  expect(camelizeRow({ category_id: 1, name: 'a_b' })).toEqual({ categoryId: 1, name: 'a_b' })
})
