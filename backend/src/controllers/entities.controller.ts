import type { Request, Response } from 'express';
import type { FieldType, ImportEntitiesInput } from '../../../shared/contracts/index.js';
import * as entitiesService from '../services/entities.service.js';
import { asyncHandler } from '../utils/async-handler.js';

export const listEntitiesHandler = asyncHandler(async (req: Request, res: Response) => {
  res.json({ data: await entitiesService.listEntities(req.params.projectId) });
});

export const importEntitiesHandler = asyncHandler(async (req: Request, res: Response) => {
  res.json({ data: await entitiesService.importEntities(req.params.projectId, req.body as ImportEntitiesInput) });
});

export const createEntityHandler = asyncHandler(async (req: Request, res: Response) => {
  const entity = await entitiesService.createEntity(req.params.projectId, (req.body as { name: string }).name);
  res.status(201).json({ data: entity });
});

export const deleteEntityHandler = asyncHandler(async (req: Request, res: Response) => {
  await entitiesService.deleteEntity(req.params.entityId);
  res.status(204).end();
});

export const addFieldHandler = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as { name: string; type: FieldType };
  res.status(201).json({ data: await entitiesService.addField(req.params.entityId, body.name, body.type) });
});

export const removeFieldHandler = asyncHandler(async (req: Request, res: Response) => {
  res.json({ data: await entitiesService.removeField(req.params.entityId, req.params.fieldName) });
});
