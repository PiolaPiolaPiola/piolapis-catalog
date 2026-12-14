import { pgTable, uuid, text, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { projects } from './projects.js';

export const projectsApis = pgTable('projects_apis', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  version: text('version').notNull(),
  owner: text('owner').notNull().default(''),
  protocol: text('protocol').notNull().default('REST'),
  basePath: text('base_path').notNull().default('/'),
  adr: jsonb('adr').$type<string[]>().notNull().default([]),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type ApiRow = typeof projectsApis.$inferSelect;
