import { rateLimit } from 'express-rate-limit'
import { RATE_LIMIT_WINDOW_MS, READ_LIMIT, WRITE_LIMIT } from '../config/constants.js'

const limiter = (limit: number) =>
  rateLimit({
    windowMs: RATE_LIMIT_WINDOW_MS,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: { code: 'RATE_LIMITED', message: 'Too many requests. Please wait a minute and try again.' } },
  })

export const createRateLimits = () => ({ read: limiter(READ_LIMIT), write: limiter(WRITE_LIMIT) })
