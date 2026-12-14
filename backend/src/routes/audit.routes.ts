import { Router } from 'express';
import { apiIdParamSchema } from '../../../shared/contracts/index.js';
import { validate } from '../middleware/validation.js';
import { aiAuditHandler, getAuditHandler } from '../controllers/audit.controller.js';

export const auditRouter = Router();

auditRouter.get('/apis/:apiId/audit', validate({ params: apiIdParamSchema }), getAuditHandler);
auditRouter.post('/apis/:apiId/audit/ai', validate({ params: apiIdParamSchema }), aiAuditHandler);
