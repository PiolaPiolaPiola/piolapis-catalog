import type { Request, Response } from 'express';
import * as workspaceService from '../services/workspace.service.js';
import { asyncHandler } from '../utils/async-handler.js';

export const getWorkspaceHandler = asyncHandler(async (req: Request, res: Response) => {
  res.json({ data: await workspaceService.getWorkspace(req.params.projectId) });
});
