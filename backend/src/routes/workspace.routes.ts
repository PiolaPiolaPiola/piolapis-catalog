import { Router } from 'express';
import { projectIdParamSchema } from '../../../shared/contracts/index.js';
import { validate } from '../middleware/validation.js';
import { getWorkspaceHandler } from '../controllers/workspace.controller.js';

export const workspaceRouter = Router();

workspaceRouter.get('/projects/:projectId/workspace', validate({ params: projectIdParamSchema }), getWorkspaceHandler);
