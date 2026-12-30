import request from 'supertest'
import { createApp } from '../../src/app.js'
import { createDatabase, ensureDatabase } from '../../src/config/database.js'
import { env } from '../../src/config/env.js'
import { runMigrations } from '../../src/config/migrator.js'
import { createContainer } from '../../src/container.js'

/** The real app on its own database, <DB_NAME>_test, emptied and migrated (seed data included). Needs PostgreSQL running. */
export async function startTestApi() {
  const name = `${env.DB_NAME}_test`
  await ensureDatabase(name)
  const db = createDatabase(name)
  await db.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public')
  await runMigrations(db)
  return { db, api: request(createApp(createContainer(db))) }
}
