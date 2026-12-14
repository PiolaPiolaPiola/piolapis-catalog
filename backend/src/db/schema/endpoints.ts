import { pgTable, uuid, text, timestamp, jsonb, integer } from 'drizzle-orm/pg-core';
import { projectsApis } from './apis.js';
import type { EndpointData } from '../../domain/types.js';

export const projectsEndpoints = pgTable('projects_endpoints', {
  id: uuid('id').primaryKey().defaultRandom(),
  apiId: uuid('api_id')
    .notNull()
    .references(() => projectsApis.id, { onDelete: 'cascade' }),
  method: text('method').notNull(),
  path: text('path').notNull(),
  summary: text('summary'),
  // Normalized endpoint (see domain/types.ts). method/path/summary are duplicated for indexing.
  contract: jsonb('contract').$type<EndpointData>().notNull(),
  position: integer('position').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type EndpointRow = typeof projectsEndpoints.$inferSelect;
