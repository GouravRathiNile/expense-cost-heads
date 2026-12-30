import { z } from 'zod'
import { MAX_ITEMS_PER_HEAD, MAX_NAME_LENGTH } from '../config/constants.js'

const name = (what: string) =>
  z
    .string(`${what} name is required`)
    .trim()
    .min(1, `${what} name is required`)
    .max(MAX_NAME_LENGTH, `${what} name can have at most ${MAX_NAME_LENGTH} characters`)
    .refine((v) => !v.includes('\0'), `${what} name has a character that is not allowed`)

export const idParamSchema = z.strictObject({
  id: z.coerce.number('Invalid id').int('Invalid id').min(1, 'Invalid id').max(2_147_483_647, 'Invalid id'),
})

export const categorySchema = z.strictObject({ name: name('Category') })

/** A head is saved together with its full item list. */
export const headSchema = z.strictObject({
  name: name('Expense head'),
  items: z
    .array(name('Expense item'), 'Expense items are required')
    .max(MAX_ITEMS_PER_HEAD, `An expense head can have at most ${MAX_ITEMS_PER_HEAD} items`)
    .refine((items) => new Set(items.map((x) => x.toLowerCase())).size === items.length, 'The same expense item is in the list twice'),
})

export type CategoryInput = z.infer<typeof categorySchema>
export type HeadInput = z.infer<typeof headSchema>
