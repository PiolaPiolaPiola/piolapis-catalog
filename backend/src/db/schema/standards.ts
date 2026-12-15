import { pgTable, uuid, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { projects } from './projects.js';
import type { Standards } from '../../../../shared/contracts/index.js';

// One rule set per project.
export const projectStandards = pgTable('project_standards', {
  projectId: uuid('project_id')
    .primaryKey()
    .references(() => projects.id, { onDelete: 'cascade' }),
  config: jsonb('config').$type<Standards>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
