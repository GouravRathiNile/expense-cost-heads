import type { CategoryInput, ExpenseCategory, ExpenseHead, HeadInput } from '../types/api'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4000/api'

/** An error whose message can be shown to the user. */
class ApiError extends Error {}

export const errorText = (err: unknown) => (err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(API_URL + path, {
      method,
      cache: 'no-store',
      ...(body !== undefined && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    })
  } catch {
    throw new ApiError('Could not reach the server. Check that it is running and try again.')
  }
  if (!res.ok) {
    const json = await res.json().catch(() => null)
    throw new ApiError(json?.error?.message || 'Something went wrong. Please try again.')
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

/** Every backend call goes through here. */
export const api = {
  listCategories: () => request<ExpenseCategory[]>('GET', '/expense-categories'),
  createCategory: (input: CategoryInput) => request<{ id: number; name: string }>('POST', '/expense-categories', input),
  renameCategory: (id: number, input: CategoryInput) => request<{ id: number; name: string }>('PATCH', `/expense-categories/${id}`, input),
  deleteCategory: (id: number) => request<void>('DELETE', `/expense-categories/${id}`),
  createHead: (categoryId: number, input: HeadInput) => request<ExpenseHead>('POST', `/expense-categories/${categoryId}/heads`, input),
  updateHead: (id: number, input: HeadInput) => request<ExpenseHead>('PUT', `/expense-heads/${id}`, input),
  deleteHead: (id: number) => request<void>('DELETE', `/expense-heads/${id}`),
}
