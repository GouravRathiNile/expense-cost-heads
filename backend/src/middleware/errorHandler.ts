import type { ErrorRequestHandler, RequestHandler } from 'express'
import { ZodError } from 'zod'
import { AppError } from '../utils/errors.js'
import { logger } from '../utils/logger.js'

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found' } })
}

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err)

  const send = (status: number, code: string, message: string) => res.status(status).json({ error: { code, message } })

  if (err instanceof AppError) return void send(err.status, err.code, err.message)
  if (err instanceof ZodError) return void send(400, 'INVALID_INPUT', err.issues[0]?.message ?? 'Invalid input')
  // Errors from express.json(): broken JSON, body too large …
  if (err?.expose === true && err.status >= 400 && err.status < 500) return void send(err.status, 'BAD_REQUEST', 'The request could not be read')

  logger.error({ err, method: req.method, path: req.path }, 'Request failed')
  send(500, 'INTERNAL', 'Something went wrong. Please try again.')
}
