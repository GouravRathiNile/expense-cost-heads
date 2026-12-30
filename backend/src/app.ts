import cors from 'cors'
import express, { type Express } from 'express'
import { env } from './config/env.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { type ApiDeps, createRoutes } from './routes/index.js'

export function createApp(deps: ApiDeps): Express {
  const app = express()
  app.disable('x-powered-by')
  app.use(cors({ origin: env.FRONTEND_ORIGIN }))
  app.use(express.json({ limit: '500kb' })) // room for a head with the most items allowed
  app.use('/api', createRoutes(deps))
  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
