import { pgTable, text, integer } from 'drizzle-orm/pg-core';

// One row per UTC day (YYYY-MM-DD). Global counter: the app has no login.
export const aiUsage = pgTable('ai_usage', {
  day: text('day').primaryKey(),
  count: integer('count').notNull().default(0),
});
