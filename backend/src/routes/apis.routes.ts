import { Router } from 'express';
import {
  apiIdParamSchema,
  paginationQuerySchema,
  projectIdParamSchema,
  registerApiSchema,
} from '../../../shared/contracts/index.js';
import { validate } from '../middleware/validation.js';
import {
  deleteApiHandler,
  getApiHandler,
  listApisHandler,
  registerApiHandler,
} from '../controllers/apis.controller.js';

export const apisRouter = Router();

apisRouter.post(
  '/projects/:projectId/apis',
  validate({ params: projectIdParamSchema, body: registerApiSchema }),
  registerApiHandler
);
apisRouter.get(
  '/projects/:projectId/apis',
  validate({ params: projectIdParamSchema, query: paginationQuerySchema }),
  listApisHandler
);
apisRouter.get('/apis/:apiId', validate({ params: apiIdParamSchema }), getApiHandler);
apisRouter.delete('/apis/:apiId', validate({ params: apiIdParamSchema }), deleteApiHandler);
