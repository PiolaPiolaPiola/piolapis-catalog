import { pgTable, uuid, text, timestamp, jsonb, unique } from 'drizzle-orm/pg-core';
import { projects } from './projects.js';
import type { EntityField } from '../../../../shared/contracts/index.js';

export const entities = pgTable(
  'entities',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    tableName: text('table_name').notNull(),
    source: text('source').notNull().$type<'ddl' | 'mermaid' | 'dbml' | 'manual'>(),
    fields: jsonb('fields').$type<EntityField[]>().notNull().default([]),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({ projectNameUnique: unique('entities_project_name_unique').on(t.projectId, t.name) })
);

export type EntityRow = typeof entities.$inferSelect;
