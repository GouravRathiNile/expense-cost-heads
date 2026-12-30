import { createDatabase, ensureDatabase, explainDatabaseError } from '../config/database.js'
import { env } from '../config/env.js'
import { runMigrations } from '../config/migrator.js'
import { logger } from '../utils/logger.js'

const db = createDatabase(env.DB_NAME)
try {
  await ensureDatabase(env.DB_NAME)
  const ran = await runMigrations(db)
  logger.info({ ran }, ran.length ? 'Migrations done' : 'Database is already up to date')
} catch (err) {
  logger.error({ err }, `Migration failed: ${explainDatabaseError(err)}`)
  process.exitCode = 1
} finally {
  await db.end()
}
