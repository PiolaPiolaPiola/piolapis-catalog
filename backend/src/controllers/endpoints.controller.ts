import type { Request, Response } from 'express';
import type { EndpointListQuery } from '../../../shared/contracts/index.js';
import * as endpointsService from '../services/endpoints.service.js';
import { asyncHandler } from '../utils/async-handler.js';

export const listEndpointsHandler = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as EndpointListQuery;
  const result = await endpointsService.listEndpoints(req.params.apiId, query);
  res.json(result);
});

export const getEndpointHandler = asyncHandler(async (req: Request, res: Response) => {
  const endpoint = await endpointsService.getEndpoint(req.params.endpointId);
  res.json({ data: endpoint });
});
