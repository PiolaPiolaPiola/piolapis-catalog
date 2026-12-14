import { Router } from 'express';
import {
  addEntityFieldSchema,
  createEntitySchema,
  entityFieldParamSchema,
  entityIdParamSchema,
  importEntitiesSchema,
  projectIdParamSchema,
} from '../../../shared/contracts/index.js';
import { validate } from '../middleware/validation.js';
import {
  addFieldHandler,
  createEntityHandler,
  deleteEntityHandler,
  importEntitiesHandler,
  listEntitiesHandler,
  removeFieldHandler,
} from '../controllers/entities.controller.js';

export const entitiesRouter = Router();

entitiesRouter.get('/projects/:projectId/entities', validate({ params: projectIdParamSchema }), listEntitiesHandler);
entitiesRouter.post('/projects/:projectId/entities', validate({ params: projectIdParamSchema, body: createEntitySchema }), createEntityHandler);
entitiesRouter.post('/projects/:projectId/entities/import', validate({ params: projectIdParamSchema, body: importEntitiesSchema }), importEntitiesHandler);

entitiesRouter.delete('/entities/:entityId', validate({ params: entityIdParamSchema }), deleteEntityHandler);
entitiesRouter.post('/entities/:entityId/fields', validate({ params: entityIdParamSchema, body: addEntityFieldSchema }), addFieldHandler);
entitiesRouter.delete('/entities/:entityId/fields/:fieldName', validate({ params: entityFieldParamSchema }), removeFieldHandler);
