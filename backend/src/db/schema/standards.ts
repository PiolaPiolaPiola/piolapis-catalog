import { pgTable, integer, jsonb, timestamp } from 'drizzle-orm/pg-core';

export const standards = pgTable('standards', {
  id: integer('id').primaryKey(),
  config: jsonb('config').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
