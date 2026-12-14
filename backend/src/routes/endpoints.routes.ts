import { Router } from 'express';
import {
  apiIdParamSchema,
  endpointIdParamSchema,
  endpointListQuerySchema,
} from '../../../shared/contracts/index.js';
import { validate } from '../middleware/validation.js';
import { getEndpointHandler, listEndpointsHandler } from '../controllers/endpoints.controller.js';

export const endpointsRouter = Router();

endpointsRouter.get(
  '/apis/:apiId/endpoints',
  validate({ params: apiIdParamSchema, query: endpointListQuerySchema }),
  listEndpointsHandler
);
endpointsRouter.get(
  '/endpoints/:endpointId',
  validate({ params: endpointIdParamSchema }),
  getEndpointHandler
);
