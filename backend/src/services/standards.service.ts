import { db } from '../db/connection.js';
import { projectStandards } from '../db/schema/index.js';
import { ensureProject, loadStandards } from './context.js';
import type { Standards } from '../../../shared/contracts/index.js';

export async function getStandards(projectId: string): Promise<Standards> {
  await ensureProject(projectId);
  return loadStandards(projectId);
}

export async function saveStandards(projectId: string, input: Standards): Promise<Standards> {
  await ensureProject(projectId);
  await db
    .insert(projectStandards)
    .values({ projectId, config: input, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: projectStandards.projectId,
      set: { config: input, updatedAt: new Date() },
    });
  return input;
}

