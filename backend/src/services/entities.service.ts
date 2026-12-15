import { eq } from 'drizzle-orm';
import { db } from '../db/connection.js';
import { entities } from '../db/schema/index.js';
import { AppError } from '../middleware/error-handler.js';
import type { Entity, EntityField, FieldType, ImportEntitiesInput } from '../../../shared/contracts/index.js';
import { extractEntities } from '../domain/entity-parser.js';
import { sampleFor, toCaseName } from '../domain/text-utils.js';
import { ensureProject, findEntityRow, loadEntities, loadStandards, toEntity } from './context.js';

export async function listEntities(projectId: string): Promise<Entity[]> {
  await ensureProject(projectId);
  return loadEntities(projectId);
}

// Extracts the model with the active standards, then upserts by entity name (the mockup's merge).
export async function importEntities(
  projectId: string,
  input: ImportEntitiesInput
): Promise<{ entities: Entity[]; log: string[]; extracted: number }> {
  await ensureProject(projectId);
  const std = await loadStandards(projectId);
  const result = extractEntities(input.kind, input.text, std);
  await db.transaction(async (tx) => {
    for (const en of result.entities) {
      await tx
        .insert(entities)
        .values({ projectId, name: en.name, tableName: en.table, source: en.source, fields: en.fields })
        .onConflictDoUpdate({
          target: [entities.projectId, entities.name],
          set: { tableName: en.table, source: en.source, fields: en.fields, updatedAt: new Date() },
        });
    }
  });
  return { entities: await loadEntities(projectId), log: result.log, extracted: result.entities.length };
}

export async function createEntity(projectId: string, name: string): Promise<Entity> {
  await ensureProject(projectId);
  const trimmed = name.trim();
  const [row] = await db
    .insert(entities)
    .values({
      projectId,
      name: trimmed,
      tableName: `${trimmed.toLowerCase()}s`,
      source: 'manual',
      fields: [],
    })
    .onConflictDoNothing({ target: [entities.projectId, entities.name] })
    .returning();
  if (!row) throw new AppError('ENTITY_EXISTS', `Ya existe una entidad llamada ${trimmed}.`, 409);
  return toEntity(row);
}

export async function deleteEntity(entityId: string): Promise<void> {
  await findEntityRow(entityId);
  await db.delete(entities).where(eq(entities.id, entityId));
}

// Adds a field with the active naming convention; descriptions and examples follow the standards.
export async function addField(entityId: string, name: string, type: FieldType): Promise<Entity> {
  const row = await findEntityRow(entityId);
  const std = await loadStandards(row.projectId);
  const fieldName = toCaseName(name.trim(), std.casing);
  const current = row.fields;
  if (current.some((f) => f.name === fieldName)) {
    throw new AppError('FIELD_EXISTS', `El campo ${fieldName} ya existe en ${row.name}.`, 409);
  }
  const field: EntityField = {
    name: fieldName,
    type,
    required: false,
    pk: false,
    fk: null,
    description: std.requireDescriptions ? `Campo ${fieldName} de ${row.name}` : '',
    example: std.requireExamples ? (sampleFor(type) as EntityField['example']) : '',
  };
  const [updated] = await db
    .update(entities)
    .set({ fields: [...current, field], updatedAt: new Date() })
    .where(eq(entities.id, entityId))
    .returning();
  return toEntity(updated);
}

export async function removeField(entityId: string, fieldName: string): Promise<Entity> {
  const row = await findEntityRow(entityId);
  if (!row.fields.some((f) => f.name === fieldName)) {
    throw new AppError('FIELD_NOT_FOUND', 'Campo no encontrado', 404);
  }
  const [updated] = await db
    .update(entities)
    .set({ fields: row.fields.filter((f) => f.name !== fieldName), updatedAt: new Date() })
    .where(eq(entities.id, entityId))
    .returning();
  return toEntity(updated);
}
