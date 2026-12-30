// Mirrors the backend's responses and inputs (services/expenseCostHeadService.ts, schemas/expenseCostHead.schema.ts).

export interface ExpenseHead {
  id: number
  name: string
  items: string[]
}

export interface ExpenseCategory {
  id: number
  name: string
  heads: ExpenseHead[]
}

export interface CategoryInput {
  name: string
}

export interface HeadInput {
  name: string
  items: string[]
}
