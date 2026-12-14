import { eq } from 'drizzle-orm';
import { db } from '../db/connection.js';
import { standards } from '../db/schema/index.js';
import { DEFAULT_STANDARDS, standardsSchema, type Standards } from '../../../shared/contracts/index.js';

const STANDARDS_ID = 1;

// Returns the saved configuration, or the defaults when nothing is saved yet.
export async function getStandards(): Promise<Standards> {
  const [row] = await db.select().from(standards).where(eq(standards.id, STANDARDS_ID)).limit(1);
  if (!row) return DEFAULT_STANDARDS;
  const parsed = standardsSchema.safeParse(row.config);
  return parsed.success ? parsed.data : DEFAULT_STANDARDS;
}

export async function saveStandards(input: Standards): Promise<Standards> {
  const config = standardsSchema.parse(input);
  await db
    .insert(standards)
    .values({ id: STANDARDS_ID, config, updatedAt: new Date() })
    .onConflictDoUpdate({ target: standards.id, set: { config, updatedAt: new Date() } });
  return config;
}
