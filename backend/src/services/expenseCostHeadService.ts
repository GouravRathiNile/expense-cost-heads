import { type Database, withTransaction } from '../config/database.js'
import { type ExpenseCategory, expenseCategoryRepository } from '../repositories/expenseCategoryRepository.js'
import { expenseHeadRepository } from '../repositories/expenseHeadRepository.js'
import { expenseItemRepository } from '../repositories/expenseItemRepository.js'
import type { CategoryInput, HeadInput } from '../schemas/expenseCostHead.schema.js'
import { conflict, notFound, violatedConstraint } from '../utils/errors.js'

export interface HeadWithItems {
  id: number
  name: string
  items: string[]
}
export interface CategoryWithHeads extends ExpenseCategory {
  heads: HeadWithItems[]
}

const UNIQUE_VIOLATION = '23505'
const FOREIGN_KEY_VIOLATION = '23503'
const UNIQUE_NAMES: Record<string, string> = {
  expense_categories_name_key: 'category',
  expense_heads_name_key: 'expense head',
  expense_items_name_key: 'expense item',
}

/** The database decides what is a duplicate (safe when two people save together); this turns its error into a message. */
async function translateErrors<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run()
  } catch (err) {
    const what = UNIQUE_NAMES[violatedConstraint(err, UNIQUE_VIOLATION) ?? '']
    if (what) throw conflict(what)
    if (violatedConstraint(err, FOREIGN_KEY_VIOLATION) === 'expense_heads_category_id_fkey') throw notFound('category')
    throw err
  }
}

export class ExpenseCostHeadService {
  constructor(private readonly db: Database) {}

  async list(): Promise<CategoryWithHeads[]> {
    // One snapshot for the three reads, so a save in between cannot mix old and new data.
    const [categories, heads, items] = await withTransaction(this.db, async (tx) => {
      await tx.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY')
      return [await expenseCategoryRepository.list(tx), await expenseHeadRepository.list(tx), await expenseItemRepository.list(tx)] as const
    })
    const itemsByHead = Map.groupBy(items, (i) => i.headId)
    const headsByCategory = Map.groupBy(heads, (h) => h.categoryId)
    return categories.map((c) => ({
      ...c,
      heads: (headsByCategory.get(c.id) ?? []).map((h) => ({
        id: h.id,
        name: h.name,
        items: (itemsByHead.get(h.id) ?? []).map((i) => i.name),
      })),
    }))
  }

  createCategory({ name }: CategoryInput): Promise<ExpenseCategory> {
    return translateErrors(() => expenseCategoryRepository.create(this.db, name))
  }

  async renameCategory(id: number, { name }: CategoryInput): Promise<ExpenseCategory> {
    const category = await translateErrors(() => expenseCategoryRepository.rename(this.db, id, name))
    if (!category) throw notFound('category')
    return category
  }

  async deleteCategory(id: number): Promise<void> {
    if (!(await expenseCategoryRepository.remove(this.db, id))) throw notFound('category')
  }

  createHead(categoryId: number, { name, items }: HeadInput): Promise<HeadWithItems> {
    return translateErrors(() =>
      withTransaction(this.db, async (tx) => {
        const head = await expenseHeadRepository.create(tx, categoryId, name)
        await expenseItemRepository.replaceForHead(tx, head.id, items)
        return { id: head.id, name: head.name, items }
      }),
    )
  }

  updateHead(id: number, { name, items }: HeadInput): Promise<HeadWithItems> {
    return translateErrors(() =>
      withTransaction(this.db, async (tx) => {
        const head = await expenseHeadRepository.rename(tx, id, name)
        if (!head) throw notFound('expense head')
        await expenseItemRepository.replaceForHead(tx, id, items)
        return { id: head.id, name: head.name, items }
      }),
    )
  }

  async deleteHead(id: number): Promise<void> {
    if (!(await expenseHeadRepository.remove(this.db, id))) throw notFound('expense head')
  }
}
