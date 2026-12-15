import type { Request, Response } from 'express';
import type { CreateApiInput, EndpointDraft, ExportQuery, FindingParam, UpdateApiInput } from '../../../shared/contracts/index.js';
import * as apisService from '../services/apis.service.js';
import * as auditService from '../services/audit.service.js';
import * as exportService from '../services/export.service.js';
import * as aiAuditService from '../services/ai-audit.service.js';
import { asyncHandler } from '../utils/async-handler.js';

export const listApisHandler = asyncHandler(async (req: Request, res: Response) => {
  res.json({ data: await apisService.listApis(req.params.projectId) });
});

export const createApiHandler = asyncHandler(async (req: Request, res: Response) => {
  const api = await apisService.createApi(req.params.projectId, req.body as CreateApiInput);
  res.status(201).json({ data: api });
});

export const getApiHandler = asyncHandler(async (req: Request, res: Response) => {
  res.json({ data: await apisService.getApi(req.params.apiId) });
});

export const updateApiHandler = asyncHandler(async (req: Request, res: Response) => {
  res.json({ data: await apisService.updateApi(req.params.apiId, req.body as UpdateApiInput) });
});

export const deleteApiHandler = asyncHandler(async (req: Request, res: Response) => {
  await apisService.deleteApi(req.params.apiId);
  res.status(204).end();
});

export const deleteEndpointHandler = asyncHandler(async (req: Request, res: Response) => {
  await apisService.deleteEndpoint(req.params.apiId, req.params.endpointId);
  res.status(204).end();
});

export const addEndpointHandler = asyncHandler(async (req: Request, res: Response) => {
  const api = await apisService.addEndpoint(req.params.apiId, req.body as EndpointDraft);
  res.status(201).json({ data: api });
});

export const previewEndpointHandler = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as { draft: EndpointDraft; format: 'openapi' | 'postman' | 'guide' };
  res.json({ data: await apisService.previewEndpoint(req.params.apiId, body.draft, body.format) });
});

export const getAuditHandler = asyncHandler(async (req: Request, res: Response) => {
  res.json({ data: await auditService.getAudit(req.params.apiId) });
});

export const applyFindingHandler = asyncHandler(async (req: Request, res: Response) => {
  const { apiId, findingId } = req.params as unknown as FindingParam;
  res.json({ data: await auditService.applyFinding(apiId, findingId) });
});

export const aiAuditHandler = asyncHandler(async (req: Request, res: Response) => {
  const audit = await auditService.getAudit(req.params.apiId);
  res.json({ data: await aiAuditService.suggestFixes(audit.findings) });
});

export const exportHandler = asyncHandler(async (req: Request, res: Response) => {
  res.json({ data: await exportService.exportApi(req.params.apiId, req.query as unknown as ExportQuery) });
});
