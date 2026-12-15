import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { getEnv } from '../config/env.js';
import { RDS_US_EAST_2_CA } from '../config/rds-ca.js';

const env = getEnv();

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  max: env.DB_POOL_MAX,
  idleTimeoutMillis: 10_000,
  ssl: env.DATABASE_SSL === 'true' ? { ca: RDS_US_EAST_2_CA, rejectUnauthorized: true } : undefined,
});

export const db = drizzle(pool);
