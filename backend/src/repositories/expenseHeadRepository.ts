import type { Queryable } from '../config/database.js'
import { camelizeRow } from '../utils/case.js'

export interface ExpenseHead {
  id: number
  categoryId: number
  name: string
}

export const expenseHeadRepository = {
  async list(db: Queryable): Promise<ExpenseHead[]> {
    const { rows } = await db.query('SELECT id, category_id, name FROM expense_heads ORDER BY id')
    return rows.map((r) => camelizeRow<ExpenseHead>(r))
  },

  async create(db: Queryable, categoryId: number, name: string): Promise<ExpenseHead> {
    const { rows } = await db.query('INSERT INTO expense_heads (category_id, name) VALUES ($1, $2) RETURNING id, category_id, name', [categoryId, name])
    return camelizeRow<ExpenseHead>(rows[0])
  },

  /** Also locks the head until the transaction ends, so two saves of the same head run one after the other. */
  async rename(db: Queryable, id: number, name: string): Promise<ExpenseHead | null> {
    const { rows } = await db.query('UPDATE expense_heads SET name = $2, updated_at = now() WHERE id = $1 RETURNING id, category_id, name', [id, name])
    return rows[0] ? camelizeRow<ExpenseHead>(rows[0]) : null
  },

  /** Its items are deleted with it (ON DELETE CASCADE). */
  async remove(db: Queryable, id: number): Promise<boolean> {
    const { rowCount } = await db.query('DELETE FROM expense_heads WHERE id = $1', [id])
    return rowCount === 1
  },
}
