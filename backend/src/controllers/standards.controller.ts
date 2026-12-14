import type { Request, Response } from 'express';
import type { Standards } from '../../../shared/contracts/index.js';
import * as standardsService from '../services/standards.service.js';
import { asyncHandler } from '../utils/async-handler.js';

export const getStandardsHandler = asyncHandler(async (req: Request, res: Response) => {
  res.json({ data: await standardsService.getStandards(req.params.projectId) });
});

export const saveStandardsHandler = asyncHandler(async (req: Request, res: Response) => {
  res.json({ data: await standardsService.saveStandards(req.params.projectId, req.body as Standards) });
});
