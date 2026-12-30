import type { HeadInput } from '../../src/schemas/expenseCostHead.schema.js'

export const headInput = (over: Partial<HeadInput> = {}): HeadInput => ({ name: 'Printing and Stationery', items: ['Ball Pen', 'Pencil'], ...over })
