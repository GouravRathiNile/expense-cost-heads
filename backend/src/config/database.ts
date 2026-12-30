import pg from 'pg'
import { env } from './env.js'
import { logger } from '../utils/logger.js'

/** A pool or a transaction client: repositories work with either. */
export type Queryable = Pick<pg.ClientBase, 'query'>
export type Database = pg.Pool

const connection = (database: string) => ({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database,
  connectionTimeoutMillis: 5000,
})

/** Creates the database when the PostgreSQL server does not have it yet. */
export async function ensureDatabase(name: string): Promise<void> {
  const admin = new pg.Client(connection('postgres'))
  await admin.connect()
  try {
    const { rowCount } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [name])
    if (!rowCount) await admin.query(`CREATE DATABASE ${admin.escapeIdentifier(name)}`)
  } finally {
    await admin.end()
  }
}

const FIXES: Record<string, string> = {
  '28P01': 'wrong DB_USER or DB_PASSWORD in backend/.env',
  '3D000': 'the database does not exist yet. Run: npm run migrate',
  '42P01': 'the tables do not exist yet. Run: npm run migrate',
  ECONNREFUSED: 'PostgreSQL is not running, or DB_HOST / DB_PORT in backend/.env is wrong',
}

/** What to do about a connection problem, in plain words. */
export function explainDatabaseError(err: unknown): string {
  const { code, message } = err as { code?: string; message?: string }
  return FIXES[code ?? ''] ?? message ?? 'unknown error'
}

/** Logs whether the database can be used, so the terminal shows it at startup. */
export async function logDatabaseStatus(db: Database): Promise<void> {
  const where = `"${env.DB_NAME}" on ${env.DB_HOST}:${env.DB_PORT}`
  try {
    const { rows } = await db.query('SELECT count(*)::int AS categories FROM expense_categories')
    logger.info(`Database connected: ${where} (${rows[0].categories} categories)`)
  } catch (err) {
    logger.error(`Database NOT connected: ${where}: ${explainDatabaseError(err)}`)
  }
}

export function createDatabase(name: string): Database {
  const pool = new pg.Pool(connection(name))
  // An idle connection can drop (database restart); without a handler that would stop the process.
  pool.on('error', (err) => logger.error({ err }, 'Idle database connection failed'))
  return pool
}

export async function withTransaction<T>(db: Database, run: (tx: Queryable) => Promise<T>): Promise<T> {
  const client = await db.connect()
  let broken: Error | undefined
  try {
    await client.query('BEGIN')
    const result = await run(client)
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK').catch((e: Error) => {
      broken = e
    })
    throw err
  } finally {
    client.release(broken)
  }
}
