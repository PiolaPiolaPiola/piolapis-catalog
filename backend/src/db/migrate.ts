import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { pool } from './connection.js';

// Runs with `npm run db:migrate`. The app never runs migrations at startup.
const migrationsDir = path.resolve('src/db/migrations');

async function runMigrations(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query(
      'CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())'
    );
    const applied = await client.query<{ name: string }>('SELECT name FROM schema_migrations');
    const appliedNames = new Set(applied.rows.map((row) => row.name));
    const files = (await readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort();

    for (const file of files) {
      if (appliedNames.has(file)) continue;
      const sql = await readFile(path.join(migrationsDir, file), 'utf8');
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
        await client.query('COMMIT');
        console.log(`✅ applied ${file}`);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }
    }
    console.log('✅ migrations up to date');
  } finally {
    client.release();
  }
}

runMigrations()
  .catch((error) => {
    console.error('❌ migration failed:', error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
