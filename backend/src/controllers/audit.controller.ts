import type { Request, Response } from 'express';
import * as auditService from '../services/audit.service.js';
import * as aiAuditService from '../services/ai-audit.service.js';
import { asyncHandler } from '../utils/async-handler.js';

export const getAuditHandler = asyncHandler(async (req: Request, res: Response) => {
  const result = await auditService.auditApi(req.params.apiId);
  res.json({ data: result });
});

export const aiAuditHandler = asyncHandler(async (req: Request, res: Response) => {
  const result = await aiAuditService.suggestFixes(req.params.apiId);
  res.json({ data: result });
});
