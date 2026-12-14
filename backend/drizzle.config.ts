import type { Config } from 'drizzle-kit';

// Used by the Drizzle tooling only. Migrations are applied with src/db/migrate.ts.
export default {
  schema: './src/db/schema/index.ts',
  out: './src/db/migrations',
  driver: 'pg',
  dbCredentials: { connectionString: process.env.DATABASE_URL ?? '' },
} satisfies Config;
