import { readdir, readFile } from 'node:fs/promises'
import { type Database, withTransaction } from './database.js'

const MIGRATIONS_DIR = new URL('../../migrations/', import.meta.url)
const LOCK_ID = 727_001 // two migrators started together take turns

/** Runs every migration that has not run yet, all in one transaction. Returns the names it ran. */
export async function runMigrations(db: Database): Promise<string[]> {
  const files = (await readdir(MIGRATIONS_DIR)).filter((f) => /^\d{3}_.+\.sql$/.test(f)).sort()
  return withTransaction(db, async (tx) => {
    await tx.query('SELECT pg_advisory_xact_lock($1)', [LOCK_ID])
    await tx.query('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, run_at TIMESTAMPTZ NOT NULL DEFAULT now())')
    const { rows } = await tx.query<{ name: string }>('SELECT name FROM schema_migrations')
    const done = new Set(rows.map((r) => r.name))
    const pending = files.filter((f) => !done.has(f))
    for (const file of pending) {
      await tx.query(await readFile(new URL(file, MIGRATIONS_DIR), 'utf8'))
      await tx.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file])
    }
    return pending
  })
}
