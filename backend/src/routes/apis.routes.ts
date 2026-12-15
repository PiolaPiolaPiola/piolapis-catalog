import { Router } from 'express';
import {
  apiIdParamSchema,
  createApiSchema,
  endpointDraftSchema,
  endpointParamSchema,
  exportQuerySchema,
  findingParamSchema,
  previewEndpointSchema,
  projectIdParamSchema,
  updateApiSchema,
} from '../../../shared/contracts/index.js';
import { validate } from '../middleware/validation.js';
import {
  addEndpointHandler,
  aiAuditHandler,
  applyFindingHandler,
  createApiHandler,
  deleteApiHandler,
  deleteEndpointHandler,
  updateApiHandler,
  exportHandler,
  getApiHandler,
  getAuditHandler,
  listApisHandler,
  previewEndpointHandler,
} from '../controllers/apis.controller.js';

export const apisRouter = Router();

apisRouter.get('/projects/:projectId/apis', validate({ params: projectIdParamSchema }), listApisHandler);
apisRouter.post('/projects/:projectId/apis', validate({ params: projectIdParamSchema, body: createApiSchema }), createApiHandler);

apisRouter.get('/apis/:apiId', validate({ params: apiIdParamSchema }), getApiHandler);
apisRouter.patch('/apis/:apiId', validate({ params: apiIdParamSchema, body: updateApiSchema }), updateApiHandler);
apisRouter.delete('/apis/:apiId', validate({ params: apiIdParamSchema }), deleteApiHandler);

apisRouter.post('/apis/:apiId/endpoints', validate({ params: apiIdParamSchema, body: endpointDraftSchema }), addEndpointHandler);
apisRouter.delete('/apis/:apiId/endpoints/:endpointId', validate({ params: endpointParamSchema }), deleteEndpointHandler);
apisRouter.post('/apis/:apiId/endpoints/preview', validate({ params: apiIdParamSchema, body: previewEndpointSchema }), previewEndpointHandler);

apisRouter.get('/apis/:apiId/audit', validate({ params: apiIdParamSchema }), getAuditHandler);
apisRouter.post('/apis/:apiId/audit/findings/:findingId/apply', validate({ params: findingParamSchema }), applyFindingHandler);
apisRouter.post('/apis/:apiId/audit/ai', validate({ params: apiIdParamSchema }), aiAuditHandler);

apisRouter.get('/apis/:apiId/export', validate({ params: apiIdParamSchema, query: exportQuerySchema }), exportHandler);
