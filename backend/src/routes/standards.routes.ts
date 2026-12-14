import { Router } from 'express';
import { standardsSchema } from '../../../shared/contracts/index.js';
import { validate } from '../middleware/validation.js';
import { getStandardsHandler, saveStandardsHandler } from '../controllers/standards.controller.js';

export const standardsRouter = Router();

standardsRouter.get('/', getStandardsHandler);
standardsRouter.put('/', validate({ body: standardsSchema }), saveStandardsHandler);
