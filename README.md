# Expense Cost Heads

Expense categories → expense heads → expense items, with add / edit / delete, search and a PDF. One shared list for all hotels.

- `backend/`: Express + PostgreSQL API (TypeScript)
- `frontend/`: Next.js App Router UI (TypeScript)
- `expense-cost-heads-frontend/`: the original React + Vite version with dummy data, kept for reference only

## Run it

Needs Node.js 22+ and PostgreSQL 14+ running on this computer. First put your PostgreSQL password in `backend/.env` (`DB_PASSWORD`).

```bash
npm install
npm run migrate    # creates the database and tables, and adds the starting data (safe to run again)
npm run dev        # web app on http://localhost:3000, API on http://127.0.0.1:4000/api
```

| Command | What it does |
| --- | --- |
| `npm test` | Backend tests. Uses its own database (`expense_cost_heads_test`), never the real one. |
| `npm run typecheck` | Type-checks both apps |
| `npm run build` | Production build of both apps |

Settings are in `backend/.env` and `frontend/.env`. They are not committed to git, so create them on a new computer. Only `DB_PASSWORD` is required; `DB_HOST` (127.0.0.1), `DB_PORT` (5432), `DB_USER` (postgres) and `DB_NAME` (expense_cost_heads) have these defaults.

## No login

There is no login and there are no roles: **anyone who can open the app or reach the API can change and delete data.**
By default the API listens only on this computer. Before opening it to a network, put it behind a login or a private network.

## API

Base URL `/api`. Errors look like `{ "error": { "code": "...", "message": "..." } }`.

| Method | Path | Body |
| --- | --- | --- |
| GET | `/expense-categories` | – (every category with its heads and items) |
| POST | `/expense-categories` | `{ name }` |
| PATCH | `/expense-categories/:id` | `{ name }` |
| DELETE | `/expense-categories/:id` | – (its heads and items go too) |
| POST | `/expense-categories/:id/heads` | `{ name, items: [string] }` |
| PUT | `/expense-heads/:id` | `{ name, items: [string] }` (replaces the whole item list) |
| DELETE | `/expense-heads/:id` | – (its items go too) |

Names are unique without regard to capitals: categories overall, heads inside a category, items inside a head.
