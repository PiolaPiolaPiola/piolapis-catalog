import type { Request, Response } from 'express';
import type { PaginationQuery, RegisterApiInput } from '../../../shared/contracts/index.js';
import * as apisService from '../services/apis.service.js';
import { asyncHandler } from '../utils/async-handler.js';

export const registerApiHandler = asyncHandler(async (req: Request, res: Response) => {
  const api = await apisService.registerApi(req.params.projectId, req.body as RegisterApiInput);
  res.status(201).json({ data: api });
});

export const listApisHandler = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize } = req.query as unknown as PaginationQuery;
  const result = await apisService.listApis(req.params.projectId, page, pageSize);
  res.json(result);
});

export const getApiHandler = asyncHandler(async (req: Request, res: Response) => {
  const api = await apisService.getApi(req.params.apiId);
  res.json({ data: api });
});

export const deleteApiHandler = asyncHandler(async (req: Request, res: Response) => {
  await apisService.deleteApi(req.params.apiId);
  res.status(204).end();
});
