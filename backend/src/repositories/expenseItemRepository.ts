import type { Queryable } from '../config/database.js'
import { camelizeRow } from '../utils/case.js'

export interface ExpenseItem {
  headId: number
  name: string
}

export const expenseItemRepository = {
  async list(db: Queryable): Promise<ExpenseItem[]> {
    const { rows } = await db.query('SELECT head_id, name FROM expense_items ORDER BY head_id, position')
    return rows.map((r) => camelizeRow<ExpenseItem>(r))
  },

  /** Replaces the head's whole item list. Run it inside a transaction. */
  async replaceForHead(db: Queryable, headId: number, names: string[]): Promise<void> {
    await db.query('DELETE FROM expense_items WHERE head_id = $1', [headId])
    await db.query(
      `INSERT INTO expense_items (head_id, name, position)
       SELECT $1, name, ord - 1 FROM unnest($2::text[]) WITH ORDINALITY AS t (name, ord)`,
      [headId, names],
    )
  },
}
