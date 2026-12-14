import type { Request, Response } from 'express';
import type { Standards } from '../../../shared/contracts/index.js';
import * as standardsService from '../services/standards.service.js';
import { asyncHandler } from '../utils/async-handler.js';

export const getStandardsHandler = asyncHandler(async (_req: Request, res: Response) => {
  const config = await standardsService.getStandards();
  res.json({ data: config });
});

export const saveStandardsHandler = asyncHandler(async (req: Request, res: Response) => {
  const config = await standardsService.saveStandards(req.body as Standards);
  res.json({ data: config });
});
