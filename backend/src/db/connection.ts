import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { getEnv } from '../config/env.js';

export const pool = new pg.Pool({ connectionString: getEnv().DATABASE_URL });

export const db = drizzle(pool);
