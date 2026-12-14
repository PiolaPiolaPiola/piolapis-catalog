import { Router } from 'express';
import {
  createProjectSchema,
  paginationQuerySchema,
  uuidParamSchema,
} from '../../../shared/contracts/index.js';
import { validate } from '../middleware/validation.js';
import {
  createProjectHandler,
  deleteProjectHandler,
  getProjectHandler,
  listProjectsHandler,
} from '../controllers/projects.controller.js';

export const projectsRouter = Router();

projectsRouter.post('/', validate({ body: createProjectSchema }), createProjectHandler);
projectsRouter.get('/', validate({ query: paginationQuerySchema }), listProjectsHandler);
projectsRouter.get('/:id', validate({ params: uuidParamSchema }), getProjectHandler);
projectsRouter.delete('/:id', validate({ params: uuidParamSchema }), deleteProjectHandler);
