import type { Database } from './config/database.js'
import { ExpenseCostHeadController } from './controllers/expenseCostHeadController.js'
import { createRateLimits } from './middleware/rateLimit.js'
import type { ApiDeps } from './routes/index.js'
import { ExpenseCostHeadService } from './services/expenseCostHeadService.js'

/** Composition root: the only place where services and controllers are created and wired. */
export function createContainer(db: Database): ApiDeps {
  return {
    expenseCostHeadController: new ExpenseCostHeadController(new ExpenseCostHeadService(db)),
    rateLimits: createRateLimits(),
  }
}
