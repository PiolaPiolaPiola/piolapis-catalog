import { Router } from 'express';
import { apiIdParamSchema } from '../../../shared/contracts/index.js';
import { validate } from '../middleware/validation.js';
import { exportOpenApiHandler, exportPostmanHandler } from '../controllers/export.controller.js';

export const exportRouter = Router();

exportRouter.get('/apis/:apiId/export/openapi', validate({ params: apiIdParamSchema }), exportOpenApiHandler);
exportRouter.get('/apis/:apiId/export/postman', validate({ params: apiIdParamSchema }), exportPostmanHandler);
