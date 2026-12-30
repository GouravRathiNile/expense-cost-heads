/** An error whose message is safe to show to the user. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message)
  }
}

export const notFound = (what: string) => new AppError(404, 'NOT_FOUND', `This ${what} no longer exists. Refresh the page.`)
export const conflict = (what: string) => new AppError(409, 'ALREADY_EXISTS', `This ${what} already exists`)

/** Name of the constraint a PostgreSQL error is about, when it has the given SQLSTATE. */
export function violatedConstraint(err: unknown, sqlState: string): string | undefined {
  const e = err as { code?: unknown; constraint?: unknown } | null
  return e?.code === sqlState && typeof e.constraint === 'string' ? e.constraint : undefined
}
