# Chorarr

A self-hosted household chore manager with a Kanban board interface. Assign, track, and drag-and-drop chores between statuses. Built for two-person households.

## Features

- **Kanban board** — drag and drop chores between To Do, In Progress, and Done
- **Multi-user** — register accounts, assign chores to each other
- **Categories** — organize by room (Kitchen, Bathroom, etc.) with color-coded labels
- **Claim system** — grab unassigned chores from the board
- **Filtering** — filter by category or toggle "My Tasks" view
- **Dark mode** — system-aware with manual toggle
- **Docker ready** — single container with SQLite, no external database needed

## Tech Stack

- **Next.js 16** (App Router, Server Actions)
- **React 19** with TypeScript
- **SQLite** via better-sqlite3
- **Drizzle ORM** for schema and migrations
- **NextAuth.js** for authentication
- **Tailwind CSS v4**
- **@dnd-kit** for drag and drop

## Quick Start

### Docker (recommended)

```bash
git clone https://github.com/johnsideserf/chorarr.git
cd chorarr
docker compose up -d
```

Open [http://localhost:3000](http://localhost:3000), register an account, and start adding chores.

Set `AUTH_SECRET` in your environment for production:

```bash
AUTH_SECRET=your-secret-here docker compose up -d
```

### Local Development

```bash
git clone https://github.com/johnsideserf/chorarr.git
cd chorarr
npm install
npm run db:push        # Create database schema
npm run db:seed        # Seed default categories
npm run dev            # Start dev server at localhost:3000
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `AUTH_SECRET` | Yes (production) | `change-me-in-production` | Secret for signing auth tokens |
| `AUTH_TRUST_HOST` | No | `true` in Docker | Trust the host header for auth callbacks |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run db:push` | Push schema to database |
| `npm run db:seed` | Seed default categories |
| `npm run db:studio` | Open Drizzle Studio (database browser) |
| `npm run db:generate` | Generate migration files |
| `npm run db:migrate` | Run migrations |

## License

MIT
