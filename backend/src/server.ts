import { createApp } from './app.js'
import { createDatabase, logDatabaseStatus } from './config/database.js'
import { env } from './config/env.js'
import { createContainer } from './container.js'
import { logger } from './utils/logger.js'

const db = createDatabase(env.DB_NAME)
const server = createApp(createContainer(db)).listen(env.PORT, env.HOST, (err?: Error) => {
  if (err) {
    logger.fatal({ err }, 'API could not start')
    process.exit(1)
  }
  logger.info(`API running on http://${env.HOST}:${env.PORT}/api`)
  void logDatabaseStatus(db)
})

const stop = () => {
  server.close(() => void db.end().finally(() => process.exit(0)))
  server.closeIdleConnections()
}
process.once('SIGINT', stop)
process.once('SIGTERM', stop)
