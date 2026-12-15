import { Router } from 'express';
import { projectIdParamSchema, standardsSchema } from '../../../shared/contracts/index.js';
import { validate } from '../middleware/validation.js';
import { getStandardsHandler, saveStandardsHandler } from '../controllers/standards.controller.js';

export const standardsRouter = Router({ mergeParams: true });

standardsRouter.get('/', validate({ params: projectIdParamSchema }), getStandardsHandler);
standardsRouter.put('/', validate({ params: projectIdParamSchema, body: standardsSchema }), saveStandardsHandler);
