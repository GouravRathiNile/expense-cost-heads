import { Router } from 'express'
import type { ExpenseCostHeadController } from '../controllers/expenseCostHeadController.js'
import type { createRateLimits } from '../middleware/rateLimit.js'

export interface ApiDeps {
  expenseCostHeadController: ExpenseCostHeadController
  rateLimits: ReturnType<typeof createRateLimits>
}

/** Every route of the API. There is no login: anyone who can reach the API can use all of them. */
export function createRoutes({ expenseCostHeadController: heads, rateLimits: { read, write } }: ApiDeps): Router {
  const router = Router()

  router.get('/health', (_req, res) => void res.json({ ok: true }))

  router.get('/expense-categories', read, heads.list)
  router.post('/expense-categories', write, heads.createCategory)
  router.patch('/expense-categories/:id', write, heads.renameCategory)
  router.delete('/expense-categories/:id', write, heads.deleteCategory)

  router.post('/expense-categories/:id/heads', write, heads.createHead)
  router.put('/expense-heads/:id', write, heads.updateHead)
  router.delete('/expense-heads/:id', write, heads.deleteHead)

  return router
}
