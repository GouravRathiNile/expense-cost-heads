import type { Queryable } from '../config/database.js'
import { camelizeRow } from '../utils/case.js'

export interface ExpenseCategory {
  id: number
  name: string
}

export const expenseCategoryRepository = {
  async list(db: Queryable): Promise<ExpenseCategory[]> {
    const { rows } = await db.query('SELECT id, name FROM expense_categories ORDER BY id')
    return rows.map((r) => camelizeRow<ExpenseCategory>(r))
  },

  async create(db: Queryable, name: string): Promise<ExpenseCategory> {
    const { rows } = await db.query('INSERT INTO expense_categories (name) VALUES ($1) RETURNING id, name', [name])
    return camelizeRow<ExpenseCategory>(rows[0])
  },

  async rename(db: Queryable, id: number, name: string): Promise<ExpenseCategory | null> {
    const { rows } = await db.query('UPDATE expense_categories SET name = $2, updated_at = now() WHERE id = $1 RETURNING id, name', [id, name])
    return rows[0] ? camelizeRow<ExpenseCategory>(rows[0]) : null
  },

  /** Its heads and items are deleted with it (ON DELETE CASCADE). */
  async remove(db: Queryable, id: number): Promise<boolean> {
    const { rowCount } = await db.query('DELETE FROM expense_categories WHERE id = $1', [id])
    return rowCount === 1
  },
}
