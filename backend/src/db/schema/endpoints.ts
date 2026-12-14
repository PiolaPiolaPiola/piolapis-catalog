import { pgTable, uuid, text, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { projectsApis } from './apis.js';

export const projectsEndpoints = pgTable('projects_endpoints', {
  id: uuid('id').primaryKey().defaultRandom(),
  apiId: uuid('api_id')
    .notNull()
    .references(() => projectsApis.id, { onDelete: 'cascade' }),
  method: text('method').notNull(),
  path: text('path').notNull(),
  summary: text('summary'),
  description: text('description'),
  parameters: jsonb('parameters').$type<unknown[]>().notNull().default([]),
  requestBody: jsonb('request_body').$type<unknown>(),
  responses: jsonb('responses').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
